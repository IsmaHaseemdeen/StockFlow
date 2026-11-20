
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

const connectDB = require('../config/db');
const Supplier = require('../models/Supplier');
const Product = require('../models/Product');

dotenv.config({
    path: path.join(__dirname, '../.env')
});

const additionalSuppliers = [
    'Ceylon Tech Wholesale',
    'Summit Office Solutions',
    'Horizon Electronics',
    'Global Network Systems',
    'Apex Storage Solutions',
    'SilverLine Furniture',
    'Pinnacle Stationery',
    'OceanLink Technologies',
    'Capital Business Supplies',
    'GreenField Distribution',
    'Nexus Digital Trading',
    'BlueWave Enterprises'
];

const cities = [
    'Colombo',
    'Kandy',
    'Kurunegala',
    'Gampaha',
    'Negombo',
    'Galle',
    'Matale',
    'Kegalle'
];

const contactPersons = [
    'Ahmed Perera',
    'Nimal Fernando',
    'Fathima Rizwan',
    'Kasun Silva',
    'Shanika Jayasinghe',
    'Mohamed Nazeer',
    'Arun Kumar',
    'Dilini Wijesinghe',
    'Ravi Senanayake',
    'Ayesha Rahman'
];

async function seedSuppliers() {
    try {
        await connectDB();
        await Supplier.init();

        const existingNames = await Product.distinct(
            'supplier'
        );

        const names = [...new Set([
            ...existingNames.filter(
                name => typeof name === 'string' && name.trim()
            ),
            ...additionalSuppliers
        ])];

        for (let i = 0; i < names.length; i++) {

            const name = names[i];

            const emailName = name
                .toLowerCase()
                .replace(/[^a-z0-9]/g, '');

            const city = cities[i % cities.length];

            await Supplier.updateOne(
                { name },
                {
                    $setOnInsert: {
                        name,
                        contactPerson:
                            contactPersons[i % contactPersons.length],
                        email:
                            `sales@${emailName}.example`,
                        phone:
                            'Not provided',
                        address:
                            `Demo business address, ${city}`,
                        city,
                        description:
                            'Wholesale inventory and business supplies',
                        status: 'Active'
                    }
                },
                {
                    upsert: true,
                    runValidators: true
                }
            );
        }

        const total = await Supplier.countDocuments();

        console.log('Supplier migration completed!');
        console.log(`Total suppliers: ${total}`);

    } catch (error) {

        console.error(
            'Supplier migration failed:',
            error.message
        );

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

seedSuppliers();
