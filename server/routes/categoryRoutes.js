const express = require("express");
const {createCategory,getCategories,updateCategory} = require("../controllers/categoryController");
const {protect,adminOnly} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getCategories);
router.post("/", protect, adminOnly, createCategory);
router.patch("/:id", protect, adminOnly, updateCategory);

module.exports = router;