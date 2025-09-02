const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const db = require('../database');
const verifyToken = require('../middleware/authMiddleware');

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const upload = multer({ dest: 'uploads/' });

router.post('/upload', verifyToken, upload.single('image'), async (req, res) => {
  if (req.user.role !== 'Technician') return res.status(403).json({ error: 'Forbidden' });

  const { patientName, patientId, scanType, region } = req.body;
  const file = req.file;

  try {
    const result = await cloudinary.uploader.upload(file.path);
    const imageUrl = result.secure_url;

    db.run(`INSERT INTO scans (patientName, patientId, scanType, region, imageUrl, uploadDate) VALUES (?, ?, ?, ?, ?, ?)`,
      [patientName, patientId, scanType, region, imageUrl, new Date().toISOString()],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Scan uploaded successfully', scanId: this.lastID });
      });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', verifyToken, (req, res) => {
  if (req.user.role !== 'Dentist') return res.status(403).json({ error: 'Forbidden' });
  db.all(`SELECT * FROM scans`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

module.exports = router;
