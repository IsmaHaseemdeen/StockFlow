
const mongoose = require('mongoose');

async function connectDB() {
    if (!process.env.MONGO_URI) {
        throw new Error('MongoDB URI is missing');
    }

    await mongoose.connect(process.env.MONGO_URI, {
        dbName: 'stockflow'
    });

    console.log('MongoDB connected successfully');
}

module.exports = connectDB;
