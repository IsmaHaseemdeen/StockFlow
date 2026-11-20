
const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        maxlength: 120
    },

    contactPerson: {
        type: String,
        trim: true,
        default: ''
    },

    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: ''
    },

    phone: {
        type: String,
        trim: true,
        default: ''
    },

    address: {
        type: String,
        trim: true,
        default: ''
    },

    city: {
        type: String,
        trim: true,
        default: ''
    },

    description: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Supplier', supplierSchema);
