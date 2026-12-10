const mongoose = require("mongoose");
const Category = require("../models/Category");

const createCategory = async (req, res) => {
    try {
        const { name, description = "" } = req.body || {};
        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 50 ||
            typeof description !== "string" ||
            description.length > 500
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid category details"
            });
        }

        const categoryName = name.trim();

        const existingCategory = await Category.findOne({
            name: categoryName
        }).collation({ locale: "en", strength: 2 });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        const category = await Category.create({
            name: categoryName,
            description
        });

        return res.status(201).json({
            success: true,
            message: "Category created successfully",
            category
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const getCategories = async (req, res) => {
    try {
        const categories = await Category.find({
            active: true
        }).sort({ name: 1 });

        return res.status(200).json({
            success: true,
            count: categories.length,
            categories
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                !name.trim() ||
                name.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category name"
                });
            }

            const existing = await Category.findOne({
                name: name.trim(),
                _id: { $ne: id }
            }).collation({ locale: "en", strength: 2 });

            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "Category already exists"
                });
            }

            category.name = name.trim();
        }

        if (description !== undefined) {
            if (
                typeof description !== "string" ||
                description.length > 500
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid description"
                });
            }

            category.description = description;
        }

        await category.save();

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    createCategory,
    getCategories,
    updateCategory
};