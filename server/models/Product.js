
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    sku: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ''
    },

    supplier: {
        type: String,
        default: ''
    },

    costPrice: {
        type: Number,
        required: true,
        min: 0
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    quantity: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isInteger
    },

    minimum: {
        type: Number,
        default: 10,
        min: 0,
        validate: Number.isInteger
    },

    unit: {
        type: String,
        default: 'pcs'
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
