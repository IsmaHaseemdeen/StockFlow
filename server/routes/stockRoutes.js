
const express = require('express');

const {
    getTransactions,
    createTransaction,
    getStockSummary
} = require('../controllers/stockController');

const router = express.Router();

router.get('/transactions', getTransactions);

router.post('/transactions', createTransaction);

router.get('/summary', getStockSummary);

module.exports = router;
