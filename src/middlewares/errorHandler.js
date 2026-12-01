import { logAuditEvent } from '../services/auditLogger.js';

/**
 * 404 Not Found Middleware
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Global Error-Handling Middleware
 * Returns strictly { success: false, message: ... } to the frontend with no stack traces.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message || 'Internal server error';

  // Mongoose bad ObjectId / CastError
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose duplicate key (E11000)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {}).join(', ');
    message = field
      ? `An account or record with this ${field} already exists.`
      : 'Duplicate record conflict.';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.length ? messages.join('. ') : 'Validation failed';
  }

  // Joi validation error
  if (err.errors && Array.isArray(err.errors) && err.errors.length) {
    message = err.errors.join('. ');
  }

  // JSON parse error
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
  }

  // Clean unescaped quotes from messages
  if (typeof message === 'string') {
    message = message.replace(/\"/g, '');
  }

  // Response strictly contains success and message (plus specific cases like remainingSeconds on rate-limiting)
  const response = {
    success: false,
    message,
    ...(err.remainingSeconds && { remainingSeconds: err.remainingSeconds }),
  };

  // Log errors on server console for debugging, never leak stack trace in HTTP response
  if (statusCode >= 500) {
    console.error(`❌ [SERVER ERROR ${statusCode}] ${req.method} ${req.originalUrl}:`, err);
    logAuditEvent({
      category: 'system',
      action: 'SERVER_ERROR',
      status: 'failure',
      req,
      metadata: {
        statusCode,
        errorName: err.name || 'Error',
        message,
      },
    });
  } else {
    console.warn(`⚠️ [${statusCode}] ${req.method} ${req.originalUrl} - ${message}`);
  }

  res.status(statusCode).json(response);
};

export { notFound, errorHandler };
export default errorHandler;
