const express = require("express");
const { login } = require("../controllers/authController");
const {protect, adminOnly} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/login", login);

router.get("/me", protect, (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
});

router.get("/admin", protect, adminOnly, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Admin access granted"
    });
});

module.exports = router;