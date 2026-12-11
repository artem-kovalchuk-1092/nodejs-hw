import createHttpError from 'http-errors';
import mongoose from 'mongoose';
import { Session } from '../models/session.js';

export const authenticate = async (req, res, next) => {
  try {
    const { sessionId, accessToken } = req.cookies ?? {};

    if (!sessionId || !accessToken) {
      throw createHttpError(401, 'Missing access token');
    }

    if (!mongoose.isValidObjectId(sessionId)) {
      throw createHttpError(401, 'Session not found');
    }

    const session = await Session.findOne({ _id: sessionId, accessToken }).populate('userId');

    if (!session) {
      throw createHttpError(401, 'Session not found');
    }

    if (session.accessTokenValidUntil <= new Date()) {
      throw createHttpError(401, 'Access token expired');
    }

    if (!session.userId) {
      throw createHttpError(401, 'User not found');
    }

    req.user = session.userId;
    req.session = session;
    next();
  } catch (error) {
    next(error);
  }
};
