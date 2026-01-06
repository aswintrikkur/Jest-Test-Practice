const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
} = require('../controllers/auth.controllers');

/**
 * POST /api/auth/register
 * Create a new user account
 */
router.post('/register', register);

/**
 * POST /api/auth/login
 * Log in and get a token (JWT)
 */
router.post('/login', login);

/**
 * POST /api/auth/logout
 * Invalidate token / clear auth session
 */
router.post('/logout', logout);

module.exports = router;
