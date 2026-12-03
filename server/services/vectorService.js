const { createHash } = require('node:crypto');

const {
    EMBEDDING_DIMENSIONS
} = require('./embeddingService');

const COLLECTION_NAME = 'stockflow_products';

function getBaseUrl() {

    return (
        process.env.QDRANT_URL ||
        'http://127.0.0.1:6333'
    ).replace(/\/+$/, '');

}

async function qdrantRequest(
    endpoint,
    method = 'GET',
    body
) {

    const headers = {
        'Content-Type': 'application/json'
    };

    if (process.env.QDRANT_API_KEY) {
        headers['api-key'] =
            process.env.QDRANT_API_KEY;
    }

    const response = await fetch(
        `${getBaseUrl()}${endpoint}`,
        {
            method,
            headers,
            signal: AbortSignal.timeout(15000),
            ...(body === undefined
                ? {}
                : { body: JSON.stringify(body) })
        }
    );

    if (!response.ok) {

        const error = new Error(
            `Qdrant request failed: HTTP ${response.status}`
        );

        error.status = response.status;

        throw error;
    }

    const data = await response.json();

    return data.result;
}

// Convert a MongoDB ObjectId into a stable UUID.

function createPointId(productId) {

    const hash = createHash('sha256')
        .update(`stockflow:${String(productId)}`)
        .digest('hex')
        .slice(0, 32);

    return [
        hash.slice(0, 8),
        hash.slice(8, 12),
        '5' + hash.slice(13, 16),
        '8' + hash.slice(17, 20),
        hash.slice(20, 32)
    ].join('-');

}

async function ensureCollection() {

    try {

        const collection = await qdrantRequest(
            `/collections/${COLLECTION_NAME}`
        );

        const config =
            collection.config.params.vectors;

        if (
            config.size !== EMBEDDING_DIMENSIONS ||
            config.distance !== 'Cosine'
        ) {
            throw new Error(
                'Existing vector collection has incompatible settings'
            );
        }

        return;

    } catch (error) {

        if (error.status !== 404) {
            throw error;
        }

    }

    await qdrantRequest(
        `/collections/${COLLECTION_NAME}`,
        'PUT',
        {
            vectors: {
                size: EMBEDDING_DIMENSIONS,
                distance: 'Cosine'
            }
        }
    );

}

async function upsertPoints(points) {

    if (!points.length) return;

    return qdrantRequest(
        `/collections/${COLLECTION_NAME}/points?wait=true`,
        'PUT',
        { points }
    );

}

async function getIndexedPoints() {

    const points = [];
    let offset;

    do {

        const result = await qdrantRequest(
            `/collections/${COLLECTION_NAME}/points/scroll`,
            'POST',
            {
                limit: 100,
                with_payload: true,
                with_vector: false,
                ...(offset == null ? {} : { offset })
            }
        );

        points.push(...result.points);

        offset = result.next_page_offset;

    } while (offset != null);

    return points;

}

async function deletePoints(ids) {

    if (!ids.length) return;

    return qdrantRequest(
        `/collections/${COLLECTION_NAME}/points/delete?wait=true`,
        'POST',
        { points: ids }
    );

}

async function searchVectors(vector, limit = 20) {

    const result = await qdrantRequest(
        `/collections/${COLLECTION_NAME}/points/query`,
        'POST',
        {
            query: vector,
            limit,
            with_payload: true,
            with_vector: false
        }
    );

    return result.points || [];

}

module.exports = {
    COLLECTION_NAME,
    createPointId,
    ensureCollection,
    upsertPoints,
    getIndexedPoints,
    deletePoints,
    searchVectors
};