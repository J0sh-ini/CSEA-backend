const { body, param } = require('express-validator');

const eventIdParam = [
  param('id').isInt().withMessage('Event ID must be an integer.'),
];

const createEventValidator = [
  body('event_name').trim().notEmpty().withMessage('Event name is required.'),
  body('date').isDate().withMessage('Valid date is required (YYYY-MM-DD).'),
  body('time')
    .matches(/^\d{2}:\d{2}(:\d{2})?$/)
    .withMessage('Valid time is required (HH:MM or HH:MM:SS).'),
];

const updateEventValidator = [
  param('id').isInt().withMessage('Event ID must be an integer.'),
  body('event_name').optional().trim().notEmpty().withMessage('Event name cannot be empty.'),
  body('date').optional().isDate().withMessage('Valid date is required (YYYY-MM-DD).'),
  body('time')
    .optional()
    .matches(/^\d{2}:\d{2}(:\d{2})?$/)
    .withMessage('Valid time is required (HH:MM or HH:MM:SS).'),
];

module.exports = { eventIdParam, createEventValidator, updateEventValidator };
