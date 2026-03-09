const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    if (req.cookies.jwt) {
        token = req.cookies.jwt;
    }

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
            next();
        } catch (error) {
            console.error(error);
            res.redirect('/auth/login');
        }
    } else {
        res.redirect('/auth/login');
    }
};

const redirectIfAuthenticated = async (req, res, next) => {
    if (req.cookies.jwt) {
        try {
            jwt.verify(req.cookies.jwt, process.env.JWT_SECRET);
            return res.redirect('/dashboard');
        } catch (error) {
            return next();
        }
    }
    next();
};

module.exports = { protect, redirectIfAuthenticated };
