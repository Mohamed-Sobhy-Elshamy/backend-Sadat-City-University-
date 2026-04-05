const { Router } = require('express');
const controller = require('./doctor.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');

const router = Router();

// All routes require DOCTOR role
router.use(authenticate, authorize('DOCTOR'));

// Courses
router.get('/courses', controller.getMyCourses);
router.get('/courses/:courseId/students', controller.getCourseStudents);

// Grades
router.get('/courses/:courseId/grades', controller.getCourseGrades);
router.put('/grades/:gradeId', controller.updateGrade);
router.post('/courses/:courseId/grades/bulk', controller.bulkUpdateGrades);

// Attendance
router.post('/attendance', controller.recordAttendance);
router.get('/courses/:courseId/attendance', controller.getCourseAttendance);

// Announcements
router.post('/announcements', controller.createAnnouncement);
router.get('/announcements', controller.getMyAnnouncements);

// Schedule
router.get('/schedule', controller.getMySchedule);
router.post('/courses/:courseId/schedule', controller.addCourseSchedule);

// Profile
router.get('/profile', controller.getProfile);
router.put('/profile', controller.updateProfile);

module.exports = router;
