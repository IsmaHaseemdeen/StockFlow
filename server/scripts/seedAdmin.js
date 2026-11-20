
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config({
    path: path.join(__dirname, '../.env')
});

async function seedAdmin() {
    try {

        const email = process.env.ADMIN_EMAIL
            ?.trim()
            .toLowerCase();

        const password = process.env.ADMIN_PASSWORD;

        if (
            !email ||
            !password ||
            password === 'REPLACE_WITH_YOUR_OWN_STRONG_PASSWORD' ||
            password.length < 12 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            throw new Error(
                'Configure valid administrator credentials in .env'
            );
        }

        await connectDB();
        await User.init();

        const existing = await User.findOne({ email });

        if (existing) {

            console.log('Account already exists. No changes made.');
            return;
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        await User.create({
            name: 'StockFlow Admin',
            email,
            password: hashedPassword,
            role: 'admin',
            isActive: true
        });

        console.log('Administrator created successfully!');
        console.log(`Email: ${email}`);

    } catch (error) {

        console.error(
            'Admin seed failed:',
            error.message
        );

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

seedAdmin();
