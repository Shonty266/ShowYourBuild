const Project = require('../models/Project');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { generateSummaryFromText, generateEmbedding } = require('./aiController');
const { cosineSimilarity } = require('../utils/vectorUtils');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
    try {
        if (req.user.isAdmin) {
            return res.status(403).json({ message: 'Admins cannot create projects' });
        }
        const { title, description, liveLink, githubLink, type, stage, teammates } = req.body;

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

        let parsedTeammates = [];
        if (teammates) {
            try {
                parsedTeammates = typeof teammates === 'string' ? JSON.parse(teammates) : teammates;
            } catch (e) {
                console.error('Error parsing teammates:', e);
            }
        }

        // Handle images
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'Please upload at least one image' });
        }

        const images = req.files.map(file => file.path);

        let projectSummary = req.body.summary || null;
        if (!projectSummary && description && description.trim().length >= 100) {
            try {
                projectSummary = await generateSummaryFromText(description.trim());
            } catch (sumErr) {
                console.warn('Auto-generating summary on publish failed:', sumErr.message);
            }
        }

        // Generate semantic vector embedding for recommendations
        const skillsList = Array.isArray(skills) ? skills : [];
        const tagsList = Array.isArray(tags) ? tags : [];
        const embedText = `${title || ''}. ${description || ''}. Tech Stack: ${skillsList.join(', ')}. Tags: ${tagsList.join(', ')}`;
        let projectEmbedding = [];
        try {
            projectEmbedding = await generateEmbedding(embedText);
        } catch (embedErr) {
            console.warn('Embedding generation on publish failed:', embedErr.message);
        }

        const project = await Project.create({
            user: req.user._id,
            title,
            description,
            summary: projectSummary,
            embedding: projectEmbedding,
            type: type || 'Other',
            stage: stage || 'MVP',
            tags,
            skills,
            liveLink,
            githubLink,
            images,
            teammates: parsedTeammates.map(t => ({
                user: t.user,
                role: t.role,
                status: 'pending'
            }))
        });

        // Create notifications for teammates
        if (project.teammates && project.teammates.length > 0) {
            const notifications = project.teammates.map(t => ({
                recipient: t.user,
                sender: req.user._id,
                project: project._id,
                type: 'collaboration'
            }));
            await Notification.insertMany(notifications);
        }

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
            .populate('teammates.user', 'username avatar profession')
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
        const projects = await Project.find({
            $or: [
                { user: req.params.userId },
                { teammates: { $elemMatch: { user: req.params.userId, status: 'accepted' } } }
            ]
        })
            .populate('user', 'username avatar')
            .populate('teammates.user', 'username avatar profession bio')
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

        // Check user ownership OR accepted collaborator
        const isOwner = project.user.toString() === req.user._id.toString();
        const isCollaborator = project.teammates?.some(
            t => t.user.toString() === req.user._id.toString() && t.status === 'accepted'
        );
        if (!isOwner && !isCollaborator) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const { title, description, liveLink, githubLink, type, stage, tags, skills, teammates } = req.body;

        project.title = title || project.title;
        project.description = description || project.description;
        if (req.body.summary !== undefined) {
            project.summary = req.body.summary;
        }
        project.liveLink = liveLink || project.liveLink;
        project.githubLink = githubLink || project.githubLink;
        project.type = type || project.type;
        if (stage) {
            project.stage = stage;
        }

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

        if (teammates) {
            try {
                const newTeammatesList = typeof teammates === 'string' ? JSON.parse(teammates) : teammates;

                // Identify truly new teammates (those not already in the project.teammates)
                const existingTeammateIds = project.teammates.map(t => t.user.toString());
                const trulyNewTeammates = newTeammatesList.filter(t => !existingTeammateIds.includes((t.user._id || t.user).toString()));

                // Process them: set status to pending for new ones, keep status for existing ones
                const updatedTeammates = newTeammatesList.map(t => {
                    const userId = (t.user._id || t.user).toString();
                    const existing = project.teammates.find(et => et.user.toString() === userId);
                    return {
                        user: userId,
                        role: t.role || 'Collaborator',
                        status: existing ? existing.status : 'pending'
                    };
                });

                project.teammates = updatedTeammates;

                // Send notifications only to truly new teammates
                if (trulyNewTeammates.length > 0) {
                    const notifications = trulyNewTeammates.map(t => ({
                        recipient: t.user._id || t.user,
                        sender: req.user._id,
                        project: project._id,
                        type: 'collaboration'
                    }));
                    await Notification.insertMany(notifications);
                }
            } catch (e) {
                console.error('Error parsing teammates in update:', e);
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

        // Re-embed if text fields were updated
        if (title || description || tags || skills) {
            try {
                const skillsList = Array.isArray(project.skills) ? project.skills : [];
                const tagsList = Array.isArray(project.tags) ? project.tags : [];
                const embedText = `${project.title}. ${project.description}. Tech Stack: ${skillsList.join(', ')}. Tags: ${tagsList.join(', ')}`;
                project.embedding = await generateEmbedding(embedText);
            } catch (embErr) {
                console.warn('Re-embedding on project update failed:', embErr.message);
            }
        }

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
            .populate('teammates.user', 'username avatar bio profession socialLinks')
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
// @desc    Increment project views and track user history
// @route   POST /api/projects/:id/view
// @access  Public (but tracks user if auth)
const incrementView = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        project.views = (project.views || 0) + 1;
        await project.save();

        // Track user history if authenticated
        if (req.user) {
            await User.findByIdAndUpdate(req.user._id, {
                $addToSet: { seenProjects: project._id }
            });
        }

        res.status(200).json({ views: project.views });
    } catch (error) {
        console.error('Error incrementing view:', error);
        res.status(500).end();
    }
};

// @desc    Get personalized project feed
// @route   GET /api/projects/feed
// @access  Private
const getPersonalizedFeed = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('seenProjects');

        // 1. Collect Signals
        const likedProjects = await Project.find({ likes: user._id });

        // Gather Tags and Skills from Liked Projects (High Weight) - Normalize to lowercase
        const likedTags = likedProjects.flatMap(p => p.tags || []).map(t => t.toLowerCase());
        const likedSkills = likedProjects.flatMap(p => p.skills || []).map(s => s.toLowerCase());

        // Collaborative Filtering: Get users who liked what we liked
        const similarUserIds = [...new Set(likedProjects.flatMap(p => p.likes))].filter(id => id.toString() !== user._id.toString());

        // Gather Tags and Skills from Seen Projects (Medium Weight)
        const seenProjects = user.seenProjects || [];
        const seenTags = seenProjects.flatMap(p => p.tags || []).map(t => t.toLowerCase());
        const seenSkills = seenProjects.flatMap(p => p.skills || []).map(s => s.toLowerCase());

        // Profile Signals
        const profession = user.profession ? user.profession.toLowerCase().split(' ') : [];
        const goal = user.goal ? user.goal.toLowerCase().split(' ') : [];

        // 2. Aggregation Pipeline
        const recommendations = await Project.aggregate([
            {
                $match: {
                    user: { $ne: user._id } // Exclude own projects
                }
            },
            {
                $addFields: {
                    // Normalize project tags/skills to lowercase for comparison
                    projectTagsLower: {
                        $map: {
                            input: { $ifNull: ["$tags", []] },
                            as: "t",
                            in: { $toLower: "$$t" }
                        }
                    },
                    projectSkillsLower: {
                        $map: {
                            input: { $ifNull: ["$skills", []] },
                            as: "s",
                            in: { $toLower: "$$s" }
                        }
                    },
                    projectTypeLower: { $toLower: { $ifNull: ["$type", "other"] } },
                    // Calculate Age in Days
                    ageInDays: {
                        $divide: [{ $subtract: [new Date(), "$createdAt"] }, 1000 * 60 * 60 * 24]
                    }
                }
            },
            {
                $addFields: {
                    // Overlap with Liked
                    likedTagsMatch: { $size: { $setIntersection: ["$projectTagsLower", likedTags] } },
                    likedSkillsMatch: { $size: { $setIntersection: ["$projectSkillsLower", likedSkills] } },

                    // Overlap with Seen
                    seenTagsMatch: { $size: { $setIntersection: ["$projectTagsLower", seenTags] } },
                    seenSkillsMatch: { $size: { $setIntersection: ["$projectSkillsLower", seenSkills] } },

                    // Profile Match (Tags matching profession or goal keywords)
                    professionMatch: {
                        $size: {
                            $setIntersection: ["$projectTagsLower", [...profession, ...goal]]
                        }
                    },
                    // Boost if project type matches profession words (e.g. "finance" in profession matches "Finance" type)
                    typeMatch: {
                        $cond: [
                            { $in: ["$projectTypeLower", [...profession, ...goal]] },
                            1,
                            0
                        ]
                    },
                    // Collaborative Match: How many "similar users" liked this project?
                    collaborativeMatch: {
                        $size: {
                            $setIntersection: ["$likes", similarUserIds]
                        }
                    },
                    // Recency Score (Decay): 20 points for new, decays over time. (1/(x+1)) curve
                    recencyScore: {
                        $divide: [20, { $add: ["$ageInDays", 1] }]
                    }
                }
            },
            {
                $addFields: {
                    score: {
                        $add: [
                            { $multiply: ["$likedTagsMatch", 3] },
                            { $multiply: ["$likedSkillsMatch", 3] },
                            { $multiply: ["$seenTagsMatch", 1] },
                            { $multiply: ["$seenSkillsMatch", 1] },
                            { $multiply: ["$professionMatch", 5] },
                            { $multiply: ["$typeMatch", 10] }, // Strong boost if category matches user goal
                            { $multiply: ["$collaborativeMatch", 4] }, // Boost from similar users
                            "$recencyScore", // Add freshness score
                            // Bonus for popularity
                            { $divide: ["$views", 100] }
                        ]
                    }
                }
            },
            { $sort: { score: -1, createdAt: -1 } },
            { $limit: 20 }
        ]);

        const populatedFeed = await Project.populate(recommendations, [
            { path: 'user', select: 'username avatar' },
            { path: 'teammates.user', select: 'username avatar profession' }
        ]);
        res.json(populatedFeed);

    } catch (error) {
        console.error('Error fetching personalized feed:', error);
        res.status(500).json({ message: 'Server error' });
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

        // Check user ownership or admin status
        if (project.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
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
        const { text, parentId } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        let isReply = false;
        let recipientId = null;

        if (parentId) {
            const parentComment = project.comments.id(parentId);
            if (!parentComment) return res.status(404).json({ message: 'Comment not found' });

            parentComment.replies.push({ user: req.user._id, text });
            isReply = true;
            recipientId = parentComment.user;
        } else {
            project.comments.push({ user: req.user._id, text });
            recipientId = project.user;
        }

        await project.save();

        // Create Notification if not self-commenting
        if (recipientId && recipientId.toString() !== req.user._id.toString()) {
            await Notification.create({
                recipient: recipientId,
                sender: req.user._id,
                project: project._id,
                type: isReply ? 'reply' : 'comment'
            });
        }

        // We need to re-fetch or use populate on the project
        const updatedProject = await Project.findById(req.params.id)
            .populate('user', 'username avatar')
            .populate('comments.user', 'username avatar')
            .populate('comments.replies.user', 'username avatar');

        res.json(updatedProject.comments);
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get recommended projects using Hybrid Semantic Vector + Metadata Retrieval
// @route   GET /api/projects/:id/recommendations
// @access  Public
const getRecommendations = async (req, res) => {
    try {
        const { id } = req.params;
        const currentProject = await Project.findById(id).select('+embedding');

        if (!currentProject) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // 1. Ensure current project has an embedding (generate and cache if created before vector search)
        let currentEmbedding = currentProject.embedding || [];
        if (!currentEmbedding || currentEmbedding.length === 0) {
            try {
                const skillsText = (currentProject.skills || []).join(', ');
                const tagsText = (currentProject.tags || []).join(', ');
                const textToEmbed = `${currentProject.title}. ${currentProject.description}. Tech Stack: ${skillsText}. Tags: ${tagsText}`;
                currentEmbedding = await generateEmbedding(textToEmbed);
                currentProject.embedding = currentEmbedding;
                await currentProject.save();
            } catch (embErr) {
                console.warn('Could not generate embedding for current project:', embErr.message);
            }
        }

        // 2. Fetch candidates (exclude current project)
        const candidates = await Project.find({ _id: { $ne: currentProject._id } })
            .select('+embedding')
            .populate('user', 'username avatar profession')
            .lean();

        if (!candidates || candidates.length === 0) {
            return res.json([]);
        }

        const currentTags = new Set(currentProject.tags || []);
        const currentSkills = new Set(currentProject.skills || []);

        // 3. Compute Hybrid Score for each candidate
        const scoredProjects = candidates.map(candidate => {
            // A. Dense Semantic Cosine Similarity (0 to 1)
            let semanticScore = 0;
            if (currentEmbedding && currentEmbedding.length > 0 && candidate.embedding && candidate.embedding.length > 0) {
                semanticScore = Math.max(0, cosineSimilarity(currentEmbedding, candidate.embedding));
            }

            // B. Sparse Metadata Score (tags, skills, sector)
            let commonTags = 0;
            if (candidate.tags) {
                candidate.tags.forEach(t => { if (currentTags.has(t)) commonTags++; });
            }

            let commonSkills = 0;
            if (candidate.skills) {
                candidate.skills.forEach(s => { if (currentSkills.has(s)) commonSkills++; });
            }

            const isSameType = candidate.type === currentProject.type ? 1 : 0;

            // Normalized metadata score (0 to 1)
            const metadataScore = Math.min(1, (commonSkills * 0.25) + (commonTags * 0.2) + (isSameType * 0.35));

            // C. Hybrid Retrieval Combination (dense vector 65% + sparse metadata 35%)
            let hybridScore;
            if (candidate.embedding && candidate.embedding.length > 0 && currentEmbedding.length > 0) {
                hybridScore = (semanticScore * 0.65) + (metadataScore * 0.35);
            } else {
                hybridScore = metadataScore;
            }

            // Remove embedding from response payload to save bandwidth
            delete candidate.embedding;

            return {
                ...candidate,
                hybridScore,
                semanticScore: Number(semanticScore.toFixed(3)),
                metadataScore: Number(metadataScore.toFixed(3))
            };
        });

        // 4. Sort by hybrid score descending, take top 4
        scoredProjects.sort((a, b) => b.hybridScore - a.hybridScore);
        const recommendations = scoredProjects.slice(0, 4);

        res.json(recommendations);

    } catch (error) {
        console.error('Error fetching recommendations:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Respond to collaboration request
// @route   PUT /api/projects/:id/teammates/respond
// @access  Private
const respondToCollaboration = async (req, res) => {
    try {
        const { status } = req.body;
        if (!['accepted', 'declined'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const teammate = project.teammates.find(
            t => t.user.toString() === req.user._id.toString()
        );

        if (!teammate) {
            return res.status(403).json({ message: 'You are not a collaborator on this project' });
        }

        teammate.status = status;
        await project.save();

        res.json({ message: `Collaboration ${status}`, project });
    } catch (error) {
        console.error('Error responding to collaboration:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const toggleBookmark = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const projectId = req.params.id;

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isBookmarked = user.bookmarks.includes(projectId);

        if (isBookmarked) {
            user.bookmarks.pull(projectId);
        } else {
            user.bookmarks.push(projectId);
        }

        await user.save();

        res.json({ message: isBookmarked ? 'Project removed from bookmarks' : 'Project bookmarked successfully', bookmarks: user.bookmarks });
    } catch (error) {
        console.error('Error toggling bookmark:', error);
        res.status(500).json({ message: 'Server error while toggling bookmark' });
    }
};

// @desc    Regenerate/generate project summary with AI
// @route   PUT /api/projects/:id/summary
// @access  Private
const regenerateSummary = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
            return res.status(403).json({ message: 'Not authorized to regenerate summary' });
        }

        let summary = req.body.summary;
        if (!summary) {
            const textToSummarize = project.description;
            if (!textToSummarize) {
                return res.status(400).json({ message: 'Project description is empty' });
            }
            summary = await generateSummaryFromText(textToSummarize);
        }

        project.summary = summary;
        await project.save();

        res.json({ message: 'Summary updated successfully', summary: project.summary });
    } catch (error) {
        console.error('Error in regenerateSummary:', error);
        res.status(500).json({ message: 'Failed to generate summary' });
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
    incrementView,
    getRecommendations,
    getPersonalizedFeed,
    respondToCollaboration,
    toggleBookmark,
    regenerateSummary
};
