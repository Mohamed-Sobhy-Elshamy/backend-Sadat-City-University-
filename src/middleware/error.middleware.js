const env = require('../config/environment');

/**
 * Global Error Handler Middleware
 * Handles all uncaught errors and sends standardized error responses
 */
const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let code = err.code || 'SERVER_ERROR';

  // Log errors
  if (env.NODE_ENV === 'development') {
    console.error('❌ Error:', err);
  } else {
    console.error('❌ Error:', err.message);
  }

  // PostgreSQL unique violation (duplicate key)
  if (err.code === '23505') {
    statusCode = 409;
    message = 'Duplicate entry. This record already exists.';
    code = 'DUPLICATE_ENTRY';

    // Extract field name from detail
    if (err.detail) {
      const match = err.detail.match(/Key \((\w+)\)=/);
      if (match) {
        message = `A record with this ${match[1]} already exists.`;
      }
    }
  }

  // PostgreSQL foreign key violation
  if (err.code === '23503') {
    statusCode = 409;
    message = 'Referenced record does not exist or cannot be deleted due to dependencies.';
    code = 'FOREIGN_KEY_VIOLATION';

    if (err.detail) {
      const match = err.detail.match(/Key \((\w+)\)=\((\w+)\)/);
      if (match) {
        message = `Referenced ${match[1]} with value "${match[2]}" does not exist.`;
      }
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    code = 'INVALID_TOKEN';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    code = 'TOKEN_EXPIRED';
  }

  // Joi validation errors
  if (err.isJoi) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    const details = err.details.map((d) => d.message).join(', ');
    message = details;
  }

  // Never expose stack traces in production
  const response = {
    success: false,
    message,
    code,
  };

  if (env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};

module.exports = { errorHandler };
