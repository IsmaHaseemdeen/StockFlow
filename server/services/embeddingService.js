const MODEL_NAME =
    'onnx-community/all-MiniLM-L6-v2-ONNX';

const EMBEDDING_DIMENSIONS = 384;

let extractorPromise;

async function getExtractor() {

    if (!extractorPromise) {

        extractorPromise = (async () => {

            const { pipeline, env } = await import(
                '@huggingface/transformers'
            );

            if (process.env.HF_CACHE_DIR) {
                env.cacheDir = process.env.HF_CACHE_DIR;
            }

            return pipeline(
                'feature-extraction',
                MODEL_NAME
            );

        })().catch(error => {

            extractorPromise = undefined;

            throw error;

        });

    }

    return extractorPromise;
}

async function generateEmbedding(text) {

    if (
        typeof text !== 'string' ||
        !text.trim()
    ) {
        throw new Error(
            'Non-empty text is required for embedding generation'
        );
    }

    const extractor = await getExtractor();

    const result = await extractor(
        text.trim(),
        {
            pooling: 'mean',
            normalize: true
        }
    );

    const vector = Array.from(result.data);

    if (
        vector.length !== EMBEDDING_DIMENSIONS ||
        !vector.every(Number.isFinite)
    ) {
        throw new Error('Invalid embedding generated');
    }

    return vector;
}

function buildProductText(product) {

    return [
        `Product: ${product.name || ''}`,
        `SKU: ${product.sku || ''}`,
        `Category: ${product.category || ''}`,
        `Description: ${product.description || ''}`,
        `Supplier: ${product.supplier || ''}`,
        `Unit: ${product.unit || ''}`
    ].join('. ');

}

module.exports = {
    MODEL_NAME,
    EMBEDDING_DIMENSIONS,
    generateEmbedding,
    buildProductText
};