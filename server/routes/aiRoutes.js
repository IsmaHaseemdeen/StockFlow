const express = require('express');

const {
    searchProducts,
    reindexProducts
} = require('../controllers/aiController');

const {
    askAssistant
} = require('../controllers/assistantController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

// Semantic product search

router.post(
    '/search',
    protect,
    searchProducts
);

// Administrator-only vector synchronization

router.post(
    '/reindex',
    protect,
    authorize('admin'),
    reindexProducts
);

// Read-only inventory assistant

router.post(
    '/assistant',
    protect,
    askAssistant
);

module.exports = router;