const mongoose = require('mongoose');

const qrCodeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        default: 'Untitled QR'
    },
    type: {
        type: String,
        enum: ['url', 'text', 'email', 'phone', 'wifi', 'vcard'],
        required: true
    },
    content: {
        // The actual data string to encode
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    redirectUrl: {
        // For URL type, where it should redirect
        type: String
    },
    shortId: {
        type: String,
        required: true,
        unique: true
    },
    scanCount: {
        type: Number,
        default: 0
    },
    expiryDate: {
        type: Date,
        default: null
    },
    password: {
        type: String, // Hashed password if protected
        default: null
    },
    isOneTime: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = mongoose.model('QRCode', qrCodeSchema);
