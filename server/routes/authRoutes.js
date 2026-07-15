const express = require('express');
const router = express.Router();
const passport = require('passport');
const { register, login, getMe, getUserById, getUserByUsername, logout, updateProfile, googleLogin, githubLogin, verifyOtp, resendOtp, getAllUsers, deleteUser, searchUsers, toggleFollow, checkUsernameAvailability, getUserBySubdomain, checkSubdomainAvailability } = require('../controllers/authController');
const { protect, checkAuth, admin } = require('../middleware/authMiddleware');
const upload = require('../utils/uploadConfig');

router.post('/register', register);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/login', login);
router.get('/me', checkAuth, getMe);
router.get('/users', protect, admin, getAllUsers);
router.get('/check-username/:username', checkUsernameAvailability);
router.get('/check-subdomain/:subdomain', checkSubdomainAvailability);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/user/:id', getUserById);
router.get('/user/username/:username', getUserByUsername);
router.get('/user/subdomain/:subdomain', getUserBySubdomain);
router.post('/user/:id/follow', protect, toggleFollow);
router.get('/search', protect, searchUsers);
router.post('/logout', logout);
router.put('/profile', protect, upload.single('avatar'), updateProfile);

// Debug Route
router.get('/test', (req, res) => {
    res.send('Auth route is working');
});

// Social Login Routes (Code Exchange)
router.post('/google', googleLogin);
router.post('/github', githubLogin);

module.exports = router;
