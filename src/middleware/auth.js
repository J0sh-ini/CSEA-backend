const jwt = require('jsonwebtoken');
const adminRepo = require('../repositories/adminRepo');

/**
 * Verifies JWT from Authorization header and attaches decoded payload to req.user.
 */
const authenticate = (req, res, next) => {
  const header = req.header('Authorization');
  const token = header && header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

/**
 * Restricts access to admin-only routes. Must be used after authenticate.
 * Admin access is granted only when the authenticated email exists in the admins table.
 */
const authorizeAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied. Admin privileges required.' });
  }

  adminRepo
    .findByEmail(req.user.email)
    .then((admin) => {
      if (!admin) {
        return res.status(403).json({ success: false, message: 'Access denied. Admin privileges required.' });
      }
      next();
    })
    .catch((err) => next(err));
};

module.exports = { authenticate, authorizeAdmin };
