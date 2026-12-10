const express = require("express");

const {stockIn,stockOut,stockAdjustment,getMovements} = require("../controllers/stockController");
const {protect,adminOnly} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/in", protect, stockIn);
router.post("/out", protect, stockOut);
router.post("/adjustment", protect, adminOnly, stockAdjustment);
router.get("/", protect, getMovements);

module.exports = router;