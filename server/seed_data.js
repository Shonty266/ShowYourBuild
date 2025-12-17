const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load env vars
dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

// Load Models
const User = require('./models/User');
const Project = require('./models/Project');

const setupData = async () => {
    try {
        console.log('Starting data import...');

        // 1. Create Dummy Users
        const dummyUsers = [
            {
                username: 'alex_dev',
                email: 'alex@example.com',
                password: 'password123',
                profession: 'Full Stack Developer',
                goal: 'Build scalable SaaS products',
                avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150'
            },
            {
                username: 'sarah_design',
                email: 'sarah@example.com',
                password: 'password123',
                profession: 'UI/UX Designer',
                goal: 'Create beautiful user interfaces',
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150'
            },
            {
                username: 'mike_t',
                email: 'mike@example.com',
                password: 'password123',
                profession: 'Data Scientist',
                goal: 'Master machine learning',
                avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150'
            },
            {
                username: 'emma_w',
                email: 'emma@example.com',
                password: 'password123',
                profession: 'Mobile Developer',
                goal: 'Release top app on App Store',
                avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150'
            },
            {
                username: 'david_k',
                email: 'david@example.com',
                password: 'password123',
                profession: 'DevOps Engineer',
                goal: 'Automate everything',
                avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150'
            }
        ];

        const userIds = [];

        for (const userData of dummyUsers) {
            let user = await User.findOne({ email: userData.email });
            if (!user) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(userData.password, salt);
                user = await User.create({
                    ...userData,
                    password: hashedPassword,
                    isVerified: true
                });
                console.log(`Created user: ${user.username}`);
            } else {
                console.log(`User already exists: ${user.username}`);
            }
            userIds.push(user._id);
        }

        // 2. Import Projects from CSV
        const results = [];
        fs.createReadStream(path.join(__dirname, 'dummy_projects.csv'))
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', async () => {
                console.log(`Parsed ${results.length} projects from CSV.`);

                for (const row of results) {
                    // Assign a random user from our dummy users
                    const randomUser = userIds[Math.floor(Math.random() * userIds.length)];

                    // Check if project already exists to avoid duplicates (Case Sensitive Check)
                    const existingProject = await Project.findOne({
                        title: { $regex: new RegExp(`^${row.Title}$`, 'i') }
                    });
                    if (!existingProject) {
                        try {
                            const tags = row.Tags ? row.Tags.split(',').map(s => s.trim()) : [];
                            const skills = row.Skills ? row.Skills.split(',').map(s => s.trim()) : [];
                            const images = row.Images ? [row.Images] : []; // Assuming single image for now in CSV

                            await Project.create({
                                user: randomUser,
                                title: row.Title,
                                description: row.Description,
                                type: row.Type,
                                tags: tags,
                                skills: skills,
                                images: images,
                                liveLink: row.LiveLink,
                                githubLink: row.GithubLink,
                                createdAt: new Date(Date.now() - Math.floor(Math.random() * 1000000000)) // Random past date
                            });
                            process.stdout.write('.');
                        } catch (err) {
                            console.error(`\nError creating ${row.Title}:`, err.message);
                        }
                    } else {
                        process.stdout.write('s'); // s for skipped
                    }
                }
                console.log('\n\nPopulate Complete!');
                process.exit();
            });

    } catch (error) {
        console.error('Error in setupData:', error);
        process.exit(1);
    }
};

setupData();
