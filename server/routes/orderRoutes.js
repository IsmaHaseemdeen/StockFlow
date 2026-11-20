
const express = require('express');

const {
    getOrders,
    getOrderById,
    createOrder,
    completeOrder,
    cancelOrder,
    getOrderSummary
} = require('../controllers/orderController');

const router = express.Router();

router.get('/', getOrders);

router.get('/summary', getOrderSummary);

router.get('/:id', getOrderById);

router.post('/', createOrder);

router.patch('/:id/complete', completeOrder);

router.patch('/:id/cancel', cancelOrder);

module.exports = router;
