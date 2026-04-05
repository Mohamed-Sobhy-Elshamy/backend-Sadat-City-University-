/**
 * Wraps an async route handler to catch errors and pass them to next()
 * @param {Function} fn - Async function (req, res, next)
 * @returns {Function} Express middleware
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = asyncHandler;
