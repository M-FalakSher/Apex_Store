/**
 * ================================================================
 * server/routes/authRoutes.js — /api/auth
 * ================================================================
 */

const express = require('express');
const router = express.Router();
const ac = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { validate, rules } = require('../middleware/validate');

router.post('/register', validate(rules.register), ac.register);
router.post('/login', validate(rules.login), ac.login);
router.post('/logout', requireAuth, ac.logout);
router.get('/me', requireAuth, ac.getMe);
router.put('/me', requireAuth, ac.updateMe);
router.put('/password', requireAuth, ac.changePassword);

module.exports = router;