const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

const renderLogin = (req, res) => {
    res.render('auth/login', { error: null });
};

const renderSignup = (req, res) => {
    res.render('auth/signup', { error: null });
};

const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.render('auth/signup', { error: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        if (user) {
            const token = generateToken(user._id);
            res.cookie('jwt', token, {
                httpOnly: true,
                maxAge: 30 * 24 * 60 * 60 * 1000,
                sameSite: 'strict'
            });
            res.redirect('/dashboard');
        } else {
            res.render('auth/signup', { error: 'Invalid user data' });
        }
    } catch (error) {
        res.render('auth/signup', { error: 'Server error: ' + error.message });
    }
};

const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            const token = generateToken(user._id);
            res.cookie('jwt', token, {
                httpOnly: true,
                maxAge: 30 * 24 * 60 * 60 * 1000,
                sameSite: 'strict'
            });
            res.redirect('/dashboard');
        } else {
            res.render('auth/login', { error: 'Invalid credentials' });
        }
    } catch (error) {
        res.render('auth/login', { error: 'Server error: ' + error.message });
    }
};

const logoutUser = (req, res) => {
    res.cookie('jwt', '', {
        httpOnly: true,
        expires: new Date(0)
    });
    res.redirect('/');
};

module.exports = {
    renderLogin,
    renderSignup,
    registerUser,
    loginUser,
    logoutUser
};
