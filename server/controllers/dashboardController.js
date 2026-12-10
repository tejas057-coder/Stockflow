const Product = require("../models/Product");
const Category = require("../models/Category");
const StockMovement = require("../models/StockMovement");

const getDashboardSummary = async (req, res) => {
    try {
        const [
            summary,
            totalCategories,
            lowStockProducts,
            recentMovements
        ] = await Promise.all([

            // Inventory statistics
            Product.aggregate([
                {
                    $match: { active: true }
                },
                {
                    $group: {
                        _id: null,

                        totalProducts: { $sum: 1 },

                        totalStockUnits: {
                            $sum: "$quantityOnHand"
                        },

                        totalInventoryValue: {
                            $sum: {
                                $multiply: [
                                    "$quantityOnHand",
                                    "$unitPrice"
                                ]
                            }
                        },

                        lowStockCount: {
                            $sum: {
                                $cond: [
                                    {
                                        $lte: [
                                            "$quantityOnHand",
                                            "$reorderLevel"
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },

                        outOfStockCount: {
                            $sum: {
                                $cond: [
                                    {
                                        $eq: [
                                            "$quantityOnHand",
                                            0
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                }
            ]),

            // Total active categories
            Category.countDocuments({
                active: true
            }),

            // Low stock products
            Product.find({
                active: true,
                $expr: {
                    $lte: [
                        "$quantityOnHand",
                        "$reorderLevel"
                    ]
                }
            })
                .populate("categoryId", "name")
                .sort({ quantityOnHand: 1 })
                .limit(10)
                .lean(),

            // Recent stock movements
            StockMovement.find()
                .populate("productId", "name sku")
                .populate("performedBy", "name")
                .sort({ createdAt: -1 })
                .limit(10)
                .lean()
        ]);

        const stats = summary[0] || {
            totalProducts: 0,
            totalStockUnits: 0,
            totalInventoryValue: 0,
            lowStockCount: 0,
            outOfStockCount: 0
        };

        return res.status(200).json({
            success: true,

            summary: {
                totalProducts: stats.totalProducts,
                totalCategories,
                totalStockUnits: stats.totalStockUnits,

                totalInventoryValue: Number(
                    stats.totalInventoryValue.toFixed(2)
                ),

                lowStockCount: stats.lowStockCount,
                outOfStockCount: stats.outOfStockCount
            },

            lowStockProducts,
            recentMovements
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = { getDashboardSummary };