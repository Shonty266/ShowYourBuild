const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    subdomain: {
        type: String,
        unique: true,
        sparse: true,
        trim: true,
        lowercase: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    otp: {
        type: String
    },
    otpExpires: {
        type: Date
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    password: {
        type: String,
    },
    avatar: {
        type: String,
        default: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
    },
    bio: {
        type: String,
        maxLength: 160,
        default: ""
    },
    socialLinks: {
        twitter: { type: String, default: "" },
        linkedin: { type: String, default: "" },
        github: { type: String, default: "" },
        website: { type: String, default: "" },
        instagram: { type: String, default: "" },
        behance: { type: String, default: "" },
        dribbble: { type: String, default: "" },
        youtube: { type: String, default: "" },
        devto: { type: String, default: "" }
    },
    provider: {
        type: String,
        default: 'local',
    },
    profession: {
        type: String,
        default: ""
    },
    experience: {
        type: String,
        default: ""
    },
    goal: {
        type: String,
        default: ""
    },
    seenProjects: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project'
    }],
    bookmarks: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project'
    }],
    following: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    googleId: String,
    githubId: String,
    linkedinId: String,
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
