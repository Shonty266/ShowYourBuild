const User = require('../models/User');

/**
 * Generates a clean, unique subdomain based on a username/string.
 * If the subdomain is already taken, appends a random string/number (like Vercel).
 * @param {string} baseName 
 * @returns {Promise<string>} Unique subdomain string
 */
const generateUniqueSubdomain = async (baseName) => {
    let clean = baseName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-') // Replace non-alphanumeric with hyphen
        .replace(/-+/g, '-')        // Replace multiple consecutive hyphens with single hyphen
        .replace(/^-+|-+$/g, '');   // Trim leading/trailing hyphens

    if (clean.length < 3) {
        clean = clean + '-user';
    }

    let subdomain = clean;
    let isUnique = false;

    while (!isUnique) {
        const existing = await User.findOne({ subdomain });
        if (!existing) {
            isUnique = true;
        } else {
            // Generate a random 4-character alphanumeric string like Vercel
            const randomSuffix = Math.random().toString(36).substring(2, 6);
            subdomain = `${clean}-${randomSuffix}`;
        }
    }
    return subdomain;
};

module.exports = {
    generateUniqueSubdomain
};
