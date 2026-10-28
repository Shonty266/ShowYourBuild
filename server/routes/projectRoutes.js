const express = require('express');
const router = express.Router();
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const { createProject, getProjects, getUserProjects, toggleLike, getRecommendations, getPersonalizedFeed, toggleBookmark } = require('../controllers/projectController');
const upload = require('../utils/uploadConfig');

// Routes
// Routes
router.post('/', protect, upload.array('images', 5), createProject);
router.get('/', getProjects);
router.get('/feed', protect, getPersonalizedFeed);
router.get('/user/:userId', getUserProjects);
router.put('/:id/like', protect, toggleLike);
router.put('/:id/bookmark', protect, toggleBookmark);
router.put('/:id', protect, upload.array('images', 5), require('../controllers/projectController').updateProject);
router.delete('/:id', protect, require('../controllers/projectController').deleteProject);
router.put('/:id/teammates/respond', protect, require('../controllers/projectController').respondToCollaboration);
router.post('/:id/comment', protect, require('../controllers/projectController').addComment);
router.get('/:id/recommendations', getRecommendations);
router.put('/:id/summary', protect, require('../controllers/projectController').regenerateSummary);
router.post('/generate-summary', protect, require('../controllers/aiController').generateSummary);
router.post('/:id/view', require('../controllers/projectController').incrementView);
router.get('/:id', require('../controllers/projectController').getProjectById);

module.exports = router;
