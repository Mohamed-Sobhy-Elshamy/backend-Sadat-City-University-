const { Router } = require('express');
const controller = require('./student.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');

const router = Router();

// All routes require STUDENT role
router.use(authenticate, authorize('STUDENT'));

// Courses
router.get('/courses', controller.getMyCourses);
router.get('/available-courses', controller.getAvailableCourses);
router.post('/courses/:courseId/enroll', controller.enrollInCourse);
router.delete('/courses/:courseId/drop', controller.dropCourse);

// Grades
router.get('/grades', controller.getMyGrades);
router.get('/courses/:courseId/grades', controller.getCourseGrades);

// GPA
router.get('/gpa', controller.getGPA);

// Attendance
router.get('/attendance', controller.getMyAttendance);
router.get('/courses/:courseId/attendance', controller.getCourseAttendance);

// Schedule
router.get('/schedule', controller.getMySchedule);

// Announcements
router.get('/announcements', controller.getAnnouncements);

// Profile
router.get('/profile', controller.getProfile);
router.put('/profile', controller.updateProfile);

// Dashboard
router.get('/dashboard', controller.getDashboard);

module.exports = router;
