const User = require('../models/User');
const Notification = require('../models/Notification');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const nodemailer = require('nodemailer');
const { generateUniqueSubdomain } = require('../utils/subdomain');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const notifyAdminsOfSignup = async (newUser) => {
    try {
        const admins = await User.find({ isAdmin: true });
        if (admins.length > 0) {
            const notifications = admins.map(admin => ({
                recipient: admin._id,
                sender: newUser._id,
                type: 'signup',
                read: false
            }));
            await Notification.insertMany(notifications);
        }
    } catch (error) {
        console.error('Failed to notify admins of signup:', error);
    }
};

const sendOtpEmail = async (email, otp) => {
    const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #2563EB 0%, #1e40af 100%); padding: 32px 24px; text-align: center;">
            <div style="background-color: white; width: 60px; height: 60px; border-radius: 12px; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="#2563EB"/>
                    <path d="M2 17L12 22L22 17" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M2 12L12 17L22 12" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </div>
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700;">ShowYourBuild</h1>
        </div>
        <div style="padding: 32px 24px;">
            <h2 style="color: #1a1a1a; margin-top: 0; margin-bottom: 16px; font-size: 20px;">Verify your email address</h2>
            <p style="color: #4a4a4a; font-size: 16px; line-height: 1.5; margin-bottom: 24px;">
                Welcome to ShowYourBuild! Please use the verification code below to complete your registration and start showcasing your projects.
            </p>
            <div style="background-color: #f3f4f6; border-radius: 8px; padding: 16px; text-align: center; margin-bottom: 24px;">
                <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: bold; color: #2563EB; letter-spacing: 4px;">${otp}</span>
            </div>
            <p style="color: #6b7280; font-size: 14px; margin-top: 24px; text-align: center;">
                This code will expire in 10 minutes.<br>
                If you didn't request this code, you can safely ignore this email.
            </p>
        </div>
        <div style="background-color: #f9fafb; padding: 16px; text-align: center; border-top: 1px solid #e0e0e0;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">&copy; ${new Date().getFullYear()} ShowYourBuild. All rights reserved.</p>
        </div>
    </div>
    `;

    const mailOptions = {
        from: `ShowYourBuild <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Verify your account - ShowYourBuild',
        html: htmlContent
    };
    await transporter.sendMail(mailOptions);
};

const sendWelcomeEmail = async (email, username) => {
    const clientUrl = process.env.CLIENT_URL || 'https://showyourbuild.aryanh.online';

    const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden;">
        <div style="background: white; padding: 32px 24px; text-align: center;">
            <img src="./uploads/logo.png" alt="Logo" style="width: 150px; height: 150px; object-fit: contain;">
        </div>
        <div style="padding: 32px 24px; background: #F8FAFB;">
            <h2 style="color: #1a1a1a; margin-top: 0; margin-bottom: 16px; font-size: 20px;">Welcome, ${username}! 🚀</h2>
            <p style="color: #4a4a4a; font-size: 16px; line-height: 1.5; margin-bottom: 24px;">
                We're verified and excited to have you on board! You are now part of a community of builders, developers, and designers sharing their journey.
            </p>
            <p style="color: #4a4a4a; font-size: 16px; line-height: 1.5; margin-bottom: 32px;">
                Start exploring amazing projects or share your own build with the world.
            </p>
            <div style="text-align: center; margin-bottom: 16px;">
                <a href="${clientUrl}" style="background-color: #023e8a; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Start Exploring</a>
            </div>
        </div>
        <div style="background-color: white; padding: 16px; text-align: center; border-top: 1px solid #e0e0e0;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">&copy; ${new Date().getFullYear()} ShowYourBuild. All rights reserved.</p>
        </div>
    </div>
    `;

    const mailOptions = {
        from: `ShowYourBuild <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Welcome to ShowYourBuild! 🚀',
        html: htmlContent
    };
    await transporter.sendMail(mailOptions);
};

// @desc    Register new user & Send OTP
// @route   POST /auth/register
// @access  Public
const register = async (req, res) => {
    const { username, email, password, profession, experience, goal } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    // Check if user exists by email
    let user = await User.findOne({ email });

    if (user && user.isVerified) {
        return res.status(400).json({ message: 'Email already registered' });
    }

    // Check if username is taken
    const usernameExists = await User.findOne({ username: username.toLowerCase() });
    if (usernameExists && (!user || usernameExists._id.toString() !== user._id.toString())) {
        return res.status(400).json({ message: 'Username is already taken' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    const subdomain = await generateUniqueSubdomain(username);

    if (user && !user.isVerified) {
        // Update existing unverified user
        user.username = username;
        user.password = hashedPassword;
        user.profession = profession;
        user.experience = experience;
        user.goal = goal;
        user.otp = otp;
        user.otpExpires = otpExpires;
        user.subdomain = subdomain;
        await user.save();
    } else {
        // Create new unverified user
        user = await User.create({
            username,
            subdomain,
            email,
            password: hashedPassword,
            profession,
            experience,
            goal,
            otp,
            otpExpires,
            isVerified: false
        });
    }

    try {
        await sendOtpEmail(email, otp);
        res.status(200).json({ message: 'OTP sent to email', email });
    } catch (error) {
        console.error('Email send error:', error);
        res.status(500).json({ message: 'Failed to send OTP email' });
    }
};

// @desc    Verify OTP and Login
// @route   POST /auth/verify-otp
// @access  Public
const verifyOtp = async (req, res) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return res.status(400).json({ message: 'User not found' });
    }

    if (user.isVerified) {
        return res.status(400).json({ message: 'User already verified' });
    }

    if (user.otp !== otp || user.otpExpires < Date.now()) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Notify Admins of new signup
    await notifyAdminsOfSignup(user);

    // Send Welcome Email
    try {
        await sendWelcomeEmail(user.email, user.username);
    } catch (error) {
        console.error('Failed to send welcome email:', error);
    }

    const token = generateToken(user._id);
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({
        _id: user.id,
        username: user.username,
        email: user.email,
        subdomain: user.subdomain,
        avatar: user.avatar,
        profession: user.profession,
        experience: user.experience,
        goal: user.goal,
        isAdmin: user.isAdmin
    });
};

// @desc    Resend OTP
// @route   POST /auth/resend-otp
// @access  Public
const resendOtp = async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return res.status(400).json({ message: 'User not found' });
    }

    if (user.isVerified) {
        return res.status(400).json({ message: 'User already verified' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    user.otp = otp;
    user.otpExpires = otpExpires;
    await user.save();

    try {
        await sendOtpEmail(email, otp);
        res.status(200).json({ message: 'OTP resent to email' });
    } catch (error) {
        console.error('Email send error:', error);
        res.status(500).json({ message: 'Failed to send OTP email' });
    }
};

// @desc    Authenticate a user
// @route   POST /auth/login
// @access  Public
const login = async (req, res) => {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
        if (!user.isVerified) {
            return res.status(400).json({ message: 'Please verify your email address. You can request a new OTP by signing up again.' });
        }

        const token = generateToken(user._id);
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
            maxAge: 30 * 24 * 60 * 60 * 1000,
        });

        res.json({
            _id: user.id,
            username: user.username,
            email: user.email,
            subdomain: user.subdomain,
            avatar: user.avatar,
            isAdmin: user.isAdmin,
        });
    } else {
        res.status(400).json({ message: 'Invalid credentials' });
    }
};

// @desc    Get user data
// @route   GET /auth/me
// @access  Private
const getMe = async (req, res) => {
    if (req.user) {
        res.status(200).json(req.user);
    } else {
        // Return 200 to avoid console 401 errors for unauthenticated users
        res.status(200).json(null);
    }
};

// @desc    Logout user
// @route   POST /auth/logout
// @access  Public
const logout = (req, res) => {
    res.cookie('token', '', {
        httpOnly: true,
        expires: new Date(0)
    });
    res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Google Login (Exchange code for token)
const googleLogin = async (req, res) => {
    const { code, redirectUri: clientRedirectUri } = req.body;
    try {
        const clientId = process.env.GOOGLE_CLIENT_ID;
        const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
        const redirectUri = clientRedirectUri || `${process.env.CLIENT_URL}/auth/callback/google`;
        // Exchange code for tokens
        const { data } = await axios.post('https://oauth2.googleapis.com/token', {
            client_id: clientId,
            client_secret: clientSecret,
            code,
            grant_type: 'authorization_code',
            redirect_uri: redirectUri
        });

        const { access_token, id_token } = data;

        // Get user info
        const { data: profile } = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${access_token}` },
        });

        let user = await User.findOne({ googleId: profile.id });

        if (!user) {
            user = await User.findOne({ email: profile.email });
            if (user) {
                user.googleId = profile.id;
                await user.save();
            } else {
                 // Generate unique username for social login
                 let baseUsername = (profile.name || profile.email.split('@')[0]).toLowerCase().replace(/[^a-z0-9]/g, '');
                 let username = baseUsername;
                 let counter = 1;
                 while (await User.findOne({ username })) {
                     username = `${baseUsername}${counter}`;
                     counter++;
                 }
 
                 const subdomain = await generateUniqueSubdomain(username);
                 user = await User.create({
                     username,
                     subdomain,
                     email: profile.email,
                     googleId: profile.id,
                     avatar: profile.picture,
                     provider: 'google',
                     isVerified: true
                 });
                 await notifyAdminsOfSignup(user);
            }
        }

        const token = generateToken(user._id);

        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
            maxAge: 30 * 24 * 60 * 60 * 1000,
        });

        res.json({
            _id: user.id,
            username: user.username,
            email: user.email,
            subdomain: user.subdomain,
            avatar: user.avatar,
            isAdmin: user.isAdmin,
        });

    } catch (error) {
        console.error('Google login error (detailed):', error.response?.data || error.message);
        const errorMessage = error.response?.data?.error_description || error.response?.data?.error || error.message;
        res.status(400).json({ message: `Google login failed: ${errorMessage}` });
    }
};

const githubLogin = async (req, res) => {
    const { code, redirectUri: clientRedirectUri } = req.body;
    try {
        const { data } = await axios.post('https://github.com/login/oauth/access_token', {
            client_id: process.env.GITHUB_CLIENT_ID,
            client_secret: process.env.GITHUB_CLIENT_SECRET,
            code,
            redirect_uri: clientRedirectUri || `${process.env.CLIENT_URL}/auth/callback/github`
        }, {
            headers: { Accept: 'application/json' }
        });

        if (data.error) {
            throw new Error(data.error_description);
        }

        const accessToken = data.access_token;

        const { data: userProfile } = await axios.get('https://api.github.com/user', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });

        const { data: emails } = await axios.get('https://api.github.com/user/emails', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });

        const primaryEmail = emails.find(e => e.primary)?.email || emails[0]?.email;

        let user = await User.findOne({ githubId: userProfile.id.toString() });

        if (!user) {
            user = await User.findOne({ email: primaryEmail });
            if (user) {
                user.githubId = userProfile.id.toString();
                await user.save();
            } else {
                // Generate unique username for social login
                let baseUsername = (userProfile.login || userProfile.name || primaryEmail.split('@')[0]).toLowerCase().replace(/[^a-z0-9]/g, '');
                let username = baseUsername;
                let counter = 1;
                while (await User.findOne({ username })) {
                    username = `${baseUsername}${counter}`;
                    counter++;
                }

                const subdomain = await generateUniqueSubdomain(username);
                user = await User.create({
                    username,
                    subdomain,
                    email: primaryEmail,
                    githubId: userProfile.id.toString(),
                    avatar: userProfile.avatar_url,
                    provider: 'github',
                    isVerified: true
                });
                await notifyAdminsOfSignup(user);
            }
        }

        const token = generateToken(user._id);
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
            maxAge: 30 * 24 * 60 * 60 * 1000,
        });

        res.json({
            _id: user.id,
            username: user.username,
            email: user.email,
            subdomain: user.subdomain,
            avatar: user.avatar,
            isAdmin: user.isAdmin,
        });

    } catch (error) {
        console.error('GitHub login error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.error_description || error.response?.data?.error || error.message;
        res.status(400).json({ message: `GitHub login failed: ${errorMessage}` });
    }
};

// @desc    Get user by Username
// @route   GET /auth/user/username/:username
// @access  Public
const getUserByUsername = async (req, res) => {
    try {
        const user = await User.findOne({ username: req.params.username.toLowerCase() })
            .populate('followers', 'username avatar profession')
            .populate('following', 'username avatar profession')
            .select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get user by ID
// @route   GET /auth/user/:id
// @access  Public
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .populate('followers', 'username avatar profession')
            .populate('following', 'username avatar profession')
            .select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(400).json({ message: 'Invalid User ID' });
    }
};

// @desc    Update user profile
// @route   PUT /auth/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            // Check if username is changing and if new username is taken
            if (req.body.username && req.body.username.toLowerCase() !== user.username.toLowerCase()) {
                const existingUser = await User.findOne({ username: req.body.username.toLowerCase() });
                if (existingUser) {
                    return res.status(400).json({ message: 'Username is already taken' });
                }
                user.username = req.body.username.toLowerCase();
            }

            if (req.body.subdomain && req.body.subdomain.toLowerCase() !== user.subdomain?.toLowerCase()) {
                const cleanSub = req.body.subdomain
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, '')
                    .replace(/-+/g, '-')
                    .replace(/^-+|-+$/g, '');
                
                if (cleanSub.length < 3) {
                    return res.status(400).json({ message: 'Subdomain must be at least 3 characters and contain only letters, numbers, and hyphens' });
                }

                const existingUser = await User.findOne({ subdomain: cleanSub });
                if (existingUser && existingUser._id.toString() !== user._id.toString()) {
                    return res.status(400).json({ message: 'Subdomain is already taken' });
                }
                user.subdomain = cleanSub;
            } else if (!user.subdomain) {
                user.subdomain = await generateUniqueSubdomain(user.username);
            }

            user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
            user.profession = req.body.profession || user.profession;
            user.experience = req.body.experience || user.experience;
            user.goal = req.body.goal || user.goal;

            if (req.file) {
                // Cloudinary returns the URL in req.file.path
                user.avatar = req.file.path;
            } else if (req.body.avatar) {
                // If avatar is passed as string (url) and no file uploaded
                user.avatar = req.body.avatar;
            }

            if (req.body.socialLinks) {
                let socialLinksUpdates = req.body.socialLinks;
                if (typeof socialLinksUpdates === 'string') {
                    try {
                        socialLinksUpdates = JSON.parse(socialLinksUpdates);
                    } catch (e) {
                        console.error('Error parsing socialLinks:', e);
                    }
                }

                user.socialLinks = {
                    ...(user.socialLinks || {}),
                    ...socialLinksUpdates
                };
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                username: updatedUser.username,
                email: updatedUser.email,
                subdomain: updatedUser.subdomain,
                avatar: updatedUser.avatar,
                bio: updatedUser.bio,
                socialLinks: updatedUser.socialLinks,
                provider: updatedUser.provider,
                profession: updatedUser.profession,
                experience: updatedUser.experience,
                goal: updatedUser.goal,
                isAdmin: updatedUser.isAdmin
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        console.error('Error message:', error.message);
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all users
// @route   GET /auth/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete user
// @route   DELETE /auth/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            await user.deleteOne();
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Search users
// @route   GET /auth/search
// @access  Private
const searchUsers = async (req, res) => {
    try {
        const query = req.query.q;
        if (!query) return res.json([]);

        const users = await User.find({
            $or: [
                { username: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } }
            ]
        })
            .select('_id username email avatar profession')
            .limit(10);

        res.json(users);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const toggleFollow = async (req, res) => {
    try {
        const userToFollowId = req.params.id;
        const currentUserId = req.user._id;

        if (userToFollowId === currentUserId.toString()) {
            return res.status(400).json({ message: "You cannot follow yourself" });
        }

        const userToFollow = await User.findById(userToFollowId);
        const currentUser = await User.findById(currentUserId);

        if (!userToFollow || !currentUser) {
            return res.status(404).json({ message: "User not found" });
        }

        const isFollowing = currentUser.following.includes(userToFollowId);

        if (isFollowing) {
            // Unfollow
            currentUser.following.pull(userToFollowId);
            userToFollow.followers.pull(currentUserId);
        } else {
            // Follow
            currentUser.following.push(userToFollowId);
            userToFollow.followers.push(currentUserId);

            // Notify user
            await Notification.create({
                recipient: userToFollowId,
                sender: currentUserId,
                type: 'follow'
            });
        }

        await currentUser.save();
        await userToFollow.save();

        res.json({ message: isFollowing ? 'Unfollowed successfully' : 'Followed successfully', following: currentUser.following });
    } catch (error) {
        console.error('Error toggling follow:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const checkUsernameAvailability = async (req, res) => {
    try {
        const username = req.params.username.toLowerCase();
        const user = await User.findOne({ username });
        if (user) {
            return res.json({ available: false });
        }
        res.json({ available: true });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

const getUserBySubdomain = async (req, res) => {
    try {
        const user = await User.findOne({ subdomain: req.params.subdomain.toLowerCase() })
            .populate('followers', 'username avatar profession')
            .populate('following', 'username avatar profession')
            .select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

const checkSubdomainAvailability = async (req, res) => {
    try {
        const subdomain = req.params.subdomain.toLowerCase();
        
        // Clean it first to see if it's safe
        const cleanSub = subdomain
            .replace(/[^a-z0-9-]/g, '')
            .replace(/-+/g, '-')
            .replace(/^-+|-+$/g, '');

        if (cleanSub !== subdomain || subdomain.length < 3) {
            return res.json({ available: false, message: 'Invalid subdomain format' });
        }

        const user = await User.findOne({ subdomain });
        if (user) {
            return res.json({ available: false, message: 'Subdomain is already taken' });
        }
        res.json({ available: true });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    register,
    login,
    getMe,
    getUserById,
    getUserByUsername,
    logout,
    googleLogin,
    githubLogin,
    updateProfile,
    verifyOtp,
    resendOtp,
    getAllUsers,
    deleteUser,
    searchUsers,
    toggleFollow,
    checkUsernameAvailability,
    getUserBySubdomain,
    checkSubdomainAvailability
};
