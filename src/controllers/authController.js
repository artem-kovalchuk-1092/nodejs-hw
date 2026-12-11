import bcrypt from 'bcrypt';
import createHttpError from 'http-errors';
import Handlebars from 'handlebars';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Session } from '../models/session.js';
import { User } from '../models/user.js';
import { clearSessionCookies, createSession, setSessionCookies } from '../services/auth.js';
import { sendEmail } from '../utils/sendMail.js';

const currentDir = dirname(fileURLToPath(import.meta.url));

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

export const requestResetEmail = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (user) {
      const resetToken = jwt.sign(
        { sub: user._id.toString(), email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '15m' },
      );
      const resetLink = `${process.env.FRONTEND_DOMAIN}/reset-password?token=${resetToken}`;
      const template = await readFile(
        join(currentDir, '../templates/reset-password-email.html'),
        'utf8',
      );
      const html = Handlebars.compile(template)({
        username: user.username,
        resetLink,
      });

      await sendEmail({
        from: process.env.SMTP_FROM,
        to: user.email,
        subject: 'Reset your password',
        html,
      });
    }

    res.status(200).json({ message: 'Password reset email sent successfully' });
  } catch (error) {
    next(createHttpError(500, 'Failed to process password reset request', { cause: error }));
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    let payload;
    try {
      payload = jwt.verify(req.body.token, process.env.JWT_SECRET);
    } catch {
      throw createHttpError(401, 'Invalid or expired token');
    }

    const user = await User.findOne({ _id: payload.sub, email: payload.email });
    if (!user) {
      throw createHttpError(404, 'User not found');
    }

    user.password = await bcrypt.hash(req.body.password, 10);
    await user.save();
    await Session.deleteMany({ userId: user._id });

    res.status(200).json({ message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
};
