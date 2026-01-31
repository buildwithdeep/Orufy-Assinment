// config/db.js
const mongoose = require("mongoose");

const connectDB = async() => {
    try {
        const connectionString =
            process.env.MONGODB_URI ||
            "mongodb://localhost:27017/product_management";

        console.log(
            `🔗 Connecting to MongoDB: ${connectionString.replace(
        /\/\/[^:]+:[^@]+@/,
        "//***:***@"
      )}`
        );

        const conn = await mongoose.connect(connectionString, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        console.log(`📊 Database: ${conn.connection.name}`);

        // Connection events (attach once)
        mongoose.connection.once("connected", () => {
            console.log("✅ Mongoose connected to DB");
        });

        mongoose.connection.on("error", (err) => {
            console.error("❌ Mongoose connection error:", err);
        });

        mongoose.connection.on("disconnected", () => {
            console.log("⚠️ Mongoose disconnected from DB");
        });

        return conn;
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        console.error("💡 Please ensure:");
        console.error("   1. MongoDB is running");
        console.error("   2. MONGODB_URI in .env is correct");

        process.exit(1);
    }
};

// Graceful shutdown (GLOBAL – once)
process.on("SIGINT", async() => {
    await mongoose.connection.close();
    console.log("👋 MongoDB connection closed (SIGINT)");
    process.exit(0);
});

module.exports = connectDB;