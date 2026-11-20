
const Product = require('../models/Product');
const StockTransaction = require('../models/StockTransaction');

const monthFormatter = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    timeZone: 'Asia/Colombo'
});

function getMonthKey(date) {

    const parts = new Intl.DateTimeFormat('en-GB', {
        year: 'numeric',
        month: '2-digit',
        timeZone: 'Asia/Colombo'
    }).formatToParts(date);

    const year = parts.find(
        part => part.type === 'year'
    ).value;

    const month = parts.find(
        part => part.type === 'month'
    ).value;

    return `${year}-${month}`;
}

exports.getDashboard = async (req, res) => {
    try {

        // Retrieve products and transaction records

        const [products, transactions] = await Promise.all([
            Product.find().lean(),

            StockTransaction.find()
                .sort({
                    transactionDate: -1,
                    _id: -1
                })
                .lean()
        ]);

        // Product statistics

        const totalProducts = products.length;

        const totalUnits = products.reduce(
            (total, product) =>
                total + product.quantity,
            0
        );

        const lowStock = products.filter(
            product =>
                product.quantity > 0 &&
                product.quantity <= product.minimum
        );

        const outOfStock = products.filter(
            product => product.quantity === 0
        );

        const inventoryValue = products.reduce(
            (total, product) =>
                total + product.costPrice * product.quantity,
            0
        );

        // Category distribution

        const categoryCounts = new Map();

        products.forEach(product => {

            categoryCounts.set(
                product.category,
                (categoryCounts.get(product.category) || 0) + 1
            );
        });

        const categoryData = Array.from(
            categoryCounts,
            ([name, value]) => ({
                name,
                value
            })
        ).sort((a, b) => b.value - a.value);

        // Stock alerts

        const lowStockProducts = [
            ...outOfStock,
            ...lowStock
        ]
            .sort((a, b) => a.quantity - b.quantity)
            .slice(0, 8);

        // Prepare last six calendar months

        const monthlyMovement = new Map();

        const [year, month] =
            getMonthKey(new Date())
                .split('-')
                .map(Number);

        for (let i = 5; i >= 0; i--) {

            const date = new Date(
                Date.UTC(year, month - 1 - i, 1, 12)
            );

            const key = getMonthKey(date);

            monthlyMovement.set(key, {
                month: monthFormatter.format(date),
                stockIn: 0,
                stockOut: 0
            });
        }

        // Calculate monthly stock movements

        for (const transaction of transactions) {

            const key = getMonthKey(
                new Date(transaction.transactionDate)
            );

            const record = monthlyMovement.get(key);

            if (!record) continue;

            if (transaction.type === 'IN') {

                record.stockIn += transaction.quantity;

            } else if (transaction.type === 'OUT') {

                record.stockOut += transaction.quantity;
            }
        }

        const stockMovement = Array.from(
            monthlyMovement.values()
        );

        // Recent transactions

        const recentTransactions =
            transactions.slice(0, 5);

        // Total movement statistics

        const totalStockIn = transactions
            .filter(item => item.type === 'IN')
            .reduce(
                (sum, item) => sum + item.quantity,
                0
            );

        const totalStockOut = transactions
            .filter(item => item.type === 'OUT')
            .reduce(
                (sum, item) => sum + item.quantity,
                0
            );

        // Return dashboard data

        res.status(200).json({

            totalProducts,
            totalUnits,

            lowStockCount: lowStock.length,

            outOfStockCount: outOfStock.length,

            inventoryValue,

            categoryData,

            lowStockProducts,

            stockMovement,

            recentTransactions,

            totalTransactions: transactions.length,

            totalStockIn,

            totalStockOut
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            message: 'Failed to retrieve dashboard data'
        });
    }
};
