const express = require('express');
const router = express.Router();
const { redirectIfAuthenticated } = require('../middleware/authMiddleware');

router.get('/', redirectIfAuthenticated, (req, res) => {
    res.render('home');
});

module.exports = router;
