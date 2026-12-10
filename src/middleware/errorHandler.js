export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  res.status(err.status || 500).json({
    message: err.message,
  });
};
