const express = require('express');
const router = express.Router();
const { renderLogin, renderSignup, registerUser, loginUser, logoutUser } = require('../controllers/authController');
const { redirectIfAuthenticated } = require('../middleware/authMiddleware');

router.get('/login', redirectIfAuthenticated, renderLogin);
router.post('/login', loginUser);

router.get('/signup', redirectIfAuthenticated, renderSignup);
router.post('/signup', registerUser);

router.get('/logout', logoutUser);

module.exports = router;
