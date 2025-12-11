const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer for local storage with organized folder structure
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        let uploadPath = 'uploads/';

        // Ensure base uploads directory exists
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath);
        }

        // Structure: uploads/{userId}/{type}
        if (req.user && req.user._id) {
            const userId = req.user._id.toString();
            uploadPath = path.join(uploadPath, userId);

            if (!fs.existsSync(uploadPath)) {
                fs.mkdirSync(uploadPath);
            }

            // Determine subfolder based on field name or route
            // 'avatar' -> profile
            // 'images' -> projects
            if (file.fieldname === 'avatar') {
                uploadPath = path.join(uploadPath, 'profile');
            } else if (file.fieldname === 'images') {
                uploadPath = path.join(uploadPath, 'projects');
            }

            if (!fs.existsSync(uploadPath)) {
                fs.mkdirSync(uploadPath);
            }
        }

        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        // Clean filename and add timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Not an image! Please upload only images.'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: fileFilter
});

module.exports = upload;
