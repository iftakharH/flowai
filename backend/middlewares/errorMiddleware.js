const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.status || err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message;

  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found';
  }

  if (statusCode >= 500) {
    console.error(`FlowAI API ${req.method} ${req.originalUrl}:`, err);
  }

  // Stack traces are logged server-side for 5xx errors and never returned
  // to clients, regardless of NODE_ENV.
  res.status(statusCode).json({
    message,
    ...(err.code ? { code: err.code } : {}),
  });
};

module.exports = { notFound, errorHandler };
