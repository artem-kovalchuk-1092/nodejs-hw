import bcrypt from 'bcrypt';
import createHttpError from 'http-errors';
import mongoose from 'mongoose';
import { Session } from '../models/session.js';
import { User } from '../models/user.js';
import { clearSessionCookies, createSession, setSessionCookies } from '../services/auth.js';

export const registerUser = async (req, res, next) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      throw createHttpError(400, 'Email in use');
    }

    const user = await User.create({
      ...req.body,
      password: await bcrypt.hash(req.body.password, 10),
    });
    const session = await createSession(user._id);
    setSessionCookies(res, session);

    res.status(201).json(user);
  } catch (error) {
    if (error.code === 11000) {
      next(createHttpError(400, 'Email in use'));
      return;
    }
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    const passwordIsValid = user && await bcrypt.compare(req.body.password, user.password);

    if (!passwordIsValid) {
      throw createHttpError(401, 'Invalid email or password');
    }

    await Session.deleteMany({ userId: user._id });
    const session = await createSession(user._id);
    setSessionCookies(res, session);

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

export const refreshUserSession = async (req, res, next) => {
  try {
    const { sessionId, refreshToken } = req.cookies ?? {};

    if (!sessionId || !refreshToken || !mongoose.isValidObjectId(sessionId)) {
      throw createHttpError(401, 'Session not found');
    }

    const session = await Session.findOne({ _id: sessionId, refreshToken });
    if (!session) {
      throw createHttpError(401, 'Session not found');
    }

    if (session.refreshTokenValidUntil <= new Date()) {
      await session.deleteOne();
      clearSessionCookies(res);
      throw createHttpError(401, 'Refresh token expired');
    }

    await session.deleteOne();
    const newSession = await createSession(session.userId);
    setSessionCookies(res, newSession);

    res.status(200).json({ message: 'Session refreshed' });
  } catch (error) {
    next(error);
  }
};

export const logoutUser = async (req, res, next) => {
  try {
    const { sessionId } = req.cookies ?? {};

    if (sessionId && mongoose.isValidObjectId(sessionId)) {
      await Session.findByIdAndDelete(sessionId);
    }

    const cookieOptions = { httpOnly: true, secure: true, sameSite: 'none' };
    res.clearCookie('sessionId', cookieOptions);
    res.clearCookie('accessToken', cookieOptions);
    res.clearCookie('refreshToken', cookieOptions);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};
