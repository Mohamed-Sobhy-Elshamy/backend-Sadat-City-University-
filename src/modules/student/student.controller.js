const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const studentService = require('./student.service');

// ========================
// COURSES
// ========================

const getMyCourses = asyncHandler(async (req, res) => {
  const data = await studentService.getMyCourses(req.user.id);
  ApiResponse.success(res, { data });
});

const getAvailableCourses = asyncHandler(async (req, res) => {
  const data = await studentService.getAvailableCourses(req.user.id);
  ApiResponse.success(res, { data });
});

const enrollInCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const data = await studentService.enrollInCourse(req.user.id, courseId, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Enrolled successfully',
    data,
  });
});

const dropCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  await studentService.dropCourse(req.user.id, courseId, req);
  ApiResponse.success(res, {
    message: 'Course dropped successfully',
  });
});

// ========================
// GRADES
// ========================

const getMyGrades = asyncHandler(async (req, res) => {
  const data = await studentService.getMyGrades(req.user.id);
  ApiResponse.success(res, { data });
});

const getCourseGrades = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const data = await studentService.getCourseGrades(req.user.id, courseId);
  ApiResponse.success(res, { data });
});

// ========================
// GPA
// ========================

const getGPA = asyncHandler(async (req, res) => {
  const data = await studentService.getGPA(req.user.id);
  ApiResponse.success(res, { data });
});

// ========================
// ATTENDANCE
// ========================

const getMyAttendance = asyncHandler(async (req, res) => {
  const result = await studentService.getMyAttendance(req.user.id);
  return res.status(200).json({
    success: true,
    data: result.data,
    stats: result.stats,
  });
});

const getCourseAttendance = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const result = await studentService.getCourseAttendance(req.user.id, courseId);
  return res.status(200).json({
    success: true,
    data: result.data,
    stats: result.stats,
  });
});

// ========================
// SCHEDULE
// ========================

const getMySchedule = asyncHandler(async (req, res) => {
  const data = await studentService.getMySchedule(req.user.id);
  ApiResponse.success(res, { data });
});

// ========================
// ANNOUNCEMENTS
// ========================

const getAnnouncements = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const result = await studentService.getAnnouncements(req.user.id, { page, limit });
  return res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

// ========================
// PROFILE
// ========================

const getProfile = asyncHandler(async (req, res) => {
  const data = await studentService.getProfile(req.user.id);
  ApiResponse.success(res, { data });
});

const updateProfile = asyncHandler(async (req, res) => {
  const data = await studentService.updateProfile(req.user.id, req.body, req);
  ApiResponse.success(res, {
    message: 'Profile updated successfully',
    data,
  });
});

// ========================
// DASHBOARD
// ========================

const getDashboard = asyncHandler(async (req, res) => {
  const data = await studentService.getDashboard(req.user.id);
  ApiResponse.success(res, { data });
});

module.exports = {
  getMyCourses, getAvailableCourses, enrollInCourse, dropCourse,
  getMyGrades, getCourseGrades,
  getGPA,
  getMyAttendance, getCourseAttendance,
  getMySchedule,
  getAnnouncements,
  getProfile, updateProfile,
  getDashboard,
};
