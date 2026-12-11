import createHttpError from 'http-errors';
import { User } from '../models/user.js';
import { saveFileToCloudinary } from '../utils/saveFileToCloudinary.js';

export const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      throw createHttpError(400, 'No file');
    }

    let avatarUrl;
    try {
      avatarUrl = await saveFileToCloudinary(req.file.buffer, req.user._id);
    } catch {
      throw createHttpError(500, 'Failed to upload avatar');
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: avatarUrl },
      { new: true, runValidators: true },
    );

    if (!user) {
      throw createHttpError(404, 'User not found');
    }

    res.status(200).json({ url: user.avatar });
  } catch (error) {
    next(error);
  }
};
