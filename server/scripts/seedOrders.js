
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

const connectDB = require('../config/db');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');
const Order = require('../models/Order');
const StockTransaction = require('../models/StockTransaction');

dotenv.config({
    path: path.join(__dirname, '../.env')
});

const customers = [
    'Central Office Solutions',
    'Kandy Business Centre',
    'Digital Workspace Lanka',
    'Metro Education Services',
    'Summit Business Group',
    'GreenField Enterprises',
    'Capital IT Solutions',
    'Horizon Trading Company',
    'Unity Office Solutions',
    'NextGen Business Services',
    'OceanLink Enterprises',
    'BlueWave Technologies',
    'Prime Office Systems',
    'Ceylon Digital Services',
    'Island Business Centre'
];

function roundMoney(value) {
    return Math.round(value * 100) / 100;
}

function selectEvenly(records, count) {
    if (records.length < count) {
        throw new Error(
            'Not enough historical transactions.'
        );
    }

    return Array.from(
        { length: count },
        (_, i) =>
            records[Math.floor(i * records.length / count)]
    );
}

async function seedOrders() {

    try {

        await connectDB();
        await Order.init();

        let inserted = 0;

        await mongoose.connection.transaction(
            async session => {

                inserted = 0;

                const existing = await Order.countDocuments({
                    orderNumber: /^(PO|SO)-DEMO-/
                }).session(session);

                if (existing === 150) {
                    console.log('Demo orders already exist.');
                    return;
                }

                if (existing > 0) {
                    throw new Error(
                        'Partial demo order data exists. Review before continuing.'
                    );
                }

                const products = await Product.find()
                    .session(session)
                    .lean();

                const suppliers = await Supplier.find()
                    .session(session)
                    .lean();

                const transactions =
                    await StockTransaction.find({
                        reference: /^DEMO-STOCK-/
                    })
                    .sort({ transactionDate: 1 })
                    .session(session)
                    .lean();

                const productMap = new Map(
                    products.map(product => [
                        String(product._id),
                        product
                    ])
                );

                const supplierMap = new Map(
                    suppliers.map(supplier => [
                        supplier.name,
                        supplier
                    ])
                );

                const incoming = transactions.filter(item => {
                    const product = productMap.get(
                        String(item.product)
                    );

                    return item.type === 'IN' &&
                        product &&
                        supplierMap.has(product.supplier);
                });

                const outgoing = transactions.filter(item =>
                    item.type === 'OUT' &&
                    productMap.has(String(item.product))
                );

                const orders = [];
                const linkedTransactions = [];

                function buildOrder(
                    type,
                    product,
                    quantity,
                    status,
                    date,
                    historicalTransaction = null
                ) {

                    const isPurchase = type === 'PURCHASE';

                    const supplier = isPurchase
                        ? supplierMap.get(product.supplier)
                        : null;

                    const sequence = String(
                        orders.length + 1
                    ).padStart(4, '0');

                    const orderNumber =
                        `${isPurchase ? 'PO' : 'SO'}-DEMO-${sequence}`;

                    const unitPrice = isPurchase
                        ? (
                            historicalTransaction?.unitCost ??
                            product.costPrice
                        )
                        : product.price;

                    const subtotal = roundMoney(
                        quantity * unitPrice
                    );

                    const order = {
                        orderNumber,
                        type,

                        supplier: supplier?._id || null,
                        supplierName: supplier?.name || '',

                        customerName: isPurchase
                            ? ''
                            : customers[
                                orders.length % customers.length
                            ],

                        items: [{
                            product: product._id,

                            productName:
                                historicalTransaction?.productName ??
                                product.name,

                            sku:
                                historicalTransaction?.sku ??
                                product.sku,

                            quantity,
                            unitPrice,
                            subtotal
                        }],

                        totalAmount: subtotal,
                        status,

                        notes: 'Simulated demonstration order',

                        orderDate: date,

                        completedAt:
                            status === 'Completed' ? date : null,

                        cancelledAt:
                            status === 'Cancelled' ? date : null
                    };

                    orders.push(order);

                    if (historicalTransaction) {

                        linkedTransactions.push({
                            updateOne: {
                                filter: {
                                    _id: historicalTransaction._id
                                },
                                update: {
                                    $set: {
                                        notes:
                                            `Simulated movement linked to ${orderNumber}`
                                    }
                                }
                            }
                        });
                    }
                }

                // 50 completed purchase orders

                for (const item of selectEvenly(incoming, 50)) {

                    const product = productMap.get(
                        String(item.product)
                    );

                    buildOrder(
                        'PURCHASE',
                        product,
                        item.quantity,
                        'Completed',
                        item.transactionDate,
                        item
                    );
                }

                // 70 completed sales orders

                for (const item of selectEvenly(outgoing, 70)) {

                    const product = productMap.get(
                        String(item.product)
                    );

                    buildOrder(
                        'SALE',
                        product,
                        item.quantity,
                        'Completed',
                        item.transactionDate,
                        item
                    );
                }

                const purchaseProducts = products.filter(
                    product =>
                        supplierMap.get(product.supplier)?.status ===
                        'Active'
                );

                const saleProducts = products.filter(
                    product => product.quantity > 0
                );

                if (
                    purchaseProducts.length === 0 ||
                    saleProducts.length === 0
                ) {
                    throw new Error(
                        'Not enough eligible inventory products.'
                    );
                }

                // 10 additional purchase orders

                for (let i = 0; i < 10; i++) {

                    const product = purchaseProducts[
                        (i * 17) % purchaseProducts.length
                    ];

                    buildOrder(
                        'PURCHASE',
                        product,
                        10 + i,
                        i < 7 ? 'Pending' : 'Cancelled',
                        new Date(
                            Date.now() - i * 3600000
                        )
                    );
                }

                // 20 additional sales orders

                for (let i = 0; i < 20; i++) {

                    const product = saleProducts[
                        (i * 13) % saleProducts.length
                    ];

                    buildOrder(
                        'SALE',
                        product,
                        Math.min(
                            product.quantity,
                            2 + i % 8
                        ),
                        i < 13 ? 'Pending' : 'Cancelled',
                        new Date(
                            Date.now() - i * 3600000
                        )
                    );
                }

                await Order.insertMany(
                    orders,
                    { session }
                );

                await StockTransaction.bulkWrite(
                    linkedTransactions,
                    { session }
                );

                inserted = orders.length;
            }
        );

        console.log('Order seeding completed!');
        console.log(`New orders: ${inserted}`);

        console.log(
            `Total orders: ${await Order.countDocuments()}`
        );

        console.log(
            'Existing inventory quantities preserved.'
        );

    } catch (error) {

        console.error(
            'Order seeding failed:',
            error.message
        );

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

seedOrders();
