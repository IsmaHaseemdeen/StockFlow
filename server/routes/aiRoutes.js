const express = require('express');

const {
    searchProducts,
    reindexProducts
} = require('../controllers/aiController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
    '/search',
    protect,
    searchProducts
);

router.post(
    '/reindex',
    protect,
    authorize('admin'),
    reindexProducts
);

module.exports = router;