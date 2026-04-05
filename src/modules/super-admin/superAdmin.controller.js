const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const superAdminService = require('./superAdmin.service');

// ========================
// USER MANAGEMENT
// ========================

const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, role, status } = req.query;
  const result = await superAdminService.getUsers({ page, limit, role, status });
  ApiResponse.success(res, {
    data: result.data,
    pagination: result.pagination,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const data = await superAdminService.createUser(req.body, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'User created successfully',
    data,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const data = await superAdminService.updateUser(userId, req.body, req);
  ApiResponse.success(res, {
    message: 'User updated successfully',
    data,
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { status } = req.body;
  const data = await superAdminService.updateUserStatus(userId, status, req);
  ApiResponse.success(res, {
    message: `User status changed to ${status}`,
    data,
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const data = await superAdminService.resetPassword(userId, req);
  ApiResponse.success(res, {
    message: 'Password reset successfully',
    data,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  await superAdminService.deleteUser(userId, req);
  ApiResponse.success(res, {
    message: 'User deleted successfully',
  });
});

// ========================
// FACULTY MANAGEMENT
// ========================

const getFaculties = asyncHandler(async (req, res) => {
  const data = await superAdminService.getFaculties();
  ApiResponse.success(res, { data });
});

const createFaculty = asyncHandler(async (req, res) => {
  const data = await superAdminService.createFaculty(req.body, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Faculty created successfully',
    data,
  });
});

const updateFaculty = asyncHandler(async (req, res) => {
  const { facultyId } = req.params;
  const data = await superAdminService.updateFaculty(facultyId, req.body, req);
  ApiResponse.success(res, {
    message: 'Faculty updated successfully',
    data,
  });
});

const deleteFaculty = asyncHandler(async (req, res) => {
  const { facultyId } = req.params;
  await superAdminService.deleteFaculty(facultyId, req);
  ApiResponse.success(res, {
    message: 'Faculty deleted successfully',
  });
});

// ========================
// DEPARTMENT MANAGEMENT
// ========================

const getDepartments = asyncHandler(async (req, res) => {
  const data = await superAdminService.getDepartments();
  ApiResponse.success(res, { data });
});

const createDepartment = asyncHandler(async (req, res) => {
  const data = await superAdminService.createDepartment(req.body, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Department created successfully',
    data,
  });
});

const updateDepartment = asyncHandler(async (req, res) => {
  const { departmentId } = req.params;
  const data = await superAdminService.updateDepartment(departmentId, req.body, req);
  ApiResponse.success(res, {
    message: 'Department updated successfully',
    data,
  });
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const { departmentId } = req.params;
  await superAdminService.deleteDepartment(departmentId, req);
  ApiResponse.success(res, {
    message: 'Department deleted successfully',
  });
});

// ========================
// SEMESTER MANAGEMENT
// ========================

const getSemesters = asyncHandler(async (req, res) => {
  const data = await superAdminService.getSemesters();
  ApiResponse.success(res, { data });
});

const createSemester = asyncHandler(async (req, res) => {
  const data = await superAdminService.createSemester(req.body, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Semester created successfully',
    data,
  });
});

const updateSemester = asyncHandler(async (req, res) => {
  const { semesterId } = req.params;
  const data = await superAdminService.updateSemester(semesterId, req.body, req);
  ApiResponse.success(res, {
    message: 'Semester updated successfully',
    data,
  });
});

const activateSemester = asyncHandler(async (req, res) => {
  const { semesterId } = req.params;
  const data = await superAdminService.activateSemester(semesterId, req);
  ApiResponse.success(res, {
    message: 'Semester activated successfully',
    data,
  });
});

const deleteSemester = asyncHandler(async (req, res) => {
  const { semesterId } = req.params;
  await superAdminService.deleteSemester(semesterId, req);
  ApiResponse.success(res, {
    message: 'Semester deleted successfully',
  });
});

// ========================
// DASHBOARD & REPORTS
// ========================

const getDashboard = asyncHandler(async (req, res) => {
  const data = await superAdminService.getDashboard();
  ApiResponse.success(res, { data });
});

const getStudentReport = asyncHandler(async (req, res) => {
  const data = await superAdminService.getStudentReport();
  ApiResponse.success(res, { data });
});

const getEnrollmentReport = asyncHandler(async (req, res) => {
  const data = await superAdminService.getEnrollmentReport();
  ApiResponse.success(res, { data });
});

module.exports = {
  getUsers, createUser, updateUser, updateUserStatus, resetPassword, deleteUser,
  getFaculties, createFaculty, updateFaculty, deleteFaculty,
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getSemesters, createSemester, updateSemester, activateSemester, deleteSemester,
  getDashboard, getStudentReport, getEnrollmentReport,
};
