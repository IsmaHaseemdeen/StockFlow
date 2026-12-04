const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.JWT_SECRET = 'stockflow-test-only-secret-not-for-production';

const app = require('../app');

// Test 1: Public API endpoint

test('GET / returns API welcome message', async () => {
    const response = await request(app).get('/');

    assert.equal(response.status, 200);
    assert.equal(response.body.status, 'success');
    assert.equal(
        response.body.message,
        'Welcome to StockFlow API'
    );
});

// Test 2: Database health without a connection

test('GET /api/health returns 503 when database is disconnected', async () => {
    const response = await request(app).get('/api/health');

    assert.equal(response.status, 503);
    assert.equal(response.body.status, 'unavailable');
    assert.equal(response.body.database, 'disconnected');
});

// Tests 3-8: Protected API routes

const protectedRoutes = [
    '/api/products',
    '/api/categories',
    '/api/suppliers',
    '/api/dashboard',
    '/api/stock',
    '/api/orders'
];

for (const route of protectedRoutes) {
    test(`GET ${route} rejects unauthenticated requests`, async () => {
        const response = await request(app).get(route);

        assert.equal(response.status, 401);
    });
}

// Test 9: Invalid authentication token

test('GET /api/products rejects an invalid JWT token', async () => {
    const response = await request(app)
        .get('/api/products')
        .set('Authorization', 'Bearer invalid-token');

    assert.equal(response.status, 401);
});

// Test 10: Unknown API endpoint

test('Unknown API endpoint returns 404', async () => {
    const response = await request(app)
        .get('/api/non-existent-route');

    assert.equal(response.status, 404);
    assert.equal(
        response.body.message,
        'API endpoint not found'
    );
});

test('AI search rejects unauthenticated requests', async () => {

    const response = await request(app)
        .post('/api/ai/search')
        .send({
            query: 'Office equipment'
        });

    assert.equal(response.status, 401);

});

test('AI reindex rejects unauthenticated requests', async () => {

    const response = await request(app)
        .post('/api/ai/reindex');

    assert.equal(response.status, 401);

});

test('Inventory assistant rejects unauthenticated requests', async () => {

    const response = await request(app)
        .post('/api/ai/assistant')
        .send({
            question: 'Summarize my inventory'
        });

    assert.equal(response.status, 401);

});