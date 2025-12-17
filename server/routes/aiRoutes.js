const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

// Route to generate project description
// Protected because we don't want public abuse of the potentially expensive CPU task
router.post('/generate-description', protect, aiController.generateDescription);

module.exports = router;
