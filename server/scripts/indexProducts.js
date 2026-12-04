require('dotenv').config();

const mongoose = require('mongoose');

const connectDB = require('../config/db');

const {
    syncProductIndex
} = require('../services/semanticSearchService');

async function main() {

    try {

        if (process.env.AI_ENABLED !== 'true') {

            throw new Error(
                'Set AI_ENABLED=true before indexing products'
            );

        }

        console.log('Connecting to MongoDB...');

        await connectDB();

        console.log('Synchronizing product vector index...');

        console.time('Indexing duration');

        const result = await syncProductIndex();

        console.timeEnd('Indexing duration');

        console.table(result);

        console.log(
            'Product indexing completed successfully.'
        );

    } catch (error) {

        console.error(
            'Product indexing failed:',
            error.message
        );

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

}

main();