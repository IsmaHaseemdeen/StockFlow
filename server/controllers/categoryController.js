
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');

function handleError(res, error) {
    if (error.code === 11000) {
        return res.status(409).json({
            message: 'Category already exists'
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

    res.status(500).json({
        message: 'Internal server error'
    });
}

// GET all categories with inventory statistics
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find()
            .sort({ name: 1 })
            .lean();

        const products = await Product.find().lean();

        const result = categories.map(category => {
            const relatedProducts = products.filter(
                product => product.category === category.name
            );

            return {
                ...category,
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

// CREATE category
exports.createCategory = async (req, res) => {
    try {
        const name = req.body.name?.trim();

        if (!name) {
            return res.status(400).json({
                message: 'Category name is required'
            });
        }

        const existing = await Category.findOne({
            name
        }).collation({
            locale: 'en',
            strength: 2
        });

        if (existing) {
            return res.status(409).json({
                message: 'Category already exists'
            });
        }

        const category = await Category.create({
            name,
            description: req.body.description || ''
        });

        res.status(201).json(category);

    } catch (error) {
        handleError(res, error);
    }
};

// UPDATE category and related product names
exports.updateCategory = async (req, res) => {
    try {
        const name = req.body.name?.trim();

        if (!name) {
            return res.status(400).json({
                message: 'Category name is required'
            });
        }

        let updatedCategory;

        await mongoose.connection.transaction(async session => {
            const category = await Category
                .findById(req.params.id)
                .session(session);

            if (!category) {
                const error = new Error('Category not found');
                error.status = 404;
                throw error;
            }

            const existing = await Category.findOne({
                name,
                _id: { $ne: category._id }
            }).collation({
                locale: 'en',
                strength: 2
            }).session(session);

            if (existing) {
                const error = new Error('Category already exists');
                error.status = 409;
                throw error;
            }

            const oldName = category.name;

            category.name = name;
            category.description = req.body.description || '';

            await category.save({ session });

            await Product.updateMany(
                { category: oldName },
                { $set: { category: name } },
                { session, runValidators: true }
            );

            updatedCategory = category;
        });

        res.status(200).json(updatedCategory);

    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({
                message: error.message
            });
        }

        handleError(res, error);
    }
};

// DELETE only unused categories
exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(
            req.params.id
        );

        if (!category) {
            return res.status(404).json({
                message: 'Category not found'
            });
        }

        const productCount = await Product.countDocuments({
            category: category.name
        });

        if (productCount > 0) {
            return res.status(409).json({
                message: 'Cannot delete a category containing products'
            });
        }

        await category.deleteOne();

        res.status(200).json({
            message: 'Category deleted successfully'
        });

    } catch (error) {
        handleError(res, error);
    }
};
