const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    movementType: {
        type: String,
        enum: ["IN", "OUT", "ADJUSTMENT"],
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        validate: Number.isSafeInteger
    },

    previousQuantity: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger
    },

    newQuantity: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger
    },

    reason: {
        type: String,
        trim: true,
        default: "",
        required: function () {
            return this.movementType === "ADJUSTMENT";
        }
    },

    reference: {
        type: String,
        default: ""
    },

    performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    movementDate: {
        type: Date,
        default: Date.now
    }

}, { timestamps: true });

module.exports = mongoose.model(
    "StockMovement",
    stockMovementSchema
);