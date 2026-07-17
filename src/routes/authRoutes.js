const express = require('express');
const { validate } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { registerValidator, loginValidator, adminLoginValidator } = require('../validators/authValidators');
const authController = require('../controllers/authController');

const router = express.Router();

// POST /api/auth/register
router.post('/register', [...registerValidator, validate], authController.register);

// POST /api/auth/login  (student)
router.post('/login', [...loginValidator, validate], authController.login);

// POST /api/auth/admin/login
router.post('/admin/login', [...adminLoginValidator, validate], authController.adminLogin);

// GET /api/auth/profile
router.get('/profile', authenticate, authController.getProfile);

module.exports = router;
