const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

// Database
const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const stockRoutes = require("./routes/stockRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5501" || "https://stockflow-client-henna.vercel.app"
}));

app.use(express.json());

// Health check
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "StockFlow API is running"
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/stock-movements", stockRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.message);

    const status =
        err.type === "entity.parse.failed" ? 400 : 500;

    res.status(status).json({
        success: false,
        message: status === 400
            ? "Invalid JSON request"
            : "Internal server error"
    });
});

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {

    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is missing");
        process.exit(1);
    }

    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();