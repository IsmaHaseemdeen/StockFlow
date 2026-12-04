const test = require('node:test');

const assert = require('node:assert/strict');

const {
    detectIntent,
    calculateInventoryMetrics,
    summarizeProduct,
    buildInventorySummary,
    resolveRecommendation,
    shouldRecommend
} = require('../services/inventoryAssistantService');

// Mock inventory data

const products = [

    {
        _id: 'product-1',
        name: 'Wireless Keyboard',
        sku: 'TEST-001',
        category: 'Electronics',
        quantity: 20,
        minimum: 5,
        costPrice: 2000,
        price: 3500,
        unit: 'pcs'
    },

    {
        _id: 'product-2',
        name: 'USB Hub',
        sku: 'TEST-002',
        category: 'Electronics',
        quantity: 3,
        minimum: 5,
        costPrice: 1000,
        price: 1800,
        unit: 'pcs'
    },

    {
        _id: 'product-3',
        name: 'Printer Paper',
        sku: 'TEST-003',
        category: 'Stationery',
        quantity: 0,
        minimum: 10,
        costPrice: 500,
        price: 800,
        unit: 'packs'
    }

];

// ==========================================
// Intent detection tests
// ==========================================

test('Assistant recognizes inventory summary questions', () => {

    assert.equal(
        detectIntent('Give me an inventory summary'),
        'inventory_summary'
    );

});

test('Assistant recognizes inventory valuation questions', () => {

    assert.equal(
        detectIntent('What is the total inventory value?'),
        'inventory_value'
    );

});

test('Assistant recognizes low-stock questions', () => {

    assert.equal(
        detectIntent('Which products are low stock?'),
        'low_stock'
    );

});

test('Assistant recognizes out-of-stock questions', () => {

    assert.equal(
        detectIntent('Which products are out of stock?'),
        'out_of_stock'
    );

});

test('Assistant recognizes restocking questions', () => {

    assert.equal(
        detectIntent('Which products need restocking?'),
        'restocking'
    );

});

test('Assistant routes product discovery to semantic search', () => {

    assert.equal(
        detectIntent('Accessories for laptops'),
        'product_search'
    );

});

// ==========================================
// Inventory calculation tests
// ==========================================

test('Assistant calculates accurate inventory metrics', () => {

    const metrics =
        calculateInventoryMetrics(products);

    assert.equal(metrics.totalProducts, 3);

    assert.equal(metrics.totalQuantity, 23);

    assert.equal(metrics.inStockCount, 1);

    assert.equal(metrics.lowStockCount, 1);

    assert.equal(metrics.outOfStockCount, 1);

    assert.equal(metrics.restockCount, 2);

    assert.equal(metrics.inventoryValue, 43000);

});

test('Assistant correctly handles empty inventory', () => {

    const metrics =
        calculateInventoryMetrics([]);

    assert.equal(metrics.totalProducts, 0);

    assert.equal(metrics.totalQuantity, 0);

    assert.equal(metrics.inventoryValue, 0);

    assert.equal(metrics.restockCount, 0);

});

test('Assistant calculates minimum-based restocking quantities', () => {

    const sufficient = summarizeProduct(products[0]);

    const low = summarizeProduct(products[1]);

    const empty = summarizeProduct(products[2]);

    assert.equal(
        sufficient.suggestedRestockQuantity,
        0
    );

    assert.equal(
        low.suggestedRestockQuantity,
        3
    );

    assert.equal(
        empty.suggestedRestockQuantity,
        11
    );

});

test('Assistant builds summaries from calculated inventory data', () => {

    const summary = buildInventorySummary({

        intent: 'restocking',

        metrics: calculateInventoryMetrics(products)

    });

    assert.match(summary, /2 products/);

    assert.match(summary, /1 out of stock/);

    assert.match(summary, /1 low stock/);

});

test('Assistant excludes internal cost price from product summaries', () => {

    const result = summarizeProduct(products[0]);

    assert.equal(
        Object.hasOwn(result, 'costPrice'),
        false
    );

    assert.equal(result.name, 'Wireless Keyboard');

});

// ==========================================
// AI recommendation validation tests
// ==========================================

test('Assistant accepts approved recommendation selections', () => {

    const recommendation = resolveRecommendation(
        'restocking',
        '1'
    );

    assert.equal(
        typeof recommendation,
        'string'
    );

    assert.match(
        recommendation,
        /Prioritize unavailable products/
    );

});

test('Assistant rejects hallucinated numerical answers', () => {

    const recommendation = resolveRecommendation(
        'inventory_value',
        'The inventory value is $11,026,590.20'
    );

    assert.equal(
        recommendation,
        null
    );

});

test('Assistant rejects invalid recommendation numbers', () => {

    assert.equal(
        resolveRecommendation('restocking', '41'),
        null
    );

});

test('Assistant rejects additional model-generated text', () => {

    assert.equal(
        resolveRecommendation(
            'restocking',
            '1. Order 500 units immediately'
        ),
        null
    );

});

test('Assistant handles missing model responses safely', () => {

    assert.equal(
        resolveRecommendation('restocking', null),
        null
    );

});

// ==========================================
// Currency and inventory accuracy tests
// ==========================================

test('Assistant preserves Sri Lankan rupee currency', () => {

    const product = summarizeProduct(
        products[0]
    );

    assert.equal(
        product.currency,
        'LKR'
    );

    assert.equal(
        product.price,
        3500
    );

    const summary = buildInventorySummary({

        intent: 'inventory_value',

        metrics: calculateInventoryMetrics(products)

    });

    assert.match(summary, /LKR/);

    assert.match(summary, /43,000/);

    assert.equal(
        summary.includes('$'),
        false
    );

});

test('Assistant preserves actual stock quantities and status', () => {

    const product = summarizeProduct(
        products[2]
    );

    assert.equal(product.quantity, 0);

    assert.equal(
        product.stockStatus,
        'Out of Stock'
    );

});

// ==========================================
// Recommendation eligibility tests
// ==========================================

test('Assistant avoids unnecessary recommendations when no products match', () => {

    assert.equal(

        shouldRecommend({

            intent: 'out_of_stock',

            totalMatches: 0,

            metrics: {
                totalProducts: 200,
                outOfStockCount: 0
            }

        }),

        false

    );

});
