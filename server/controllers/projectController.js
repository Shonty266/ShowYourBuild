const Project = require('../models/Project');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
    try {
        if (req.user.isAdmin) {
            return res.status(403).json({ message: 'Admins cannot create projects' });
        }
        const { title, description, liveLink, githubLink, type } = req.body;

        // Parse tags and skills (they might come as strings if sent via FormData)
        let tags = req.body.tags;
        let skills = req.body.skills;

        if (typeof tags === 'string') {
            try {
                tags = JSON.parse(tags);
            } catch (e) {
                tags = tags.split(',').map(tag => tag.trim());
            }
        }

        if (typeof skills === 'string') {
            try {
                skills = JSON.parse(skills);
            } catch (e) {
                skills = skills.split(',').map(skill => skill.trim());
            }
        }

        // Handle images
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'Please upload at least one image' });
        }

        const images = req.files.map(file => file.path); // Cloudinary URLs

        const project = await Project.create({
            user: req.user._id,
            title,
            description,
            type: type || 'Other',
            tags,
            skills,
            liveLink,
            githubLink,
            images
        });

        res.status(201).json(project);
    } catch (error) {
        console.error('Error creating project:', error);
        res.status(500).json({ message: 'Server error while creating project' });
    }
};

// @desc    Get all projects
// @route   GET /api/projects
// @access  Public
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find()
            .populate('user', 'username avatar email')
            .sort({ createdAt: -1 });
        res.json(projects);
    } catch (error) {
        console.error('Error fetching projects:', error);
        res.status(500).json({ message: 'Server error while fetching projects' });
    }
};

// @desc    Get user projects
// @route   GET /api/projects/user/:userId
// @access  Public
const getUserProjects = async (req, res) => {
    try {
        const projects = await Project.find({ user: req.params.userId })
            .sort({ createdAt: -1 });
        res.json(projects);
    } catch (error) {
        console.error('Error fetching user projects:', error);
        res.status(500).json({ message: 'Server error while fetching user projects' });
    }
};

// @desc    Like/Unlike a project
// @route   PUT /api/projects/:id/like
// @access  Private
const toggleLike = async (req, res) => {
    try {

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Ensure likes is an array
        if (!Array.isArray(project.likes)) {
            project.likes = [];
        }

        // Filter out any invalid entries (null, undefined)
        project.likes = project.likes.filter(id => id);

        if (!req.user || !req.user._id) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const userIdStr = req.user._id.toString();
        const isLiked = project.likes.some(id => id && id.toString() === userIdStr);


        if (isLiked) {
            // Unlike
            project.likes = project.likes.filter(
                (like) => like && like.toString() !== userIdStr
            );
        } else {
            // Like
            // Ensure we don't add duplicates
            if (!isLiked) {
                project.likes.push(req.user._id);

                // Create Notification if not self-liking
                if (project.user.toString() !== req.user._id.toString()) {
                    await Notification.create({
                        recipient: project.user,
                        sender: req.user._id,
                        project: project._id,
                        type: 'like'
                    });
                }
            }
        }

        await project.save();

        res.json(project.likes);
    } catch (error) {
        console.error('Error toggling like:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
    try {
        if (req.user.isAdmin) {
            return res.status(403).json({ message: 'Admins cannot update projects' });
        }
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check user ownership
        if (project.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const { title, description, liveLink, githubLink, type, tags, skills } = req.body;

        project.title = title || project.title;
        project.description = description || project.description;
        project.liveLink = liveLink || project.liveLink;
        project.githubLink = githubLink || project.githubLink;
        project.type = type || project.type;

        if (tags) {
            if (typeof tags === 'string') {
                try {
                    project.tags = JSON.parse(tags);
                } catch (e) {
                    project.tags = tags.split(',').map(tag => tag.trim());
                }
            } else {
                project.tags = tags;
            }
        }

        if (skills) {
            if (typeof skills === 'string') {
                try {
                    project.skills = JSON.parse(skills);
                } catch (e) {
                    project.skills = skills.split(',').map(skill => skill.trim());
                }
            } else {
                project.skills = skills;
            }
        }

        // Handle images
        // If existingImages is passed, use it as base
        let finalImages = [];
        if (req.body.existingImages) {
            try {
                finalImages = JSON.parse(req.body.existingImages);
            } catch (e) {
                console.error('Error parsing existingImages', e);
            }
        } else if (!req.files || req.files.length === 0) {
            // If no new files and no existingImages field provided, assumption is we keep what we had
            // BUT if existingImages IS provided (even empty), it means user wants that specific set
            // So if existingImages is NOT provided, we default to keeping current images
            finalImages = project.images;
        }

        // Add new files
        if (req.files && req.files.length > 0) {
            const newImages = req.files.map(file => file.path); // Cloudinary URLs
            finalImages = [...finalImages, ...newImages];
        }

        project.images = finalImages;

        const updatedProject = await project.save();
        res.json(updatedProject);
    } catch (error) {
        console.error('Error updating project:', error);
        res.status(500).json({ message: 'Server error while updating project' });
    }
};

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Public
// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Public
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('user', 'username avatar bio socialLinks')
            .populate('comments.user', 'username avatar');
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        res.json(project);
    } catch (error) {
        console.error('Error fetching project by ID:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Increment project views
// @route   POST /api/projects/:id/view
// @access  Public
const incrementView = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        project.views = (project.views || 0) + 1;
        await project.save();

        res.status(200).json({ views: project.views });
    } catch (error) {
        console.error('Error incrementing view:', error);
        // Don't leak error details for this aux endpoint
        res.status(500).end();
    }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check user ownership
        if (project.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await project.deleteOne();
        res.json({ message: 'Project removed' });
    } catch (error) {
        console.error('Error deleting project:', error);
        res.status(500).json({ message: 'Server error while deleting project' });
    }
};

// @desc    Add a comment to a project
// @route   POST /api/projects/:id/comment
// @access  Private
const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const comment = {
            user: req.user._id,
            text,
        };

        project.comments.push(comment);
        await project.save();

        // Create Notification if not self-commenting
        if (project.user.toString() !== req.user._id.toString()) {
            await Notification.create({
                recipient: project.user,
                sender: req.user._id,
                project: project._id,
                type: 'comment'
            });
        }

        // Populate the user details for the new comment
        // We need to re-fetch or use populate on the project
        const updatedProject = await Project.findById(req.params.id)
            .populate('user', 'username avatar')
            .populate('comments.user', 'username avatar');

        res.json(updatedProject.comments);
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    createProject,
    getProjects,
    getUserProjects,
    toggleLike,
    updateProject,
    getProjectById,
    deleteProject,
    addComment,
    incrementView
};
