const mongoose = require("mongoose");

const Product = require("../models/Product");
const Category = require("../models/Category");
const StockMovement = require("../models/StockMovement");

const validText = (value, maxLength) => {
    return typeof value === "string" &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength;
};

const validQuantity = (value) => {
    return Number.isSafeInteger(value) && value >= 0;
};

const validPrice = (value) => {
    return typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0;
};

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const handleError = (res, error) => {
    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Product SKU already exists"
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Invalid product details"
        });
    }

    console.error(error.message);

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};





const createProduct = async (req, res) => {
    try {
        const {
            name,
            sku,
            categoryId,
            description = "",
            unitPrice,
            quantityOnHand = 0,
            reorderLevel = 10,
            active = true
        } = req.body || {};


        if (
            !validText(name, 150) ||
            !validText(sku, 50) ||
            !mongoose.isValidObjectId(categoryId) ||
            !validPrice(unitPrice) ||
            !validQuantity(quantityOnHand) || !validQuantity(reorderLevel) ||
            typeof description !== "string" ||
            description.length > 1000 ||
            typeof active !== "boolean"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product details"
            });
        }

        // Check category exists
        const category = await Category.findOne({
            _id: categoryId,
            active: true
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Active category not found"
            });
        }

        const normalizedSku = sku.trim().toUpperCase();

        // Check duplicate SKU
        const existingProduct = await Product.findOne({
            sku: normalizedSku
        });

        if (existingProduct) {
            return res.status(409).json({
                success: false,
                message: "Product SKU already exists"
            });
        }

        // Create product and opening stock together
        let product;

        const session = await mongoose.startSession();

        try {
            await session.withTransaction(async () => {

                const products = await Product.create([{
                    name: name.trim(),
                    sku: normalizedSku,
                    categoryId,
                    description,
                    unitPrice,
                    quantityOnHand,
                    reorderLevel,
                    active
                }], { session });

                product = products[0];

                // Record opening stock
                if (quantityOnHand > 0) {
                    await StockMovement.create([{
                        productId: product._id,
                        movementType: "IN",
                        quantity: quantityOnHand,
                        previousQuantity: 0,
                        newQuantity: quantityOnHand,
                        reason: "Opening stock",
                        performedBy: req.user._id
                    }], { session });
                }
            });

        } finally {
            await session.endSession();
        }

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        });

    } catch (error) {
        return handleError(res, error);
    }
};




const getProducts = async (req, res) => {
    try {
        const {
            search,
            category,
            status,
            active = "true"
        } = req.query;

        const filter = {};

        // Active or archived products
        if (active === "true") {
            filter.active = true;

        } else if (active === "false") {
            filter.active = false;

        } else if (active !== "all") {
            return res.status(400).json({
                success: false,
                message: "Invalid active filter"
            });
        }

        // Search by product name or SKU
        if (search !== undefined) {
            if (typeof search !== "string" ||
                search.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid search value"
                });
            }

            const keyword = escapeRegex(search.trim());

            filter.$or = [
                {
                    name: {
                        $regex: keyword,
                        $options: "i"
                    }
                },
                {
                    sku: {
                        $regex: keyword,
                        $options: "i"
                    }
                }
            ];
        }

        // Filter by category
        if (category !== undefined) {
            if (!mongoose.isValidObjectId(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            }

            filter.categoryId = category;
        }



        // Filter by stock status
        if (status === "out-of-stock") {
            filter.quantityOnHand = 0;
        } else if (status === "low-stock") {
            filter.$expr = {
                $lte: [
                    "$quantityOnHand",
                    "$reorderLevel"
                ]
            };
        } else if (status === "in-stock") {
            filter.$expr = {
                $gt: [
                    "$quantityOnHand",
                    "$reorderLevel"
                ]
            };
        } else if (status && status !== "all") {
            return res.status(400).json({
                success: false,
                message: "Invalid stock status"
            });
        }


        const products = await Product.find(filter)
            .populate("categoryId", "name")
            .sort({ createdAt: -1 })
            .lean();

        const result = products.map((product) => ({
            ...product,

            stockStatus:
                product.quantityOnHand === 0
                    ? "out-of-stock"
                    : product.quantityOnHand <= product.reorderLevel
                        ? "low-stock"
                        : "in-stock"
        }));

        return res.status(200).json({
            success: true,
            count: result.length,
            products: result
        });

    } catch (error) {
        return handleError(res, error);
    }
};




const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(id).populate("categoryId", "name");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        return handleError(res, error);
    }
};





const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const body = req.body || {};

        // Quantity must change through stock movements
        if ("quantityOnHand" in body) {
            return res.status(400).json({
                success: false,
                message: "Use stock movement to change quantity"
            });
        }

        const updates = {};

        if (body.name !== undefined) {
            if (!validText(body.name, 150)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product name"
                });
            }

            updates.name = body.name.trim();
        }

        if (body.sku !== undefined) {
            if (!validText(body.sku, 50)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid SKU"
                });
            }

            updates.sku = body.sku.trim().toUpperCase();
        }

        if (body.categoryId !== undefined) {
            if (!mongoose.isValidObjectId(body.categoryId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            }

            const category = await Category.findOne({
                _id: body.categoryId,
                active: true
            });

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found"
                });
            }

            updates.categoryId = body.categoryId;
        }

        if (body.unitPrice !== undefined) {
            if (!validPrice(body.unitPrice)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid unit price"
                });
            }

            updates.unitPrice = body.unitPrice;
        }

        if (body.reorderLevel !== undefined) {
            if (!validQuantity(body.reorderLevel)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid reorder level"
                });
            }

            updates.reorderLevel = body.reorderLevel;
        }

        if (body.description !== undefined) {
            if (
                typeof body.description !== "string" ||
                body.description.length > 1000
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid description"
                });
            }

            updates.description = body.description;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields to update"
            });
        }

        const product = await Product.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        return handleError(res, error);
    }
};






const archiveProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findByIdAndUpdate(
            id,
            { $set: { active: false } },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product archived successfully",
            product
        });

    } catch (error) {
        return handleError(res, error);
    }
};






module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    archiveProduct
};