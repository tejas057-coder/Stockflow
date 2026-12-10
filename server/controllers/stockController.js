const mongoose = require("mongoose");
const StockMovement = require("../models/StockMovement");

const {recordStockMovement} = require("../services/stockService");

// Common error handler
const handleError = (res, error) => {

    if (error.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Invalid movement details"
        });
    }

    console.error(error.message);

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

// Common movement handler
const handleMovement = async (
    req, res, movementType
) => {
    try {
        const {
            productId,
            quantity,
            reason = "",
            reference = "",
            movementDate
        } = req.body || {};

        let date = new Date();

        if (movementDate !== undefined) {

            if (typeof movementDate !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid movement date"
                });
            }

            date = new Date(movementDate);

            if (Number.isNaN(date.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid movement date"
                });
            }
        }

        const result = await recordStockMovement({
            productId,
            movementType,
            quantity,
            reason,
            reference,
            movementDate: date,
            performedBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Stock movement recorded successfully",
            product: result.product,
            movement: result.movement
        });

    } catch (error) {
        return handleError(res, error);
    }
};

// Stock In
const stockIn = async (req, res) => {
    return handleMovement(req, res, "IN");
};

// Stock Out
const stockOut = async (req, res) => {
    return handleMovement(req, res, "OUT");
};

// Stock Adjustment
const stockAdjustment = async (req, res) => {
    return handleMovement(req, res, "ADJUSTMENT");
};

// Movement History
const getMovements = async (req, res) => {
    try {
        const {
            productId,
            type,
            from,
            to
        } = req.query;

        const filter = {};

        // Product filter
        if (productId !== undefined) {

            if (!mongoose.isValidObjectId(productId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID"
                });
            }

            filter.productId = productId;
        }

        // Movement type filter
        if (type !== undefined && type !== "all") {

            if (!["IN", "OUT", "ADJUSTMENT"].includes(type)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid movement type"
                });
            }

            filter.movementType = type;
        }

        // Date range filter
        if (from !== undefined || to !== undefined) {

            filter.movementDate = {};

            if (from !== undefined) {

                const startDate = new Date(from);

                if (
                    typeof from !== "string" ||
                    Number.isNaN(startDate.getTime())
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid start date"
                    });
                }

                filter.movementDate.$gte = startDate;
            }

            if (to !== undefined) {

                const endDate = new Date(to);

                if (
                    typeof to !== "string" ||
                    Number.isNaN(endDate.getTime())
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid end date"
                    });
                }

                // Include complete day for date-only input
                if (/^\d{4}-\d{2}-\d{2}$/.test(to)) {
                    endDate.setUTCHours(23, 59, 59, 999);
                }

                filter.movementDate.$lte = endDate;
            }

            if (
                filter.movementDate.$gte &&
                filter.movementDate.$lte &&
                filter.movementDate.$gte >
                filter.movementDate.$lte
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date range"
                });
            }
        }

        const movements = await StockMovement.find(filter)
            .populate("productId", "name sku active")
            .populate("performedBy", "name email")
            .sort({ movementDate: -1, createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: movements.length,
            movements
        });

    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = {
    stockIn,
    stockOut,
    stockAdjustment,
    getMovements
};