const ApiResponse = require('../utils/apiResponse');

/**
 * Joi Request Validation Middleware
 * Validates req.body against a Joi schema
 * @param {Object} schema - Joi validation schema
 * @returns {Function} Express middleware
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessages = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/"/g, ''),
      }));

      return ApiResponse.error(res, {
        statusCode: 400,
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        errors: errorMessages,
      });
    }

    // Replace body with validated/sanitized data
    req.body = value;
    next();
  };
};

/**
 * Validate query parameters
 * @param {Object} schema - Joi validation schema
 * @returns {Function} Express middleware
 */
const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessages = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/"/g, ''),
      }));

      return ApiResponse.error(res, {
        statusCode: 400,
        message: 'Query validation failed',
        code: 'VALIDATION_ERROR',
        errors: errorMessages,
      });
    }

    req.query = value;
    next();
  };
};

module.exports = { validate, validateQuery };
