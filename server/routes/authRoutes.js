const express = require('express');
const router = express.Router();
console.log('Auth routes loaded');
const passport = require('passport');
const { register, login, getMe, getUserById, logout, updateProfile, googleLogin, githubLogin, linkedinLogin, verifyOtp, resendOtp } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../utils/uploadConfig');

router.post('/register', register);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/user/:id', getUserById);
router.post('/logout', logout);
router.put('/profile', protect, upload.single('avatar'), updateProfile);

// Debug Route
router.get('/test', (req, res) => {
    res.send('Auth route is working');
});

// Social Login Routes (Code Exchange)
router.post('/google', googleLogin);
router.post('/github', githubLogin);
router.post('/linkedin', linkedinLogin);

module.exports = router;
