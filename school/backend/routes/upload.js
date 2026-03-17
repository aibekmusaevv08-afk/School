const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

// Cloudinary конфигурациясы
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Сақтау орнын конфигурациялау
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'school-docs',          // Cloudinaryдегі папка
    allowed_formats: ['jpg', 'png', 'pdf'],
    public_id: (req, file) => Date.now() + '-' + file.originalname
  }
});

const upload = multer({ storage });

// Файл жүктеу
router.post('/', authMiddleware, upload.single('file'), (req, res) => {
  res.json({ url: req.file.path });  // Жүктелген файлдың сілтемесі
});

module.exports = router;