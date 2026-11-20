
const mongoose = require('mongoose');
const { randomUUID } = require('crypto');

const Product = require('../models/Product');
const StockTransaction = require('../models/StockTransaction');

// GET all stock transactions

exports.getTransactions = async (req, res) => {
    try {

        const transactions = await StockTransaction
            .find()
            .sort({
                transactionDate: -1,
                _id: -1
            })
            .lean();

        res.status(200).json(transactions);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: 'Unable to retrieve transactions'
        });
    }
};

// CREATE a stock transaction

exports.createTransaction = async (req, res) => {
    try {

        const {
            productId,
            type,
            quantity,
            reason,
            notes
        } = req.body || {};

        // Validate product ID

        if (!mongoose.isObjectIdOrHexString(productId)) {
            return res.status(400).json({
                message: 'Please select a valid product'
            });
        }

        // Validate movement type

        if (!['IN', 'OUT'].includes(type)) {
            return res.status(400).json({
                message: 'Invalid stock movement type'
            });
        }

        // Validate quantity

        if (
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                message: 'Quantity must be a positive whole number'
            });
        }

        // Validate reason

        if (
            typeof reason !== 'string' ||
            !reason.trim()
        ) {
            return res.status(400).json({
                message: 'Transaction reason is required'
            });
        }

        if (
            notes !== undefined &&
            typeof notes !== 'string'
        ) {
            return res.status(400).json({
                message: 'Notes must be text'
            });
        }

        const reference = `TXN-${randomUUID()}`;

        let result;

        // Start MongoDB transaction

        await mongoose.connection.transaction(
            async session => {

                const product = await Product
                    .findById(productId)
                    .session(session);

                if (!product) {

                    const error = new Error(
                        'Product not found'
                    );

                    error.status = 404;
                    throw error;
                }

                const previousQuantity =
                    product.quantity;

                // Prevent negative stock

                if (
                    type === 'OUT' &&
                    quantity > previousQuantity
                ) {
                    const error = new Error(
                        `Insufficient stock. Only ${previousQuantity} units available`
                    );

                    error.status = 409;
                    throw error;
                }

                // Calculate new stock

                const newQuantity =
                    type === 'IN'
                        ? previousQuantity + quantity
                        : previousQuantity - quantity;

                if (!Number.isSafeInteger(newQuantity)) {
                    const error = new Error(
                        'Stock quantity exceeds supported limits'
                    );

                    error.status = 400;
                    throw error;
                }

                // Update product quantity

                product.quantity = newQuantity;

                await product.save({ session });

                // Save transaction history

                const [transaction] =
                    await StockTransaction.create(
                        [{
                            reference,
                            product: product._id,
                            productName: product.name,
                            sku: product.sku,
                            type,
                            quantity,
                            previousQuantity,
                            newQuantity,
                            reason: reason.trim(),
                            notes: (notes || '').trim(),
                            unitCost: product.costPrice
                        }],
                        { session }
                    );

                result = {
                    transaction,
                    product
                };
            }
        );

        res.status(201).json({
            message: 'Stock transaction completed successfully',
            ...result
        });

    } catch (error) {

        if (error.status) {
            return res.status(error.status).json({
                message: error.message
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

        res.status(500).json({
            message: 'Stock transaction failed'
        });
    }
};

// GET stock movement statistics

exports.getStockSummary = async (req, res) => {
    try {

        const transactions =
            await StockTransaction.find().lean();

        const stockIn = transactions
            .filter(item => item.type === 'IN')
            .reduce(
                (total, item) => total + item.quantity,
                0
            );

        const stockOut = transactions
            .filter(item => item.type === 'OUT')
            .reduce(
                (total, item) => total + item.quantity,
                0
            );

        res.status(200).json({
            totalTransactions: transactions.length,
            totalStockIn: stockIn,
            totalStockOut: stockOut,
            netMovement: stockIn - stockOut
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: 'Unable to retrieve stock summary'
        });
    }
};
