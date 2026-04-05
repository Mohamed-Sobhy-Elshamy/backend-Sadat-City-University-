const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const authService = require('./auth.service');

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const data = await authService.login(email, password);
  ApiResponse.success(res, {
    message: 'Login successful',
    data,
  });
});

/**
 * POST /api/auth/register/student
 */
const registerStudent = asyncHandler(async (req, res) => {
  const data = await authService.registerStudent(req.body);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Student registered successfully',
    data,
  });
});

/**
 * POST /api/auth/refresh-token
 */
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.body;
  const data = await authService.refreshToken(token);
  ApiResponse.success(res, {
    data,
  });
});

/**
 * GET /api/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
  const data = await authService.getProfile(req.user.id);
  ApiResponse.success(res, { data });
});

/**
 * PUT /api/auth/change-password
 */
const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  await authService.changePassword(req.user.id, oldPassword, newPassword);
  ApiResponse.success(res, {
    message: 'Password changed successfully',
  });
});

/**
 * POST /api/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  await authService.logout(req.user.id, refreshToken);
  ApiResponse.success(res, {
    message: 'Logged out successfully',
  });
});

module.exports = {
  login,
  registerStudent,
  refreshToken,
  getMe,
  changePassword,
  logout,
};
