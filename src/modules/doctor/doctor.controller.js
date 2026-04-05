const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const doctorService = require('./doctor.service');

// ========================
// COURSES
// ========================

const getMyCourses = asyncHandler(async (req, res) => {
  const data = await doctorService.getMyCourses(req.user.id);
  ApiResponse.success(res, { data });
});

const getCourseStudents = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const data = await doctorService.getCourseStudents(req.user.id, courseId);
  ApiResponse.success(res, { data });
});

// ========================
// GRADES
// ========================

const getCourseGrades = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const data = await doctorService.getCourseGrades(req.user.id, courseId);
  ApiResponse.success(res, { data });
});

const updateGrade = asyncHandler(async (req, res) => {
  const { gradeId } = req.params;
  const data = await doctorService.updateGrade(req.user.id, gradeId, req.body, req);
  ApiResponse.success(res, {
    message: 'Grade updated successfully',
    data,
  });
});

const bulkUpdateGrades = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const data = await doctorService.bulkUpdateGrades(req.user.id, courseId, req.body, req);
  ApiResponse.success(res, {
    message: `${data.length} grades updated successfully`,
    data,
  });
});

// ========================
// ATTENDANCE
// ========================

const recordAttendance = asyncHandler(async (req, res) => {
  const data = await doctorService.recordAttendance(req.user.id, req.body, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: `Attendance recorded for ${data.length} students`,
    data,
  });
});

const getCourseAttendance = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const data = await doctorService.getCourseAttendance(req.user.id, courseId);
  ApiResponse.success(res, { data });
});

// ========================
// ANNOUNCEMENTS
// ========================

const createAnnouncement = asyncHandler(async (req, res) => {
  const data = await doctorService.createAnnouncement(req.user.id, req.body, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Announcement created successfully',
    data,
  });
});

const getMyAnnouncements = asyncHandler(async (req, res) => {
  const data = await doctorService.getMyAnnouncements(req.user.id);
  ApiResponse.success(res, { data });
});

// ========================
// SCHEDULE
// ========================

const getMySchedule = asyncHandler(async (req, res) => {
  const data = await doctorService.getMySchedule(req.user.id);
  ApiResponse.success(res, { data });
});

const addCourseSchedule = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const data = await doctorService.addCourseSchedule(req.user.id, courseId, req.body, req);
  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Schedule added successfully',
    data,
  });
});

// ========================
// PROFILE
// ========================

const getProfile = asyncHandler(async (req, res) => {
  const data = await doctorService.getProfile(req.user.id);
  ApiResponse.success(res, { data });
});

const updateProfile = asyncHandler(async (req, res) => {
  const data = await doctorService.updateProfile(req.user.id, req.body, req);
  ApiResponse.success(res, {
    message: 'Profile updated successfully',
    data,
  });
});

module.exports = {
  getMyCourses, getCourseStudents,
  getCourseGrades, updateGrade, bulkUpdateGrades,
  recordAttendance, getCourseAttendance,
  createAnnouncement, getMyAnnouncements,
  getMySchedule, addCourseSchedule,
  getProfile, updateProfile,
};
