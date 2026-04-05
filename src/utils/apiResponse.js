/**
 * Standardized API Response Helper
 */

class ApiResponse {
  /**
   * Success response
   */
  static success(res, { statusCode = 200, message = 'Success', data = null, pagination = null }) {
    const response = {
      success: true,
      message,
    };

    if (data !== null && data !== undefined) {
      response.data = data;
    }

    if (pagination) {
      response.pagination = pagination;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Error response
   */
  static error(res, { statusCode = 500, message = 'Internal Server Error', code = 'SERVER_ERROR' }) {
    return res.status(statusCode).json({
      success: false,
      message,
      code,
    });
  }

  /**
   * Paginated success response
   */
  static paginated(res, { data, page, limit, total, message = 'Success' }) {
    const pages = Math.ceil(total / limit);
    return ApiResponse.success(res, {
      message,
      data,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total: parseInt(total, 10),
        pages,
      },
    });
  }
}

module.exports = ApiResponse;
