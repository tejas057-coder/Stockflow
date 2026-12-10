const mongoose = require("mongoose");
const Product = require("../models/Product");
const StockMovement = require("../models/StockMovement");

// Custom error helper
const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const recordStockMovement = async ({
    productId,
    movementType,
    quantity,
    reason = "",
    reference = "",
    movementDate = new Date(),
    performedBy
}) => {

    // Validate product ID
    if (!mongoose.isValidObjectId(productId)) {
        throw createError("Invalid product ID", 400);
    }

    // Validate movement type
    if (!["IN", "OUT", "ADJUSTMENT"].includes(movementType)) {
        throw createError("Invalid movement type", 400);
    }

    // Validate quantity
    if (!Number.isSafeInteger(quantity) || quantity === 0) {
        throw createError("Invalid quantity", 400);
    }

    if (movementType !== "ADJUSTMENT" && quantity < 0) {
        throw createError("Quantity must be positive", 400);
    }

    // Reason is compulsory for adjustment
    if (typeof reason !== "string" || reason.length > 500) {
        throw createError("Invalid reason", 400);
    }

    if (movementType === "ADJUSTMENT" && !reason.trim()) {
        throw createError("Adjustment reason is required", 400);
    }

    if (typeof reference !== "string" || reference.length > 100) {
        throw createError("Invalid reference", 400);
    }

    const session = await mongoose.startSession();

    let result;

    try {
        await session.withTransaction(async () => {

            // Find active product
            const product = await Product.findOne({
                _id: productId,
                active: true
            }).session(session);

            if (!product) {
                throw createError(
                    "Active product not found", 404
                );
            }

            const previousQuantity = product.quantityOnHand;

            let newQuantity;

            // Calculate new stock
            if (movementType === "IN") {
                newQuantity = previousQuantity + quantity;

            } else if (movementType === "OUT") {
                newQuantity = previousQuantity - quantity;

            } else {
                newQuantity = previousQuantity + quantity;
            }

            // Prevent negative or invalid stock
            if (newQuantity < 0) {
                throw createError("Insufficient stock", 400);
            }

            if (!Number.isSafeInteger(newQuantity)) {
                throw createError("Stock quantity limit exceeded", 400);
            }

            // Update product quantity
            product.quantityOnHand = newQuantity;

            await product.save({ session });

            // Create movement history
            const movements = await StockMovement.create([{
                productId,
                movementType,
                quantity,
                previousQuantity,
                newQuantity,
                reason: reason.trim(),
                reference: reference.trim(),
                movementDate,
                performedBy
            }], { session });

            result = {
                product,
                movement: movements[0]
            };
        });

        return result;

    } finally {
        await session.endSession();
    }
};

module.exports = { recordStockMovement };