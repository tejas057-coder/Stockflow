const express = require("express");

const {createProduct,getProducts,getProductById,updateProduct,archiveProduct} = require("../controllers/productController");
const {protect,adminOnly} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getProducts);
router.post("/", protect, adminOnly, createProduct);
router.get("/:id", protect, getProductById);
router.patch("/:id", protect, adminOnly, updateProduct);

router.patch(
    "/:id/archive",
    protect,
    adminOnly,
    archiveProduct
);

module.exports = router;