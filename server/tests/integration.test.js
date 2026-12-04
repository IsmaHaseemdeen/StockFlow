const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Isolated test configuration
// Never use production credentials in automated tests.

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET =
    'stockflow-integration-test-secret-not-for-production';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGO_URI =
    'mongodb://127.0.0.1:1/stockflow_test';

const app = require('../app');

const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');

let mongoServer;
let adminUser;
let staffUser;
let inactiveUser;
let adminToken;
let staffToken;

const TEST_PASSWORD = 'StockFlowTest123!';

// Reusable product test data

function productData(sku, overrides = {}) {
    return {
        name: 'Test Office Keyboard',
        sku,
        category: 'Test Electronics',
        description: 'Synthetic integration test product',
        supplier: '',
        costPrice: 1000,
        price: 1500,
        quantity: 0,
        minimum: 5,
        unit: 'pcs',
        ...overrides
    };
}

// Initialize isolated database before testing

before(async () => {

    assert.equal(mongoose.connection.readyState, 0);

    mongoServer = await MongoMemoryServer.create({
        instance: {
            dbName: 'stockflow_test',
            ip: '127.0.0.1'
        }
    });

    const testUri = mongoServer.getUri();

    assert.ok(
        testUri.startsWith('mongodb://127.0.0.1:')
    );

    await mongoose.connect(testUri, {
        dbName: 'stockflow_test'
    });

    assert.equal(
        mongoose.connection.name,
        'stockflow_test'
    );

    await Promise.all([
        User.init(),
        Product.init(),
        Category.init()
    ]);

    const hashedPassword = await bcrypt.hash(
        TEST_PASSWORD,
        12
    );

    adminUser = await User.create({
        name: 'Test Administrator',
        email: 'admin@example.test',
        password: hashedPassword,
        role: 'admin',
        isActive: true
    });

    staffUser = await User.create({
        name: 'Test Staff',
        email: 'staff@example.test',
        password: hashedPassword,
        role: 'staff',
        isActive: true
    });

    inactiveUser = await User.create({
        name: 'Inactive Test User',
        email: 'inactive@example.test',
        password: hashedPassword,
        role: 'staff',
        isActive: false
    });

    // Insert a minimal category fixture directly.
    // Product creation requires an existing category.

    await Category.collection.insertOne({
        name: 'Test Electronics',
        createdAt: new Date(),
        updatedAt: new Date()
    });

    adminToken = jwt.sign(
        { id: adminUser._id },
        process.env.JWT_SECRET,
        { algorithm: 'HS256', expiresIn: '1h' }
    );

    staffToken = jwt.sign(
        { id: staffUser._id },
        process.env.JWT_SECRET,
        { algorithm: 'HS256', expiresIn: '1h' }
    );

}, { timeout: 600000 });

// Clean up temporary database after testing

after(async () => {
    try {
        await mongoose.disconnect();
    } finally {
        if (mongoServer) {
            await mongoServer.stop();
        }
    }
});

// TEST 1: Database connection

test('Temporary MongoDB database connects successfully', () => {
    assert.equal(mongoose.connection.readyState, 1);
    assert.equal(
        mongoose.connection.name,
        'stockflow_test'
    );
});

// TEST 2: Connected database health

test('GET /api/health returns healthy database status', async () => {

    const response = await request(app)
        .get('/api/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'healthy');
    assert.equal(response.body.database, 'connected');
});

// TEST 3: Administrator login

test('Administrator can log in successfully', async () => {

    const response = await request(app)
        .post('/api/auth/login')
        .send({
            email: 'admin@example.test',
            password: TEST_PASSWORD
        });

    assert.equal(response.status, 200);
    assert.ok(response.body.token);
    assert.equal(response.body.user.role, 'admin');
    assert.equal(response.body.user.password, undefined);

    const decoded = jwt.verify(
        response.body.token,
        process.env.JWT_SECRET,
        { algorithms: ['HS256'] }
    );

    assert.equal(
        decoded.id,
        adminUser._id.toString()
    );
});

// TEST 4: Staff login

test('Staff user can log in successfully', async () => {

    const response = await request(app)
        .post('/api/auth/login')
        .send({
            email: 'staff@example.test',
            password: TEST_PASSWORD
        });

    assert.equal(response.status, 200);
    assert.ok(response.body.token);
    assert.equal(response.body.user.role, 'staff');
});

// TEST 5: Incorrect password

test('Login rejects an incorrect password', async () => {

    const response = await request(app)
        .post('/api/auth/login')
        .send({
            email: 'admin@example.test',
            password: 'IncorrectPassword'
        });

    assert.equal(response.status, 401);
    assert.equal(response.body.token, undefined);
});

// TEST 6: Missing credentials

test('Login rejects missing credentials', async () => {

    const response = await request(app)
        .post('/api/auth/login')
        .send({});

    assert.equal(response.status, 400);
});

// TEST 7: Inactive account login

test('Inactive user cannot log in', async () => {

    const response = await request(app)
        .post('/api/auth/login')
        .send({
            email: inactiveUser.email,
            password: TEST_PASSWORD
        });

    assert.equal(response.status, 401);
});

// TEST 8: Authenticated profile retrieval

test('Authenticated user can retrieve their profile', async () => {

    const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.email, adminUser.email);
    assert.equal(response.body.role, 'admin');
    assert.equal(response.body.password, undefined);
});

// TEST 9: Authenticated product retrieval

test('Authenticated staff can retrieve product records', async () => {

    await Product.create(
        productData('TEST-LIST-001')
    );

    const response = await request(app)
        .get('/api/products')
        .set('Authorization', `Bearer ${staffToken}`);

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body));

    assert.ok(
        response.body.some(
            product => product.sku === 'TEST-LIST-001'
        )
    );
});

// TEST 10: Product creation

test('Administrator can create a valid product', async () => {

    const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(productData('TEST-CREATE-001'));

    assert.equal(response.status, 201);
    assert.equal(response.body.sku, 'TEST-CREATE-001');

    const savedProduct = await Product.findOne({
        sku: 'TEST-CREATE-001'
    });

    assert.ok(savedProduct);
    assert.equal(savedProduct.price, 1500);
});

// TEST 11: Duplicate SKU

test('Product creation rejects duplicate SKUs', async () => {

    const data = productData('TEST-DUPLICATE-001');

    await Product.create(data);

    const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(data);

    assert.equal(response.status, 409);
});

// TEST 12: Invalid category

test('Product creation rejects a nonexistent category', async () => {

    const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(productData('TEST-CATEGORY-001', {
            category: 'Nonexistent Category'
        }));

    assert.equal(response.status, 400);
});

// TEST 13: Negative quantity

test('Product creation rejects negative opening stock', async () => {

    const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(productData('TEST-NEGATIVE-001', {
            quantity: -5
        }));

    assert.equal(response.status, 400);
});

// TEST 14: Direct quantity modification

test('Product update rejects direct stock quantity changes', async () => {

    const product = await Product.create(
        productData('TEST-UPDATE-001')
    );

    const response = await request(app)
        .put(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            quantity: 500
        });

    assert.equal(response.status, 400);

    const savedProduct = await Product.findById(
        product._id
    );

    assert.equal(savedProduct.quantity, 0);
});

// TEST 15: Staff deletion restrictions

test('Staff cannot delete a product', async () => {

    const product = await Product.create(
        productData('TEST-STAFF-DELETE-001')
    );

    const response = await request(app)
        .delete(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${staffToken}`);

    assert.equal(response.status, 403);

    assert.ok(
        await Product.findById(product._id)
    );
});

// TEST 16: Prevent deletion of remaining stock

test('Administrator cannot delete a product with remaining stock', async () => {

    const product = await Product.create(
        productData('TEST-STOCK-DELETE-001', {
            quantity: 20
        })
    );

    const response = await request(app)
        .delete(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(response.status, 409);

    assert.ok(
        await Product.findById(product._id)
    );
});

// TEST 17: Successful administrator deletion

test('Administrator can delete a product with zero stock', async () => {

    const product = await Product.create(
        productData('TEST-ADMIN-DELETE-001')
    );

    const response = await request(app)
        .delete(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(response.status, 200);

    const deletedProduct = await Product.findById(
        product._id
    );

    assert.equal(deletedProduct, null);
});

test('Staff cannot manually reindex the AI product collection', async () => {

    const response = await request(app)
        .post('/api/ai/reindex')
        .set('Authorization', `Bearer ${staffToken}`);

    assert.equal(response.status, 403);

});

test('AI search rejects empty queries', async () => {

    const response = await request(app)
        .post('/api/ai/search')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            query: '   '
        });

    assert.equal(response.status, 400);

});

test('AI search rejects oversized queries', async () => {

    const response = await request(app)
        .post('/api/ai/search')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            query: 'a'.repeat(301)
        });

    assert.equal(response.status, 400);

});

test('AI search rejects invalid result limits', async () => {

    const response = await request(app)
        .post('/api/ai/search')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            query: 'Office equipment',
            limit: 100
        });

    assert.equal(response.status, 400);

});

test('AI search returns 503 when AI is disabled', async () => {

    const previous = process.env.AI_ENABLED;

    process.env.AI_ENABLED = 'false';

    try {

        const response = await request(app)
            .post('/api/ai/search')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                query: 'Office equipment'
            });

        assert.equal(response.status, 503);

    } finally {

        if (previous === undefined) {
            delete process.env.AI_ENABLED;
        } else {
            process.env.AI_ENABLED = previous;
        }

    }

});

test('Inventory assistant rejects empty questions', async () => {

    const response = await request(app)
        .post('/api/ai/assistant')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            question: '   '
        });

    assert.equal(response.status, 400);

});

test('Inventory assistant rejects oversized questions', async () => {

    const response = await request(app)
        .post('/api/ai/assistant')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
            question: 'a'.repeat(501)
        });

    assert.equal(response.status, 400);

});

test('Inventory assistant returns 503 when disabled', async () => {

    const previous =
        process.env.ASSISTANT_ENABLED;

    process.env.ASSISTANT_ENABLED = 'false';

    try {

        const response = await request(app)
            .post('/api/ai/assistant')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                question: 'Summarize my inventory'
            });

        assert.equal(response.status, 503);

    } finally {

        if (previous === undefined) {

            delete process.env.ASSISTANT_ENABLED;

        } else {

            process.env.ASSISTANT_ENABLED = previous;

        }

    }

});
