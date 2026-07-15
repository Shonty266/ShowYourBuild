require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('./models/Project');

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');
        
        const projects = await Project.find({});
        console.log('--- CURRENT PROJECTS ---');
        console.log(JSON.stringify(projects, null, 2));
        
        if (projects.length > 0) {
            const result = await Project.deleteMany({});
            console.log('--- DELETION RESULT ---');
            console.log(result);
        } else {
            console.log('No projects found in the database.');
        }
        process.exit(0);
    } catch (err) {
        console.error('Error deleting projects:', err);
        process.exit(1);
    }
};

run();
