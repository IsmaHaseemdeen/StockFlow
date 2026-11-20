
const mongoose = require('mongoose');
const { randomUUID } = require('crypto');

const Order = require('../models/Order');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');
const StockTransaction = require('../models/StockTransaction');

// Create application errors

function createError(message, status = 400) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Handle errors

function handleError(res, error) {

    if (error.status) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            message: 'Duplicate order reference'
        });
    }

    if (
        error.name === 'ValidationError' ||
        error.name === 'CastError'
    ) {
        return res.status(400).json({
            message: error.message
        });
    }

    console.error(error.message);

    return res.status(500).json({
        message: 'Order operation failed'
    });
}

// Round currency values

function roundMoney(value) {
    return Math.round(value * 100) / 100;
}

// GET all orders

exports.getOrders = async (req, res) => {
    try {

        const orders = await Order.find()
            .sort({ orderDate: -1, _id: -1 })
            .lean();

        res.status(200).json(orders);

    } catch (error) {
        handleError(res, error);
    }
};

// GET single order

exports.getOrderById = async (req, res) => {
    try {

        const order = await Order.findById(
            req.params.id
        );

        if (!order) {
            throw createError('Order not found', 404);
        }

        res.status(200).json(order);

    } catch (error) {
        handleError(res, error);
    }
};

// CREATE purchase or sales order

exports.createOrder = async (req, res) => {
    try {

        const {
            type,
            supplierId,
            customerName,
            items,
            notes
        } = req.body || {};

        if (!['PURCHASE', 'SALE'].includes(type)) {
            throw createError('Invalid order type');
        }

        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            items.length > 200
        ) {
            throw createError(
                'An order must contain between 1 and 200 items'
            );
        }

        if (
            notes !== undefined &&
            typeof notes !== 'string'
        ) {
            throw createError('Notes must be text');
        }

        let supplier = null;

        // Validate supplier for purchase orders

        if (type === 'PURCHASE') {

            if (!mongoose.isObjectIdOrHexString(supplierId)) {
                throw createError('Please select a valid supplier');
            }

            supplier = await Supplier.findOne({
                _id: supplierId,
                status: 'Active'
            });

            if (!supplier) {
                throw createError(
                    'Active supplier not found'
                );
            }
        }

        // Validate customer for sales orders

        if (type === 'SALE') {

            if (
                typeof customerName !== 'string' ||
                !customerName.trim()
            ) {
                throw createError(
                    'Customer name is required'
                );
            }
        }

        const orderItems = [];

        const usedProducts = new Set();

        // Validate each product

        for (const item of items) {

            if (
                !item ||
                !mongoose.isObjectIdOrHexString(item.productId)
            ) {
                throw createError(
                    'Invalid product selected'
                );
            }

            if (
                !Number.isSafeInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                throw createError(
                    'Quantity must be a positive whole number'
                );
            }

            const product = await Product.findById(
                item.productId
            );

            if (!product) {
                throw createError(
                    'Product not found',
                    404
                );
            }

            const productId = String(product._id);

            if (usedProducts.has(productId)) {
                throw createError(
                    'A product cannot appear twice in one order'
                );
            }

            usedProducts.add(productId);

            // Purchase products from their assigned supplier

            if (
                type === 'PURCHASE' &&
                product.supplier !== supplier.name
            ) {
                throw createError(
                    `${product.name} is not assigned to this supplier`
                );
            }

            // Check current stock for sales

            if (
                type === 'SALE' &&
                item.quantity > product.quantity
            ) {
                throw createError(
                    `Insufficient stock for ${product.name}`,
                    409
                );
            }

            // Prices are calculated by the backend

            const unitPrice =
                type === 'PURCHASE'
                    ? product.costPrice
                    : product.price;

            const subtotal = roundMoney(
                item.quantity * unitPrice
            );

            if (!Number.isFinite(subtotal)) {
                throw createError('Invalid order amount');
            }

            orderItems.push({
                product: product._id,
                productName: product.name,
                sku: product.sku,
                quantity: item.quantity,
                unitPrice,
                subtotal
            });
        }

        const totalAmount = roundMoney(
            orderItems.reduce(
                (total, item) =>
                    total + item.subtotal,
                0
            )
        );

        if (!Number.isFinite(totalAmount)) {
            throw createError('Invalid order total');
        }

        const prefix =
            type === 'PURCHASE' ? 'PO' : 'SO';

        const order = await Order.create({

            orderNumber: `${prefix}-${randomUUID()}`,

            type,

            supplier: supplier?._id || null,

            supplierName: supplier?.name || '',

            customerName:
                type === 'SALE'
                    ? customerName.trim()
                    : '',

            items: orderItems,

            totalAmount,

            status: 'Pending',

            notes: (notes || '').trim()

        });

        res.status(201).json(order);

    } catch (error) {
        handleError(res, error);
    }
};

// COMPLETE an order

exports.completeOrder = async (req, res) => {
    try {

        let completedOrder;

        await mongoose.connection.transaction(
            async session => {

                const order = await Order.findById(
                    req.params.id
                ).session(session);

                if (!order) {
                    throw createError(
                        'Order not found',
                        404
                    );
                }

                // Prevent duplicate completion

                if (order.status !== 'Pending') {
                    throw createError(
                        'Only pending orders can be completed',
                        409
                    );
                }

                const isPurchase =
                    order.type === 'PURCHASE';

                // Process every order item

                for (const item of order.items) {

                    const product = await Product.findById(
                        item.product
                    ).session(session);

                    if (!product) {
                        throw createError(
                            `${item.productName} no longer exists`,
                            409
                        );
                    }

                    const previousQuantity =
                        product.quantity;

                    if (
                        !isPurchase &&
                        item.quantity > previousQuantity
                    ) {
                        throw createError(
                            `Insufficient stock for ${product.name}. Only ${previousQuantity} units available`,
                            409
                        );
                    }

                    const newQuantity = isPurchase
                        ? previousQuantity + item.quantity
                        : previousQuantity - item.quantity;

                    if (
                        !Number.isSafeInteger(newQuantity) ||
                        newQuantity < 0
                    ) {
                        throw createError(
                            'Invalid resulting stock quantity'
                        );
                    }

                    // Update product inventory

                    product.quantity = newQuantity;

                    await product.save({ session });

                    // Create stock movement history

                    await StockTransaction.create(
                        [{
                            reference: `TXN-${randomUUID()}`,

                            product: product._id,

                            productName: product.name,

                            sku: product.sku,

                            type: isPurchase ? 'IN' : 'OUT',

                            quantity: item.quantity,

                            previousQuantity,

                            newQuantity,

                            reason: isPurchase
                                ? 'Purchase Order'
                                : 'Sales Order',

                            notes:
                                `Generated from ${order.orderNumber}`,

                            unitCost: isPurchase
                                ? item.unitPrice
                                : product.costPrice

                        }],
                        { session }
                    );
                }

                // Mark the order as completed

                order.status = 'Completed';

                order.completedAt = new Date();

                completedOrder = await order.save({
                    session
                });
            }
        );

        res.status(200).json({

            message: 'Order completed successfully',

            order: completedOrder

        });

    } catch (error) {
        handleError(res, error);
    }
};

// CANCEL a pending order

exports.cancelOrder = async (req, res) => {
    try {

        const order = await Order.findOneAndUpdate(
            {
                _id: req.params.id,
                status: 'Pending'
            },
            {
                $set: {
                    status: 'Cancelled',
                    cancelledAt: new Date()
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {

            const exists = await Order.exists({
                _id: req.params.id
            });

            throw createError(
                exists
                    ? 'Only pending orders can be cancelled'
                    : 'Order not found',
                exists ? 409 : 404
            );
        }

        res.status(200).json({
            message: 'Order cancelled successfully',
            order
        });

    } catch (error) {
        handleError(res, error);
    }
};

// GET order summary

exports.getOrderSummary = async (req, res) => {
    try {

        const orders = await Order.find().lean();

        const completedPurchases = orders.filter(
            order =>
                order.type === 'PURCHASE' &&
                order.status === 'Completed'
        );

        const completedSales = orders.filter(
            order =>
                order.type === 'SALE' &&
                order.status === 'Completed'
        );

        res.status(200).json({

            totalOrders: orders.length,

            purchaseOrders: orders.filter(
                order => order.type === 'PURCHASE'
            ).length,

            salesOrders: orders.filter(
                order => order.type === 'SALE'
            ).length,

            pendingOrders: orders.filter(
                order => order.status === 'Pending'
            ).length,

            completedOrders: orders.filter(
                order => order.status === 'Completed'
            ).length,

            cancelledOrders: orders.filter(
                order => order.status === 'Cancelled'
            ).length,

            totalPurchaseValue: roundMoney(
                completedPurchases.reduce(
                    (total, order) =>
                        total + order.totalAmount,
                    0
                )
            ),

            totalSalesValue: roundMoney(
                completedSales.reduce(
                    (total, order) =>
                        total + order.totalAmount,
                    0
                )
            )

        });

    } catch (error) {
        handleError(res, error);
    }
};
