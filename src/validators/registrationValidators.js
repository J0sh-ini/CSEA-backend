const { param } = require('express-validator');

const eventIdParam = [
  param('event_id').isInt().withMessage('Event ID must be an integer.'),
];

module.exports = { eventIdParam };
