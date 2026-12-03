const { createHash } = require('node:crypto');

const Product = require('../models/Product');

const {
    MODEL_NAME,
    generateEmbedding,
    buildProductText
} = require('./embeddingService');

const {
    createPointId,
    ensureCollection,
    upsertPoints,
    getIndexedPoints,
    deletePoints,
    searchVectors
} = require('./vectorService');

let syncPromise;

function createFingerprint(text) {

    return createHash('sha256')
        .update(`${MODEL_NAME}:${text}`)
        .digest('hex');

}

async function synchronizeProducts() {

    await ensureCollection();

    const products = await Product.find({})
        .lean();

    const existingPoints =
        await getIndexedPoints();

    const existingMap = new Map(
        existingPoints.map(point => [
            String(point.id),
            point
        ])
    );

    const activeIds = new Set();

    let indexed = 0;
    let unchanged = 0;

    for (const product of products) {

        const productId = String(product._id);

        const pointId = createPointId(productId);

        activeIds.add(pointId);

        const text = buildProductText(product);

        const fingerprint = createFingerprint(text);

        const existing = existingMap.get(pointId);

        if (
            existing?.payload?.fingerprint === fingerprint
        ) {
            unchanged++;
            continue;
        }

        const vector = await generateEmbedding(text);

        await upsertPoints([
            {
                id: pointId,
                vector,
                payload: {
                    productId,
                    fingerprint
                }
            }
        ]);

        indexed++;

    }

    const obsoleteIds = existingPoints
        .filter(point =>
            !activeIds.has(String(point.id))
        )
        .map(point => point.id);

    if (obsoleteIds.length) {

        await deletePoints(obsoleteIds);

    }

    return {
        totalProducts: products.length,
        indexed,
        unchanged,
        removed: obsoleteIds.length
    };

}

// Prevent overlapping synchronization jobs.

function syncProductIndex() {

    if (!syncPromise) {

        syncPromise = synchronizeProducts()
            .finally(() => {
                syncPromise = undefined;
            });

    }

    return syncPromise;

}

async function semanticSearch(query, limit = 20) {

    // Refresh the index before searching.
    // Existing unchanged products are not re-embedded.

    await syncProductIndex();

    const queryVector =
        await generateEmbedding(query);

    const matches = await searchVectors(
        queryVector,
        limit
    );

    const productIds = matches
        .map(match => match.payload?.productId)
        .filter(Boolean);

    if (!productIds.length) {
        return [];
    }

    // MongoDB remains the primary source of truth.

    const products = await Product.find({
        _id: { $in: productIds }
    }).lean();

    const productMap = new Map(
        products.map(product => [
            String(product._id),
            product
        ])
    );

    return matches.flatMap(match => {

        const product = productMap.get(
            match.payload?.productId
        );

        if (!product) return [];

        return [
            {
                ...product,
                similarityScore: Number(
                    match.score.toFixed(4)
                )
            }
        ];

    });

}

module.exports = {
    createFingerprint,
    syncProductIndex,
    semanticSearch
};