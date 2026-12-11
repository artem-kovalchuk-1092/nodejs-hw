import { HttpError } from 'http-errors';

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.statusCode ?? err.status).json({
      message: err.message,
    });
    return;
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({ message: 'File size must not exceed 2MB' });
    return;
  }

  res.status(500).json({
    message: 'Internal Server Error',
  });
};
