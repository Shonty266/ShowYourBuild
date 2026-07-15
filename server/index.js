require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const passport = require('passport');
const connectDB = require('./config/db');
require('./config/passport'); // Passport config

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB().then(() => {
    const { migrateSubdomains } = require('./utils/migration');
    migrateSubdomains();
});

// Middleware
// CORS Configuration
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',

    // Production Frontends
    'https://showyourbuild.aryanh.online',
    'https://show-your-build.vercel.app',

    // Backend
    'https://show-your-build-server.vercel.app'
];

const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        // Check if origin matches allowed base domains or their subdomains
        const isAllowed = allowedOrigins.some(allowedOrigin => {
            if (origin === allowedOrigin) return true;
            try {
                const originUrl = new URL(origin);
                const allowedUrl = new URL(allowedOrigin);
                // Match subdomains (e.g. subdomain.localhost or subdomain.showyourbuild.aryanh.online)
                if (originUrl.hostname.endsWith('.' + allowedUrl.hostname) &&
                    originUrl.port === allowedUrl.port &&
                    originUrl.protocol === allowedUrl.protocol) {
                    return true;
                }
            } catch (e) {
                return false;
            }
            return false;
        });

        if (isAllowed) {
            return callback(null, true);
        }

        const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
        return callback(new Error(msg), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Set-Cookie'],
    optionsSuccessStatus: 200
};

// Explicitly handle ALL preflight OPTIONS requests BEFORE any other middleware.
// This is required on Vercel serverless — without it, OPTIONS requests may not
// receive the Access-Control-Allow-Origin header and CORS will fail.
app.options(/.*/, cors(corsOptions));
app.use(cors(corsOptions));

app.use(express.json());

// Request Logger
app.use((req, res, next) => {
    next();
});
const session = require('express-session');



app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Session Middleware (Must be before passport.session)
app.use(session({
    secret: process.env.SESSION_SECRET || 'keyboard cat',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));

// Serve static files from uploads directory
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../client/dist')));

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get(/.*/, (req, res) => {
    // If it's an API route that didn't match, don't serve HTML
    if (req.path.startsWith('/api') || req.path.startsWith('/auth')) {
        return res.status(404).json({ message: `Cannot ${req.method} ${req.url}` });
    }
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

// Basic Route
app.get('/', (req, res) => {
    res.send('API is running...');
});



// 404 Handler
app.use((req, res) => {
    res.status(404).send(`Cannot ${req.method} ${req.url}`);
});

// Keep-alive Cron Job
const cron = require('node-cron');
const axios = require('axios');

// Ping the server every 14 minutes to keep Render awake (it sleeps after 15 mins of inactivity)
// Only runs between 10:00 AM and 10:00 PM IST to save Render usage
cron.schedule('*/14 * * * *', async () => {
    try {
        const now = new Date();
        // IST is UTC + 5:30
        const istOffset = 5.5 * 60 * 60 * 1000;
        const istTime = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + istOffset);
        const hours = istTime.getHours();

        if (hours >= 10 && hours < 22) {
            const url = 'https://show-your-build-server.vercel.app';
            await axios.get(url);
        }
    } catch (error) {
        console.error('Self-ping failed:', error.message);
    }
});

app.listen(PORT, "0.0.0.0", () => {
});

module.exports = app;

