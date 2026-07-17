const { body } = require('express-validator');

const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('registration_number').trim().notEmpty().withMessage('Registration number is required.'),
  body('college').trim().notEmpty().withMessage('College is required.'),
  body('department').trim().notEmpty().withMessage('Department is required.'),
  body('year').isInt({ min: 1, max: 5 }).withMessage('Year must be between 1 and 5.'),
  body('email')
    .isEmail()
    .withMessage('Valid email is required.'),
  body('contact_no')
    .trim()
    .notEmpty()
    .withMessage('Contact number is required.')
    .matches(/^\d{10}$/)
    .withMessage('Contact number must be 10 digits.'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
];

const loginValidator = [
  body('email').isEmail().withMessage('Valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

const adminLoginValidator = [
  body('email').isEmail().withMessage('Valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

module.exports = { registerValidator, loginValidator, adminLoginValidator };
