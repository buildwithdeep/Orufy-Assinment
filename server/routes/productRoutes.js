// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    togglePublish,
    getProductStats,
} = require('../controllers/productController');

// ================= UPLOAD DIR =================
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`✅ Created uploads directory: ${uploadDir}`);
}

// ================= MULTER STORAGE =================
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function(req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const originalName = file.originalname.replace(/\s+/g, '_');
        cb(null, `${uniqueSuffix}-${originalName}`);
    },
});

// ================= FILE FILTER =================
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(
        path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        cb(null, true);
    } else {
        cb(
            new Error(
                'Only image files are allowed (jpeg, jpg, png, gif, webp)'
            ),
            false
        );
    }
};

// ================= UPLOAD CONFIG =================
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5,
    },
});

// ================= HEALTH =================
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Product API is running',
        timestamp: new Date().toISOString(),
    });
});

// ================= ROUTES =================
router.post('/', upload.array('images', 5), createProduct);
router.get('/', getAllProducts);
router.get('/stats', getProductStats);
router.get('/:id', getProductById);
router.put('/:id', upload.array('images', 5), updateProduct);
router.delete('/:id', deleteProduct);
router.put('/:id/publish', togglePublish);

module.exports = router;