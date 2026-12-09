const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    sku: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },

    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true
    },

    description: {
        type: String,
        trim: true,
        default: ""
    },

    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },

    quantityOnHand: {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isSafeInteger
    },

    reorderLevel: {
        type: Number,
        default: 10,
        min: 0,
        validate: Number.isSafeInteger
    },

    active: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);