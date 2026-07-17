const registrationRepo = require('../repositories/registrationRepo');
const eventRepo = require('../repositories/eventRepo');

const registrationController = {
  /** POST /api/registrations/events/:event_id — student registers for event */
  async register(req, res, next) {
    try {
      const { event_id } = req.params;
      const { registration_number, college } = req.user;

      const event = await eventRepo.findById(event_id);
      if (!event) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }

      const already = await registrationRepo.exists(registration_number, college, event_id);
      if (already) {
        return res.status(409).json({ success: false, message: 'Already registered for this event.' });
      }

      const registration = await registrationRepo.register(registration_number, college, event_id);
      res.status(201).json({ success: true, data: registration });
    } catch (err) {
      next(err);
    }
  },

  /** DELETE /api/registrations/events/:event_id — student unregisters */
  async unregister(req, res, next) {
    try {
      const { event_id } = req.params;
      const { registration_number, college } = req.user;

      const result = await registrationRepo.unregister(registration_number, college, event_id);
      if (!result) {
        return res.status(404).json({ success: false, message: 'Registration not found.' });
      }
      res.json({ success: true, message: 'Successfully unregistered from event.' });
    } catch (err) {
      next(err);
    }
  },

  /** GET /api/registrations/my — student views their registrations */
  async getMyRegistrations(req, res, next) {
    try {
      const { registration_number, college } = req.user;
      const registrations = await registrationRepo.findByStudent(registration_number, college);
      res.json({ success: true, data: registrations });
    } catch (err) {
      next(err);
    }
  },

  /** GET /api/registrations/events/:event_id/participants — admin views participants */
  async getEventParticipants(req, res, next) {
    try {
      const event = await eventRepo.findById(req.params.event_id);
      if (!event) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      const participants = await registrationRepo.findByEvent(req.params.event_id);
      res.json({ success: true, data: { event, participants } });
    } catch (err) {
      next(err);
    }
  },

  /** GET /api/registrations/events/:event_id/stats — admin views event stats */
  async getEventStats(req, res, next) {
    try {
      const event = await eventRepo.findById(req.params.event_id);
      if (!event) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      const stats = await registrationRepo.getEventStats(req.params.event_id);
      res.json({ success: true, data: { event, stats } });
    } catch (err) {
      next(err);
    }
  },

  /** GET /api/registrations/all — admin views all registrations */
  async getAllRegistrations(req, res, next) {
    try {
      const registrations = await registrationRepo.getAllRegistrations();
      res.json({ success: true, data: registrations });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = registrationController;
