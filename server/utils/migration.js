const User = require('../models/User');
const { generateUniqueSubdomain } = require('./subdomain');

/**
 * Migration helper to ensure all existing users in the database have a unique subdomain.
 */
const migrateSubdomains = async () => {
    try {
        const users = await User.find({ subdomain: { $exists: false } });
        if (users.length > 0) {
            console.log(`[Migration] Generating unique subdomains for ${users.length} users...`);
            for (const user of users) {
                user.subdomain = await generateUniqueSubdomain(user.username);
                await user.save();
                console.log(`[Migration] Assigned subdomain "${user.subdomain}" to user "${user.username}"`);
            }
            console.log('[Migration] Subdomain migration completed successfully.');
        }
    } catch (error) {
        console.error('[Migration] Subdomain migration failed:', error);
    }
};

module.exports = {
    migrateSubdomains
};
