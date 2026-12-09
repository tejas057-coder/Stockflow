const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const connec = await mongoose.connect(
            process.env.MONGO_URI
        );
        console.log(`MongoDB Connected: ${connec.connection.host}`);

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;