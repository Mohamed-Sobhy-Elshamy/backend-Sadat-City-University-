const { Router } = require('express');
const controller = require('./superAdmin.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');

const router = Router();

// All routes require SUPER_ADMIN role
router.use(authenticate, authorize('SUPER_ADMIN'));

// User Management
router.get('/users', controller.getUsers);
router.post('/users/create', controller.createUser);
router.put('/users/:userId', controller.updateUser);
router.patch('/users/:userId/status', controller.updateUserStatus);
router.post('/users/:userId/reset-password', controller.resetPassword);
router.delete('/users/:userId', controller.deleteUser);

// Faculty Management
router.get('/faculties', controller.getFaculties);
router.post('/faculties', controller.createFaculty);
router.put('/faculties/:facultyId', controller.updateFaculty);
router.delete('/faculties/:facultyId', controller.deleteFaculty);

// Department Management
router.get('/departments', controller.getDepartments);
router.post('/departments', controller.createDepartment);
router.put('/departments/:departmentId', controller.updateDepartment);
router.delete('/departments/:departmentId', controller.deleteDepartment);

// Semester Management
router.get('/semesters', controller.getSemesters);
router.post('/semesters', controller.createSemester);
router.put('/semesters/:semesterId', controller.updateSemester);
router.patch('/semesters/:semesterId/activate', controller.activateSemester);
router.delete('/semesters/:semesterId', controller.deleteSemester);

// Dashboard & Reports
router.get('/dashboard', controller.getDashboard);
router.get('/reports/students', controller.getStudentReport);
router.get('/reports/enrollment', controller.getEnrollmentReport);

module.exports = router;
