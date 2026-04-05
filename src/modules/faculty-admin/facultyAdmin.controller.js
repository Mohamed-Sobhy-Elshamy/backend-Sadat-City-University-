const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const facultyAdminService = require('./facultyAdmin.service');

// ========================
// DEPARTMENTS
// ========================

const getDepartments = asyncHandler(async (req, res) => {
  const data = await facultyAdminService.getDepartments(req.user.id);
  ApiResponse.success(res, { data });
});

const createDepartment = asyncHandler(async (req, res) => {
  const data = await facultyAdminService.createDepartment(req.user.id, req.body, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Department created successfully',
    data,
  });
});

// ========================
// COURSES
// ========================

const getCourses = asyncHandler(async (req, res) => {
  const data = await facultyAdminService.getCourses(req.user.id);
  ApiResponse.success(res, { data });
});

const createCourse = asyncHandler(async (req, res) => {
  const data = await facultyAdminService.createCourse(req.user.id, req.body, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Course created successfully',
    data,
  });
});

const updateCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const data = await facultyAdminService.updateCourse(req.user.id, courseId, req.body, req);
  ApiResponse.success(res, {
    message: 'Course updated successfully',
    data,
  });
});

const deleteCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  await facultyAdminService.deleteCourse(req.user.id, courseId, req);
  ApiResponse.success(res, {
    message: 'Course deleted successfully',
  });
});

// ========================
// DOCTORS
// ========================

const getDoctors = asyncHandler(async (req, res) => {
  const data = await facultyAdminService.getDoctors(req.user.id);
  ApiResponse.success(res, { data });
});

// ========================
// STUDENTS
// ========================

const getStudents = asyncHandler(async (req, res) => {
  const { departmentId, status, level } = req.query;
  const data = await facultyAdminService.getStudents(req.user.id, { departmentId, status, level });
  ApiResponse.success(res, { data });
});

const updateStudentStatus = asyncHandler(async (req, res) => {
  const { studentId } = req.params;
  const { status } = req.body;
  const data = await facultyAdminService.updateStudentStatus(req.user.id, studentId, status, req);
  ApiResponse.success(res, {
    message: 'Student status updated successfully',
    data,
  });
});

// ========================
// DASHBOARD
// ========================

const getDashboard = asyncHandler(async (req, res) => {
  const data = await facultyAdminService.getDashboard(req.user.id);
  ApiResponse.success(res, { data });
});

module.exports = {
  getDepartments, createDepartment,
  getCourses, createCourse, updateCourse, deleteCourse,
  getDoctors,
  getStudents, updateStudentStatus,
  getDashboard,
};
