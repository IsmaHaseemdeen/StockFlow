
const Product = require('../models/Product');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');

const editableFields = [
    'name',
    'sku',
    'category',
    'description',
    'supplier',
    'costPrice',
    'price',
    'quantity',
    'minimum',
    'unit'
];

function getProductData(body) {
    return Object.fromEntries(
        editableFields
            .filter(field => Object.hasOwn(body, field))
            .map(field => [field, body[field]])
    );
}

function isValidBody(body) {
    return (
        body &&
        typeof body === 'object' &&
        !Array.isArray(body)
    );
}

function handleError(res, error) {

    if (error.code === 11000) {
        return res.status(409).json({
            message: 'A product with this SKU already exists'
        });
    }

    if (
        error.name === 'ValidationError' ||
        error.name === 'CastError'
    ) {
        return res.status(400).json({
            message: error.message
        });
    }

    console.error(error.message);

    return res.status(500).json({
        message: 'Internal server error'
    });
}

// Validate category

async function isValidCategory(name) {

    if (
        typeof name !== 'string' ||
        !name.trim()
    ) {
        return false;
    }

    const category = await Category.exists({
        name: name.trim()
    });

    return Boolean(category);
}

// Validate supplier

async function isValidSupplier(
    name,
    existingSupplier = ''
) {

    if (typeof name !== 'string') {
        return false;
    }

    const supplierName = name.trim();

    if (!supplierName) {
        return true;
    }

    const supplier = await Supplier.findOne({
        name: supplierName
    });

    if (!supplier) {
        return false;
    }

    if (supplierName === existingSupplier) {
        return true;
    }

    return supplier.status === 'Active';
}

// GET all products

exports.getProducts = async (req, res) => {
    try {

        const products = await Product.find()
            .sort({ createdAt: -1 });

        res.status(200).json(products);

    } catch (error) {
        handleError(res, error);
    }
};

// GET single product

exports.getProductById = async (req, res) => {
    try {

        const product = await Product.findById(
            req.params.id
        );

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json(product);

    } catch (error) {
        handleError(res, error);
    }
};

// CREATE product

exports.createProduct = async (req, res) => {
    try {

        if (!isValidBody(req.body)) {
            return res.status(400).json({
                message: 'Invalid product data'
            });
        }

        const data = getProductData(req.body);

        if (!(await isValidCategory(data.category))) {
            return res.status(400).json({
                message: 'Please select a valid category'
            });
        }

        data.category = data.category.trim();

        if (Object.hasOwn(data, 'supplier')) {

            if (!(await isValidSupplier(data.supplier))) {
                return res.status(400).json({
                    message: 'Please select a valid active supplier'
                });
            }

            data.supplier = data.supplier.trim();
        }

        // Opening stock is allowed for new products

        if (!Object.hasOwn(data, 'quantity')) {
            data.quantity = 0;
        }

        if (
            !Number.isSafeInteger(data.quantity) ||
            data.quantity < 0
        ) {
            return res.status(400).json({
                message: 'Opening stock must be a non-negative whole number'
            });
        }

        const product = await Product.create(data);

        res.status(201).json(product);

    } catch (error) {
        handleError(res, error);
    }
};

// UPDATE existing product

exports.updateProduct = async (req, res) => {
    try {

        if (!isValidBody(req.body)) {
            return res.status(400).json({
                message: 'Invalid product data'
            });
        }

        // Prevent direct stock quantity updates

        if (Object.hasOwn(req.body, 'quantity')) {
            return res.status(400).json({
                message: 'Stock quantity cannot be updated directly. Use Stock Management.'
            });
        }

        const existingProduct = await Product.findById(
            req.params.id
        );

        if (!existingProduct) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        const data = getProductData(req.body);

        // Validate category

        if (Object.hasOwn(data, 'category')) {

            if (!(await isValidCategory(data.category))) {
                return res.status(400).json({
                    message: 'Please select a valid category'
                });
            }

            data.category = data.category.trim();
        }

        // Validate supplier

        if (Object.hasOwn(data, 'supplier')) {

            const validSupplier = await isValidSupplier(
                data.supplier,
                existingProduct.supplier
            );

            if (!validSupplier) {
                return res.status(400).json({
                    message: 'Please select a valid active supplier'
                });
            }

            data.supplier = data.supplier.trim();
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: data },
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json(product);

    } catch (error) {
        handleError(res, error);
    }
};

// DELETE product with zero stock

exports.deleteProduct = async (req, res) => {
    try {

        const product = await Product.findOneAndDelete({
            _id: req.params.id,
            quantity: 0
        });

        if (!product) {

            const exists = await Product.exists({
                _id: req.params.id
            });

            return res.status(exists ? 409 : 404).json({
                message: exists
                    ? 'Cannot delete a product with remaining stock'
                    : 'Product not found'
            });
        }

        res.status(200).json({
            message: 'Product deleted successfully'
        });

    } catch (error) {
        handleError(res, error);
    }
};
