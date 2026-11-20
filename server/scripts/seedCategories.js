
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');

dotenv.config({
    path: path.join(__dirname, '../.env')
});

const descriptions = {
    Electronics: 'Electronic devices and computer equipment',
    Accessories: 'Computer and mobile accessories',
    'Office Supplies': 'Essential office equipment and supplies',
    Furniture: 'Office furniture and workstations',
    Networking: 'Network devices and connectivity equipment',
    Storage: 'Digital storage devices and solutions',
    Stationery: 'Writing materials and paper products',
    Others: 'Miscellaneous inventory products'
};

async function seedCategories() {
    try {
        await connectDB();
        await Category.init();

        const names = await Product.distinct('category');

        for (const name of names) {
            await Category.updateOne(
                { name },
                {
                    $setOnInsert: {
                        name,
                        description: descriptions[name] || ''
                    }
                },
                { upsert: true, runValidators: true }
            );
        }

        const total = await Category.countDocuments();

        console.log('Category migration completed!');
        console.log(`Total categories: ${total}`);

    } catch (error) {
        console.error('Migration failed:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

seedCategories();
