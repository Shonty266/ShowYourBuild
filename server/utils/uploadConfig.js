const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});



// Configure Cloudinary Storage for Multer
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
        try {
            // Determine folder based on field name and user ID
            let folder = 'showyourbuild';

            if (req.user && req.user._id) {
                const userId = req.user._id.toString();

                if (file.fieldname === 'avatar') {
                    folder = `showyourbuild/${userId}/profile`;
                } else if (file.fieldname === 'images') {
                    folder = `showyourbuild/${userId}/projects`;
                }
            }

            return {
                folder: folder,
                allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'],
                transformation: [
                    { width: 1920, height: 1080, crop: 'limit' }, // Limit max dimensions
                    { quality: 'auto' } // Auto quality optimization
                ]
            };
        } catch (error) {
            console.error('Error in Cloudinary storage params:', error);
            throw error;
        }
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
