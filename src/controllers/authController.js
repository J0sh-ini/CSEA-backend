const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const studentRepo = require('../repositories/studentRepo');
const adminRepo = require('../repositories/adminRepo');

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  });

const authController = {
  /** POST /api/auth/register */
  async register(req, res, next) {
    try {
      const { registration_number, college, department, year, email, contact_no, password, name } = req.body;

      const existing = await studentRepo.findByEmail(email);
      if (existing) {
        return res.status(409).json({ success: false, message: 'Email already registered.' });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const student = await studentRepo.create({
        registration_number,
        college,
        department,
        year,
        email,
        contact_no,
        password: hashedPassword,
        name,
      });

      const token = signToken({
        registration_number: student.registration_number,
        college: student.college,
        email: student.email,
        role: 'student',
      });

      res.status(201).json({ success: true, data: { student, token } });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Student with this registration number and college already exists.',
        });
      }
      next(err);
    }
  },

  /** POST /api/auth/login  — student login */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const student = await studentRepo.findByEmail(email);
      if (!student) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const isMatch = await bcrypt.compare(password, student.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const token = signToken({
        registration_number: student.registration_number,
        college: student.college,
        email: student.email,
        role: 'student',
      });

      const { password: _, ...safe } = student;
      res.json({ success: true, data: { student: safe, token } });
    } catch (err) {
      next(err);
    }
  },

  /** POST /api/auth/admin/login  — admin login (checked against admins table) */
  async adminLogin(req, res, next) {
    try {
      const { email, password } = req.body;

      const admin = await adminRepo.findByEmail(email);
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const token = signToken({ email: admin.email, role: 'admin' });
      res.json({ success: true, data: { admin: { email: admin.email }, token } });
    } catch (err) {
      next(err);
    }
  },

  /** GET /api/auth/profile */
  async getProfile(req, res, next) {
    try {
      if (req.user.role === 'admin') {
        return res.json({ success: true, data: { email: req.user.email, role: 'admin' } });
      }
      const student = await studentRepo.findByPK(req.user.registration_number, req.user.college);
      if (!student) {
        return res.status(404).json({ success: false, message: 'Student not found.' });
      }
      res.json({ success: true, data: { ...student, role: 'student' } });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = authController;
