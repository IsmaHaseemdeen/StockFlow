const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Routes

const productRoutes = require('./routes/productRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const stockRoutes = require('./routes/stockRoutes');
const orderRoutes = require('./routes/orderRoutes');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');

const {
    protect,
    authorize
} = require('./middleware/authMiddleware');

const app = express();

// Middleware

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

// Authentication routes

app.use('/api/auth', authRoutes);

// AI semantic search routes
// Authentication and authorization handled in aiRoutes.js

app.use('/api/ai', aiRoutes);

// Restrict deletion to administrators

function restrictDelete(req, res, next) {

    if (req.method === 'DELETE') {
        return authorize('admin')(req, res, next);
    }

    next();
}

// Protected inventory API routes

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

app.use(
    '/api/dashboard',
    protect,
    dashboardRoutes
);

app.use(
    '/api/stock',
    protect,
    stockRoutes
);

app.use(
    '/api/orders',
    protect,
    orderRoutes
);

// Unknown endpoints

app.use((req, res) => {

    res.status(404).json({
        message: 'API endpoint not found'
    });

});

module.exports = app;
