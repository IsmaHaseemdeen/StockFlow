
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const connectDB = require('./config/db');

// Database models

const Product = require('./models/Product');
const Category = require('./models/Category');
const Supplier = require('./models/Supplier');
const StockTransaction = require('./models/StockTransaction');
const Order = require('./models/Order');
const User = require('./models/User');

// Routes

const productRoutes = require('./routes/productRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const stockRoutes = require('./routes/stockRoutes');
const orderRoutes = require('./routes/orderRoutes');
const authRoutes = require('./routes/authRoutes');

const {
    protect,
    authorize
} = require('./middleware/authMiddleware');

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());

// Public endpoints

app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Welcome to StockFlow API',
        status: 'success'
    });
});

app.get('/api/health', (req, res) => {

    const connected =
        mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        message: 'StockFlow backend is running',
        status: connected ? 'healthy' : 'unavailable',
        database: connected ? 'connected' : 'disconnected'
    });

});

app.use('/api/auth', authRoutes);

// Restrict deletion to administrators

function restrictDelete(req, res, next) {

    if (req.method === 'DELETE') {
        return authorize('admin')(req, res, next);
    }

    next();
}

// Protected API routes

app.use(
    '/api/products',
    protect,
    restrictDelete,
    productRoutes
);

app.use(
    '/api/categories',
    protect,
    restrictDelete,
    categoryRoutes
);

app.use(
    '/api/suppliers',
    protect,
    restrictDelete,
    supplierRoutes
);

app.use('/api/dashboard', protect, dashboardRoutes);

app.use('/api/stock', protect, stockRoutes);

app.use('/api/orders', protect, orderRoutes);

// Unknown endpoints

app.use((req, res) => {

    res.status(404).json({
        message: 'API endpoint not found'
    });

});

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

        app.listen(PORT, process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1', () => {

            console.log(
                `StockFlow server running on port ${PORT}`
            );

        });

    } catch (error) {

        console.error(
            'Server startup failed:',
            error.message
        );

        process.exit(1);
    }
}

startServer();
