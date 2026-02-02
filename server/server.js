// server.js
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");
const multer = require("multer"); // ✅ REQUIRED
const connectDB = require("./config/db");

// Load environment variables
dotenv.config();

// Routes
const productRoutes = require("./routes/productRoutes");

// Init app
const app = express();

// ================= CORS =================
const allowedOrigins = [
    "http://localhost:3000",
    "https://orufy-frontend.onrender.com"
];

app.use(
    cors({
        origin: function(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error("Not allowed by CORS"));
            }
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

// ❌ REMOVE app.options('*', cors());

// ================= BODY PARSERS =================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ================= UPLOADS DIR =================
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log("📁 Created uploads directory:", uploadsDir);
}

app.use("/uploads", express.static(uploadsDir));

// ================= DB =================
connectDB();

// ================= ROUTES =================
app.use("/api/products", productRoutes);

// ================= ROOT =================
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Product Management API running",
    });
});

// ================= 404 HANDLER (FIXED) =================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `API endpoint not found: ${req.originalUrl}`,
    });
});

// ================= GLOBAL ERROR HANDLER =================
app.use((err, req, res, next) => {
    console.error("🚨 Global Error:", err);

    // Multer errors
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
});

// ================= START SERVER =================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log("=========================================");
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`✅ API: http://localhost:${PORT}/api/products`);
    console.log("=========================================");
});