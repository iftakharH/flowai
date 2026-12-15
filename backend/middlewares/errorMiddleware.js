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

  res.status(statusCode).json({
    message,
    ...(err.code ? { code: err.code } : {}),
    // Only expose stack traces in explicit local development. On hosted
    // environments (where NODE_ENV may be unset) never leak internals.
    stack: process.env.NODE_ENV === 'development' ? err.stack : null,
  });
};

module.exports = { notFound, errorHandler };
