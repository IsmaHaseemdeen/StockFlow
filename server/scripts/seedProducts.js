
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

const connectDB = require('../config/db');
const Product = require('../models/Product');

dotenv.config({
    path: path.join(__dirname, '../.env')
});

// Product catalogue
const catalogue = [
    {
        category: 'Electronics',
        prefix: 'ELC',
        count: 40,
        products: [
            ['24 Inch LED Monitor', 32000],
            ['27 Inch IPS Monitor', 48000],
            ['Mechanical Keyboard', 6500],
            ['Wireless Keyboard', 3500],
            ['Bluetooth Speaker', 4500],
            ['1080p Webcam', 5500],
            ['USB Microphone', 7000],
            ['Wireless Headset', 6000],
            ['Portable Projector', 45000],
            ['Graphics Tablet', 12000]
        ]
    },
    {
        category: 'Accessories',
        prefix: 'ACC',
        count: 39,
        products: [
            ['Wireless Mouse', 2000],
            ['Laptop Stand', 2800],
            ['USB-C Cable', 650],
            ['HDMI Cable', 950],
            ['Laptop Sleeve', 1800],
            ['USB Hub', 2500],
            ['Mouse Pad', 450],
            ['Phone Stand', 750],
            ['Laptop Backpack', 3200],
            ['Screen Cleaning Kit', 500]
        ]
    },
    {
        category: 'Office Supplies',
        prefix: 'OFF',
        count: 30,
        products: [
            ['Desktop Calculator', 1800],
            ['Paper Shredder', 22000],
            ['Laminating Machine', 12000],
            ['Heavy Duty Stapler', 1500],
            ['Document Tray', 900],
            ['Whiteboard', 4500],
            ['Label Printer', 18000],
            ['Paper Punch', 850],
            ['Desk Organizer', 1200],
            ['Binding Machine', 15000]
        ]
    },
    {
        category: 'Furniture',
        prefix: 'FUR',
        count: 20,
        products: [
            ['Ergonomic Office Chair', 22000],
            ['Computer Desk', 18000],
            ['Filing Cabinet', 25000],
            ['Office Bookshelf', 15000],
            ['Meeting Table', 38000]
        ]
    },
    {
        category: 'Networking',
        prefix: 'NET',
        count: 20,
        products: [
            ['Dual Band WiFi Router', 8500],
            ['8 Port Network Switch', 6500],
            ['CAT6 Ethernet Cable', 1200],
            ['WiFi Range Extender', 5500],
            ['USB WiFi Adapter', 2200]
        ]
    },
    {
        category: 'Storage',
        prefix: 'STG',
        count: 20,
        products: [
            ['128GB USB Flash Drive', 2800],
            ['512GB SATA SSD', 9500],
            ['1TB External Hard Drive', 18500],
            ['1TB NVMe SSD', 19500],
            ['128GB MicroSD Card', 3200]
        ]
    },
    {
        category: 'Stationery',
        prefix: 'STA',
        count: 20,
        products: [
            ['A4 Notebook', 450],
            ['Ballpoint Pen Pack', 350],
            ['Highlighter Set', 550],
            ['A4 Printing Paper Ream', 1500],
            ['Permanent Marker Set', 650]
        ]
    },
    {
        category: 'Others',
        prefix: 'OTH',
        count: 10,
        products: [
            ['Power Extension Cord', 2200],
            ['Rechargeable Desk Lamp', 3000],
            ['Digital Wall Clock', 1800],
            ['Cable Management Kit', 850],
            ['Rechargeable Battery Pack', 2400]
        ]
    }
];

// Fictional brands for demonstration
const brands = [
    'NovaTech',
    'CoreLine',
    'PrimeEdge',
    'Vertex'
];

// Fictional supplier names
const suppliers = [
    'TechSource Distributors',
    'Lanka Digital Solutions',
    'Metro Office Supplies',
    'Central Trading Company',
    'NextGen Electronics',
    'Island Computer Systems',
    'Premier Wholesale',
    'Unity Distribution'
];

function generateProducts() {
    const products = [];

    catalogue.forEach((group, groupIndex) => {

        for (let i = 0; i < group.count; i++) {

            const productIndex =
                i % group.products.length;

            const brandIndex =
                Math.floor(i / group.products.length);

            const [productName, baseCost] =
                group.products[productIndex];

            const brand = brands[brandIndex];

            const index = products.length + 1;

            // Generate different prices
            const costPrice = Math.round(
                baseCost * (1 + brandIndex * 0.08)
            );

            // Add a selling price markup
            const price = Math.ceil(
                costPrice * 1.30 / 50
            ) * 50;

            const minimum =
                costPrice >= 15000 ? 5 : 10;

            // Create realistic stock variations
            let quantity = 15 + ((index * 17) % 106);

            if (index % 13 === 0) {
                quantity = 0;
            } else if (index % 7 === 0) {
                quantity = 1 + (index % minimum);
            }

            const sku =
                `${group.prefix}-${String(i + 1).padStart(4, '0')}`;

            products.push({
                name: `${brand} ${productName}`,
                sku: sku,
                category: group.category,
                description:
                    `${brand} ${productName} for everyday business and office use.`,
                supplier:
                    suppliers[(groupIndex + brandIndex) % suppliers.length],
                costPrice: costPrice,
                price: price,
                quantity: quantity,
                minimum: minimum,
                unit: 'pcs'
            });
        }
    });

    return products;
}

async function seedProducts() {
    try {
        await connectDB();

        // Ensure the unique SKU index exists
        await Product.init();

        const products = generateProducts();

        console.log(
            `Generated ${products.length} sample products`
        );

        // Insert missing products without overwriting
        // existing inventory records
        const existingProducts = await Product.find({
            sku: { $in: products.map(p => p.sku) }
        }).select('sku');

        const existingSkus = new Set(
            existingProducts.map(p => p.sku)
        );

        const newProducts = products.filter(
            p => !existingSkus.has(p.sku)
        );

        if (newProducts.length > 0) {
            await Product.insertMany(newProducts);
        }

        const total = await Product.countDocuments();

        const lowStock = await Product.countDocuments({
            quantity: { $gt: 0 },
            $expr: { $lte: ['$quantity', '$minimum'] }
        });

        const outOfStock = await Product.countDocuments({
            quantity: 0
        });

        console.log('Database seeding completed!');
        console.log(`New products inserted: ${newProducts.length}`);
        console.log(`Total products: ${total}`);
        console.log(`Low stock products: ${lowStock}`);
        console.log(`Out of stock products: ${outOfStock}`);

    } catch (error) {
        console.error('Seeding failed:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

seedProducts();
