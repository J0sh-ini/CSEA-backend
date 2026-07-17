const express = require('express');
const multer = require('multer');
const path = require('path');
const { validate } = require('../middleware/validate');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { eventIdParam, createEventValidator, updateEventValidator } = require('../validators/eventValidators');
const eventController = require('../controllers/eventController');

const router = express.Router();

// Multer storage for event images
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, 'uploads/'),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only image files (jpg, jpeg, png, gif, webp) are allowed.'));
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// GET /api/events — available (upcoming) events for all authenticated users
router.get('/', authenticate, eventController.getAvailable);

// GET /api/events/all — every event, admin only
router.get('/all', authenticate, authorizeAdmin, eventController.getAll);

// GET /api/events/:id
router.get('/:id', authenticate, [...eventIdParam, validate], eventController.getById);

// POST /api/events — admin only
router.post(
  '/',
  authenticate,
  authorizeAdmin,
  upload.single('image'),
  [...createEventValidator, validate],
  eventController.create
);

// PUT /api/events/:id — admin only
router.put(
  '/:id',
  authenticate,
  authorizeAdmin,
  upload.single('image'),
  [...updateEventValidator, validate],
  eventController.update
);

// DELETE /api/events/:id — admin only
router.delete('/:id', authenticate, authorizeAdmin, [...eventIdParam, validate], eventController.delete);

module.exports = router;
