const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const connectDB = require("../config/db");
const User = require("../models/User");

dotenv.config();

const seedAdmin = async () => {
    try {
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin environment variables are missing");
        }

        if (ADMIN_PASSWORD.length < 4) {
            throw new Error("Admin password must have at least 4 characters");
        }

        await connectDB();

        const email = ADMIN_EMAIL.trim().toLowerCase();
        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log("Admin already exists");
            return;
        }

        const passwordHash = await bcrypt.hash(
            ADMIN_PASSWORD,
            12
        );

        await User.create({
            name: ADMIN_NAME,
            email: email,
            passwordHash: passwordHash,
            role: "admin"
        });

        console.log("Admin created successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedAdmin();