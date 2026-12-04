const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');
const app = require('./app');

// Database models

const Product = require('./models/Product');
const Category = require('./models/Category');
const Supplier = require('./models/Supplier');
const StockTransaction = require('./models/StockTransaction');
const Order = require('./models/Order');
const User = require('./models/User');

const PORT = process.env.PORT || 5000;

async function startServer() {

    try {

        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32 ||
            process.env.JWT_SECRET.includes('PASTE_')
        ) {
            throw new Error('Configure a valid JWT_SECRET');
        }

        await connectDB();

        await Product.init();
        await Category.init();
        await Supplier.init();
        await StockTransaction.init();
        await Order.init();
        await User.init();

        app.listen(
            PORT,
            process.env.NODE_ENV === 'production'
                ? '0.0.0.0'
                : '127.0.0.1',
            () => {

                console.log(
                    `StockFlow server running on port ${PORT}`
                );

            }
        );

    } catch (error) {

        console.error(
            'Server startup failed:',
            error.message
        );

        process.exit(1);
    }
}

startServer();
