const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/authMiddleware');
const { getCurrentUser } = require('../controllers/currentUserController');

router.get('/current-user', authenticateToken, getCurrentUser);

module.exports = router;