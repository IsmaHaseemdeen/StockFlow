
const mongoose = require('mongoose');
const Supplier = require('../models/Supplier');
const Product = require('../models/Product');

const allowedFields = [
    'name',
    'contactPerson',
    'email',
    'phone',
    'address',
    'city',
    'description',
    'status'
];

function getSupplierData(body) {
    return Object.fromEntries(
        allowedFields
            .filter(field => Object.hasOwn(body, field))
            .map(field => [field, body[field]])
    );
}

function handleError(res, error) {

    if (error.status) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            message: 'Supplier already exists'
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

// GET all suppliers

exports.getSuppliers = async (req, res) => {
    try {
        const suppliers = await Supplier.find()
            .sort({ name: 1 })
            .lean();

        const products = await Product.find().lean();

        const result = suppliers.map(supplier => {

            const relatedProducts = products.filter(
                product => product.supplier === supplier.name
            );

            return {
                ...supplier,

                productCount: relatedProducts.length,

                totalUnits: relatedProducts.reduce(
                    (sum, product) => sum + product.quantity,
                    0
                ),

                inventoryValue: relatedProducts.reduce(
                    (sum, product) =>
                        sum + product.costPrice * product.quantity,
                    0
                )
            };
        });

        res.status(200).json(result);

    } catch (error) {
        handleError(res, error);
    }
};

// CREATE supplier

exports.createSupplier = async (req, res) => {
    try {
        const data = getSupplierData(req.body || {});

        if (typeof data.name !== 'string' || !data.name.trim()) {
            return res.status(400).json({
                message: 'Supplier name is required'
            });
        }

        data.name = data.name.trim();

        const existing = await Supplier.findOne({
            name: data.name
        }).collation({
            locale: 'en',
            strength: 2
        });

        if (existing) {
            return res.status(409).json({
                message: 'Supplier already exists'
            });
        }

        const supplier = await Supplier.create(data);

        res.status(201).json(supplier);

    } catch (error) {
        handleError(res, error);
    }
};

// UPDATE supplier and associated products

exports.updateSupplier = async (req, res) => {
    try {
        const data = getSupplierData(req.body || {});

        let updatedSupplier;

        await mongoose.connection.transaction(async session => {

            const supplier = await Supplier.findById(
                req.params.id
            ).session(session);

            if (!supplier) {
                const error = new Error('Supplier not found');
                error.status = 404;
                throw error;
            }

            const oldName = supplier.name;

            if (Object.hasOwn(data, 'name')) {

                if (
                    typeof data.name !== 'string' ||
                    !data.name.trim()
                ) {
                    const error = new Error(
                        'Supplier name is required'
                    );

                    error.status = 400;
                    throw error;
                }

                data.name = data.name.trim();

                const existing = await Supplier.findOne({
                    name: data.name,
                    _id: { $ne: supplier._id }
                }).collation({
                    locale: 'en',
                    strength: 2
                }).session(session);

                if (existing) {
                    const error = new Error(
                        'Supplier already exists'
                    );

                    error.status = 409;
                    throw error;
                }
            }

            supplier.set(data);

            await supplier.save({ session });

            if (oldName !== supplier.name) {

                await Product.updateMany(
                    { supplier: oldName },
                    { $set: { supplier: supplier.name } },
                    { session, runValidators: true }
                );
            }

            updatedSupplier = supplier;
        });

        res.status(200).json(updatedSupplier);

    } catch (error) {
        handleError(res, error);
    }
};

// DELETE unused supplier

exports.deleteSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findById(
            req.params.id
        );

        if (!supplier) {
            return res.status(404).json({
                message: 'Supplier not found'
            });
        }

        const productCount = await Product.countDocuments({
            supplier: supplier.name
        });

        if (productCount > 0) {
            return res.status(409).json({
                message: 'Cannot delete a supplier associated with products'
            });
        }

        await supplier.deleteOne();

        res.status(200).json({
            message: 'Supplier deleted successfully'
        });

    } catch (error) {
        handleError(res, error);
    }
};
