const QRCodeModel = require('../models/QRCode');
const QRCode = require('qrcode');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const generateShortId = () => crypto.randomBytes(4).toString('hex');

const getDashboard = async (req, res) => {
    try {
        const qrcodes = await QRCodeModel.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.render('dashboard', { user: req.user, qrcodes, error: null });
    } catch (error) {
        res.render('dashboard', { user: req.user, qrcodes: [], error: 'Failed to load QR codes' });
    }
};

const createQRCode = async (req, res) => {
    try {
        const { title, type, content, redirectUrl, expiryDate, password, isOneTime } = req.body;
        let finalContent = content;
        let finalRedirectUrl = redirectUrl;

        if (type === 'url') {
            finalContent = redirectUrl;
        }

        let hashedPassword = null;
        if (password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            hashedPassword = await bcrypt.hash(password, salt);
        }

        const shortId = generateShortId();

        await QRCodeModel.create({
            user: req.user._id,
            title: title || 'Untitled QR',
            type,
            content: finalContent,
            redirectUrl: type === 'url' ? finalRedirectUrl : null,
            shortId,
            expiryDate: expiryDate ? new Date(expiryDate) : null,
            password: hashedPassword,
            isOneTime: isOneTime === 'on' || isOneTime === true
        });

        res.redirect('/dashboard');
    } catch (error) {
        console.error(error);
        const qrcodes = await QRCodeModel.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.render('dashboard', { user: req.user, qrcodes, error: 'Failed to create QR code' });
    }
};

const deleteQRCode = async (req, res) => {
    try {
        const { id } = req.params;
        await QRCodeModel.findOneAndDelete({ _id: id, user: req.user._id });
        res.redirect('/dashboard');
    } catch (error) {
        res.redirect('/dashboard');
    }
};

const getQRCodeImage = async (req, res) => {
    try {
        const { id } = req.params;
        const qrCodeDoc = await QRCodeModel.findOne({ _id: id, user: req.user._id });

        if (!qrCodeDoc) {
            return res.status(404).send('QR Code not found');
        }

        const baseURL = `${req.protocol}://${req.get('host')}`;
        const encodedUrl = `${baseURL}/r/${qrCodeDoc.shortId}`;

        const qrImage = await QRCode.toDataURL(encodedUrl);
        res.json({ qrImage, title: qrCodeDoc.title });
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate image' });
    }
};

const handleRedirect = async (req, res) => {
    try {
        const { shortId } = req.params;
        const qrCodeDoc = await QRCodeModel.findOne({ shortId });

        if (!qrCodeDoc) {
            return res.status(404).render('error', { message: 'QR Code not found' });
        }

        if (!qrCodeDoc.isActive) {
            return res.status(400).render('error', { message: 'This QR Code is inactive' });
        }

        // Check expiry
        if (qrCodeDoc.expiryDate && new Date() > new Date(qrCodeDoc.expiryDate)) {
            qrCodeDoc.isActive = false;
            await qrCodeDoc.save();
            return res.status(400).render('error', { message: 'This QR Code has expired' });
        }

        // Check one-time use
        if (qrCodeDoc.isOneTime && qrCodeDoc.scanCount >= 1) {
            return res.status(400).render('error', { message: 'This QR Code is for one-time use only and has already been scanned' });
        }

        // Handle password protection
        if (qrCodeDoc.password) {
            if (!req.body.password) {
                return res.render('qr/password', { shortId, error: null });
            }

            const isMatch = await bcrypt.compare(req.body.password, qrCodeDoc.password);
            if (!isMatch) {
                return res.render('qr/password', { shortId, error: 'Incorrect password' });
            }
        }

        // Increment scan count
        qrCodeDoc.scanCount += 1;
        await qrCodeDoc.save();

        if (qrCodeDoc.type === 'url') {
            return res.redirect(qrCodeDoc.redirectUrl);
        } else {
            return res.render('qr/display', { qrData: qrCodeDoc });
        }
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Server error' });
    }
};

module.exports = {
    getDashboard,
    createQRCode,
    deleteQRCode,
    getQRCodeImage,
    handleRedirect
};
