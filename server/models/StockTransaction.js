
const mongoose = require('mongoose');

const stockTransactionSchema = new mongoose.Schema({

    reference: {
        type: String,
        required: true,
        unique: true
    },

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },

    productName: {
        type: String,
        required: true
    },

    sku: {
        type: String,
        required: true
    },

    type: {
        type: String,
        enum: ['IN', 'OUT'],
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isInteger
    },

    previousQuantity: {
        type: Number,
        required: true,
        min: 0
    },

    newQuantity: {
        type: Number,
        required: true,
        min: 0
    },

    reason: {
        type: String,
        required: true,
        trim: true
    },

    notes: {
        type: String,
        trim: true,
        default: ''
    },

    unitCost: {
        type: Number,
        required: true,
        min: 0
    },

    transactionDate: {
        type: Date,
        default: Date.now
    }

}, {
    timestamps: true
});

stockTransactionSchema.index({
    transactionDate: -1
});

stockTransactionSchema.index({
    product: 1,
    transactionDate: -1
});

module.exports = mongoose.model(
    'StockTransaction',
    stockTransactionSchema
);
