const express = require('express');
const { validate } = require('../middleware/validate');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { eventIdParam } = require('../validators/registrationValidators');
const registrationController = require('../controllers/registrationController');

const router = express.Router();

// Student: register for an event
router.post('/events/:event_id', authenticate, [...eventIdParam, validate], registrationController.register);

// Student: unregister from an event
router.delete('/events/:event_id', authenticate, [...eventIdParam, validate], registrationController.unregister);

// Student: view my registered events
router.get('/my', authenticate, registrationController.getMyRegistrations);

// Admin: view all registrations across all events
router.get('/all', authenticate, authorizeAdmin, registrationController.getAllRegistrations);

// Admin: view participants for a specific event
router.get(
  '/events/:event_id/participants',
  authenticate,
  authorizeAdmin,
  [...eventIdParam, validate],
  registrationController.getEventParticipants
);

// Admin: view event stats (counts by year, department, college)
router.get(
  '/events/:event_id/stats',
  authenticate,
  authorizeAdmin,
  [...eventIdParam, validate],
  registrationController.getEventStats
);

module.exports = router;
