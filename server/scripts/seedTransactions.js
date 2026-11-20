
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

const connectDB = require('../config/db');
const Product = require('../models/Product');
const StockTransaction = require('../models/StockTransaction');

dotenv.config({
    path: path.join(__dirname, '../.env')
});

const TOTAL_TRANSACTIONS = 500;
const SEED_PREFIX = 'DEMO-STOCK-';

async function seedTransactions() {
    try {
        await connectDB();
        await StockTransaction.init();

        let inserted = 0;

        await mongoose.connection.transaction(async session => {

            // Prevent duplicate seeding

            const existingSeedCount =
                await StockTransaction.countDocuments({
                    reference: /^DEMO-STOCK-/
                }).session(session);

            if (existingSeedCount === TOTAL_TRANSACTIONS) {
                console.log('Historical transactions already exist.');
                return;
            }

            if (existingSeedCount > 0) {
                throw new Error(
                    'Partial seed data exists. Review it before continuing.'
                );
            }

            // Retrieve inventory products

            const products = await Product.find()
                .sort({ sku: 1 })
                .session(session)
                .lean();

            if (products.length === 0) {
                throw new Error('No products found in the database.');
            }

            // Retrieve existing transaction history

            const existingTransactions =
                await StockTransaction.find()
                    .sort({ transactionDate: 1, _id: 1 })
                    .session(session)
                    .lean();

            // Identify opening stock balances

            const openingBalances = new Map();

            for (const transaction of existingTransactions) {
                const id = String(transaction.product);

                if (!openingBalances.has(id)) {
                    openingBalances.set(
                        id,
                        transaction.previousQuantity
                    );
                }
            }

            // End historical data before existing transactions

            const endDate = existingTransactions.length > 0
                ? new Date(
                    existingTransactions[0].transactionDate
                ).getTime() - 86400000
                : Date.now() - 86400000;

            const start = new Date(endDate);

            start.setUTCDate(1);
            start.setUTCMonth(start.getUTCMonth() - 5);
            start.setUTCHours(0, 0, 0, 0);

            const startDate = start.getTime();

            const duration = endDate - startDate;

            const transactions = [];

            const pairCount = TOTAL_TRANSACTIONS / 2;

            // Generate balanced historical movements

            for (let i = 0; i < pairCount; i++) {

                const product =
                    products[(i * 37) % products.length];

                const id = String(product._id);

                const openingQuantity =
                    openingBalances.get(id) ??
                    product.quantity;

                const quantity = 5 + ((i * 13) % 46);

                const movementDate = startDate +
                    Math.floor(duration * i / pairCount);

                // Historical Stock In

                transactions.push({
                    reference:
                        `${SEED_PREFIX}${String(
                            i * 2 + 1
                        ).padStart(4, '0')}`,

                    product: product._id,
                    productName: product.name,
                    sku: product.sku,

                    type: 'IN',

                    quantity,

                    previousQuantity: openingQuantity,

                    newQuantity:
                        openingQuantity + quantity,

                    reason: 'Supplier Delivery',

                    notes:
                        'Simulated historical supplier delivery',

                    unitCost: product.costPrice,

                    transactionDate:
                        new Date(movementDate)
                });

                // Historical Stock Out

                transactions.push({
                    reference:
                        `${SEED_PREFIX}${String(
                            i * 2 + 2
                        ).padStart(4, '0')}`,

                    product: product._id,
                    productName: product.name,
                    sku: product.sku,

                    type: 'OUT',

                    quantity,

                    previousQuantity:
                        openingQuantity + quantity,

                    newQuantity: openingQuantity,

                    reason: 'Customer Sale',

                    notes:
                        'Simulated historical customer sale',

                    unitCost: product.costPrice,

                    transactionDate: new Date(
                        movementDate + 3600000
                    )
                });
            }

            // Insert historical records together

            await StockTransaction.insertMany(
                transactions,
                { session }
            );

            inserted = transactions.length;
        });

        const total =
            await StockTransaction.countDocuments();

        console.log('Transaction seeding completed!');
        console.log(`New transactions: ${inserted}`);
        console.log(`Total transactions: ${total}`);
        console.log('Existing inventory quantities preserved.');

    } catch (error) {

        console.error(
            'Transaction seeding failed:',
            error.message
        );

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

seedTransactions();
