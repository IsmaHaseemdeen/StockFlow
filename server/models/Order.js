
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({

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

    quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isSafeInteger
    },

    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },

    subtotal: {
        type: Number,
        required: true,
        min: 0
    }

}, {
    _id: false
});

const orderSchema = new mongoose.Schema({

    orderNumber: {
        type: String,
        required: true,
        unique: true
    },

    type: {
        type: String,
        enum: ['PURCHASE', 'SALE'],
        required: true
    },

    supplier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Supplier',
        default: null
    },

    supplierName: {
        type: String,
        default: ''
    },

    customerName: {
        type: String,
        trim: true,
        default: ''
    },

    items: {
        type: [orderItemSchema],
        required: true,
        validate: items => items.length > 0
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    status: {
        type: String,
        enum: ['Pending', 'Completed', 'Cancelled'],
        default: 'Pending'
    },

    notes: {
        type: String,
        trim: true,
        default: ''
    },

    orderDate: {
        type: Date,
        default: Date.now
    },

    completedAt: {
        type: Date,
        default: null
    },

    cancelledAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

orderSchema.index({
    orderDate: -1
});

module.exports = mongoose.model('Order', orderSchema);
