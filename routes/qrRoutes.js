const express = require('express');
const router = express.Router();
const { getDashboard, createQRCode, deleteQRCode, getQRCodeImage } = require('../controllers/qrController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getDashboard);
router.post('/create', protect, createQRCode);
router.post('/delete/:id', protect, deleteQRCode);
router.get('/image/:id', protect, getQRCodeImage);

module.exports = router;
