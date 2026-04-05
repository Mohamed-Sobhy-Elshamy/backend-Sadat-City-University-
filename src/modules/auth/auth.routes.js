const { Router } = require('express');
const authController = require('./auth.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');
const {
  loginSchema,
  registerStudentSchema,
  refreshTokenSchema,
  changePasswordSchema,
} = require('./auth.validation');

const router = Router();

// Public routes
router.post('/login', validate(loginSchema), authController.login);
router.post('/register/student', validate(registerStudentSchema), authController.registerStudent);
router.post('/refresh-token', validate(refreshTokenSchema), authController.refreshToken);

// Protected routes
router.get('/me', authenticate, authController.getMe);
router.put('/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);
router.post('/logout', authenticate, authController.logout);

module.exports = router;
