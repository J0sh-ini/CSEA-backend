const eventRepo = require('../repositories/eventRepo');

const eventController = {
  /** POST /api/events — admin only */
  async create(req, res, next) {
    try {
      const { event_name, date, time, description } = req.body;
      const image = req.file ? `/uploads/${req.file.filename}` : req.body.image || null;
      const event = await eventRepo.create({ event_name, date, time, image, description });
      res.status(201).json({ success: true, data: event });
    } catch (err) {
      next(err);
    }
  },

  /** GET /api/events/all — admin only, returns every event */
  async getAll(req, res, next) {
    try {
      const events = await eventRepo.findAll();
      res.json({ success: true, data: events });
    } catch (err) {
      next(err);
    }
  },

  /** GET /api/events — any authenticated user, returns events from today onward */
  async getAvailable(req, res, next) {
    try {
      const events = await eventRepo.findAllAvailable();
      res.json({ success: true, data: events });
    } catch (err) {
      next(err);
    }
  },

  /** GET /api/events/:id */
  async getById(req, res, next) {
    try {
      const event = await eventRepo.findById(req.params.id);
      if (!event) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      res.json({ success: true, data: event });
    } catch (err) {
      next(err);
    }
  },

  /** PUT /api/events/:id — admin only */
  async update(req, res, next) {
    try {
      const existing = await eventRepo.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }

      const fields = {};
      ['event_name', 'date', 'time', 'description'].forEach((key) => {
        if (req.body[key] !== undefined) fields[key] = req.body[key];
      });
      if (req.file) fields.image = `/uploads/${req.file.filename}`;
      else if (req.body.image !== undefined) fields.image = req.body.image;

      const event = await eventRepo.update(req.params.id, fields);
      res.json({ success: true, data: event });
    } catch (err) {
      next(err);
    }
  },

  /** DELETE /api/events/:id — admin only */
  async delete(req, res, next) {
    try {
      const event = await eventRepo.delete(req.params.id);
      if (!event) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      res.json({ success: true, message: 'Event deleted successfully.' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = eventController;
