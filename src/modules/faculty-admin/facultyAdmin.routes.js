const { Router } = require('express');
const controller = require('./facultyAdmin.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');

const router = Router();

// All routes require FACULTY_ADMIN role
router.use(authenticate, authorize('FACULTY_ADMIN'));

// Departments
router.get('/departments', controller.getDepartments);
router.post('/departments', controller.createDepartment);

// Courses
router.get('/courses', controller.getCourses);
router.post('/courses', controller.createCourse);
router.put('/courses/:courseId', controller.updateCourse);
router.delete('/courses/:courseId', controller.deleteCourse);

// Doctors
router.get('/doctors', controller.getDoctors);

// Students
router.get('/students', controller.getStudents);
router.patch('/students/:studentId/status', controller.updateStudentStatus);

// Dashboard
router.get('/dashboard', controller.getDashboard);

module.exports = router;
