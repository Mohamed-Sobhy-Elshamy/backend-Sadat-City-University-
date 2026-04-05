const { verifyToken } = require('../utils/jwtHelper');
const ApiResponse = require('../utils/apiResponse');

/**
 * JWT Authentication Middleware
 * Verifies Bearer token from Authorization header
 * Attaches decoded user to req.user
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return ApiResponse.error(res, {
        statusCode: 401,
        message: 'Access token is required',
        code: 'TOKEN_REQUIRED',
      });
    }

    if (!authHeader.startsWith('Bearer ')) {
      return ApiResponse.error(res, {
        statusCode: 401,
        message: 'Invalid token format. Use: Bearer <token>',
        code: 'INVALID_TOKEN_FORMAT',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return ApiResponse.error(res, {
        statusCode: 401,
        message: 'Access token is required',
        code: 'TOKEN_REQUIRED',
      });
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.error(res, {
        statusCode: 401,
        message: 'Token expired',
        code: 'TOKEN_EXPIRED',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return ApiResponse.error(res, {
        statusCode: 401,
        message: 'Invalid token',
        code: 'INVALID_TOKEN',
      });
    }

    return ApiResponse.error(res, {
      statusCode: 401,
      message: 'Authentication failed',
      code: 'AUTH_FAILED',
    });
  }
};

module.exports = { authenticate };
