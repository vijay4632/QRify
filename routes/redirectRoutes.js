const express = require('express');
const router = express.Router();
const { handleRedirect } = require('../controllers/qrController');

router.get('/:shortId', handleRedirect);
router.post('/:shortId', handleRedirect); // For password submission

module.exports = router;
