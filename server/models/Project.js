const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['Finance', 'Productivity', 'Education', 'Health', 'Entertainment', 'Social', 'E-commerce', 'Developer Tools', 'Design', 'Marketing', 'Content Creation', 'Architecture', 'Interior Design', 'Hardware', 'Software', 'Writing', 'Art', 'Photography', 'Videography', 'Fashion', 'Music', 'Culinary', 'Lifestyle', 'Engineering', 'Other'],
        default: 'Other'
    },
    stage: {
        type: String,
        enum: ['Prototype', 'MVP', 'Beta', 'Production'],
        default: 'MVP'
    },
    tags: [{
        type: String,
        trim: true
    }],
    skills: [{
        type: String,
        trim: true
    }],
    liveLink: {
        type: String,
        trim: true
    },
    githubLink: {
        type: String,
        trim: true
    },
    images: [{
        type: String, // URLs or paths to images
        required: true
    }],
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: []
    }],
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        text: {
            type: String,
            required: true
        },
        replies: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            },
            text: {
                type: String,
                required: true
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }],
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    views: {
        type: Number,
        default: 0
    },
    summary: {
        type: String,
        trim: true,
        default: null 
    },
    embedding: {
        type: [Number],
        default: [],
        select: false // Only fetched when computing recommendations
    },
    teammates: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        role: String,
        status: {
            type: String,
            enum: ['pending', 'accepted', 'declined'],
            default: 'pending'
        }
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('Project', projectSchema);
