const {
    semanticSearch,
    syncProductIndex
} = require('../services/semanticSearchService');

exports.searchProducts = async (req, res) => {

    const query = req.body?.query;

    if (
        typeof query !== 'string' ||
        !query.trim()
    ) {
        return res.status(400).json({
            message: 'A search query is required'
        });
    }

    if (query.trim().length > 300) {

        return res.status(400).json({
            message: 'Search query must not exceed 300 characters'
        });

    }

    const limit = req.body?.limit ?? 20;

    if (
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 50
    ) {
        return res.status(400).json({
            message: 'Limit must be an integer between 1 and 50'
        });
    }

    if (process.env.AI_ENABLED !== 'true') {

        return res.status(503).json({
            message: 'AI search is currently disabled'
        });

    }

    try {

        const products = await semanticSearch(
            query.trim(),
            limit
        );

        return res.status(200).json({
            query: query.trim(),
            total: products.length,
            products
        });

    } catch (error) {

        console.error(
            'Semantic search failed:',
            error.message
        );

        return res.status(503).json({
            message: 'AI search is temporarily unavailable'
        });

    }

};

exports.reindexProducts = async (req, res) => {

    if (process.env.AI_ENABLED !== 'true') {

        return res.status(503).json({
            message: 'AI search is currently disabled'
        });

    }

    try {

        const result = await syncProductIndex();

        return res.status(200).json({
            message: 'Product index synchronized',
            ...result
        });

    } catch (error) {

        console.error(
            'Product indexing failed:',
            error.message
        );

        return res.status(503).json({
            message: 'Unable to synchronize product index'
        });

    }

};