const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const LinkedInStrategy = require('passport-linkedin-oauth2').Strategy;
const User = require('../models/User');

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

// Google Strategy
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && GOOGLE_CLIENT_ID !== 'your_google_client_id') {
    passport.use(new GoogleStrategy({
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: "/auth/google/callback"
    },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ googleId: profile.id });
                if (!user) {
                    user = await User.findOne({ email: profile.emails[0].value });
                    if (user) {
                        user.googleId = profile.id;
                        await user.save();
                    } else {
                        user = await User.create({
                            username: profile.displayName,
                            email: profile.emails[0].value,
                            googleId: profile.id,
                            avatar: profile.photos[0].value,
                            provider: 'google'
                        });
                    }
                }
                return done(null, user);
            } catch (err) {
                return done(err, null);
            }
        }));
}

// GitHub Strategy
if (GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET && GITHUB_CLIENT_ID !== 'your_github_client_id') {
    passport.use(new GitHubStrategy({
        clientID: GITHUB_CLIENT_ID,
        clientSecret: GITHUB_CLIENT_SECRET,
        callbackURL: "/auth/github/callback",
        scope: ['user:email']
    },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ githubId: profile.id });
                if (!user) {
                    const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
                    if (email) {
                        user = await User.findOne({ email });
                        if (user) {
                            user.githubId = profile.id;
                            await user.save();
                            return done(null, user);
                        }
                    }
                    user = await User.create({
                        username: profile.displayName || profile.username,
                        email: email || `${profile.username}@github.com`, // Fallback
                        githubId: profile.id,
                        avatar: profile.photos[0].value,
                        provider: 'github'
                    });
                }
                return done(null, user);
            } catch (err) {
                return done(err, null);
            }
        }));
}

// LinkedIn Strategy
if (LINKEDIN_CLIENT_ID && LINKEDIN_CLIENT_SECRET && LINKEDIN_CLIENT_ID !== 'your_linkedin_client_id') {
    passport.use(new LinkedInStrategy({
        clientID: LINKEDIN_CLIENT_ID,
        clientSecret: LINKEDIN_CLIENT_SECRET,
        callbackURL: "/auth/linkedin/callback",
        scope: ['r_emailaddress', 'r_liteprofile'],
    },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ linkedinId: profile.id });
                if (!user) {
                    user = await User.findOne({ email: profile.emails[0].value });
                    if (user) {
                        user.linkedinId = profile.id;
                        await user.save();
                    } else {
                        user = await User.create({
                            username: profile.displayName,
                            email: profile.emails[0].value,
                            linkedinId: profile.id,
                            avatar: profile.photos[0].value,
                            provider: 'linkedin'
                        });
                    }
                }
                return done(null, user);
            } catch (err) {
                return done(err, null);
            }
        }));
}

module.exports = passport;
