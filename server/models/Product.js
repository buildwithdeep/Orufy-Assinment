// models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Product name is required"],
        trim: true,
        minlength: [2, "Product name must be at least 2 characters"],
        maxlength: [200, "Product name cannot exceed 200 characters"],
        index: true,
    },

    type: {
        type: String,
        required: [true, "Product type is required"],
        enum: {
            values: ["Foods", "Electronics", "Clothes", "Beauty Products", "Others"],
            message: "{VALUE} is not a valid product type",
        },
        default: "Foods",
    },

    stock: {
        type: Number,
        required: [true, "Stock quantity is required"],
        default: 0,
        min: [0, "Stock cannot be negative"],
        validate: {
            validator: Number.isInteger,
            message: "Stock must be an integer",
        },
    },

    mrp: {
        type: Number,
        required: [true, "MRP is required"],
        min: [0, "MRP cannot be negative"],
    },

    price: {
        type: Number,
        required: [true, "Selling price is required"],
        min: [0, "Price cannot be negative"],
        validate: {
            validator: function(value) {
                // ✅ explicit check
                if (this.mrp !== undefined && this.mrp !== null) {
                    return value <= this.mrp;
                }
                return true;
            },
            message: "Selling price cannot be greater than MRP",
        },
    },

    brand: {
        type: String,
        trim: true,
        maxlength: [100, "Brand name cannot exceed 100 characters"],
        default: "",
    },

    eligibility: {
        type: String,
        enum: ["Yes", "No"],
        default: "Yes",
    },

    images: [{
        filename: { type: String, required: true },
        path: { type: String, required: true },
        url: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
    }, ],

    isActive: {
        type: Boolean,
        default: true,
    },

    isPublished: {
        type: Boolean,
        default: false,
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

// ================= INDEXES =================
productSchema.index({ name: "text", brand: "text", type: 1 });
productSchema.index({ isActive: 1, isPublished: 1 });
productSchema.index({ createdAt: -1 });

// ================= VIRTUALS =================
productSchema.virtual("discountPercentage").get(function() {
    if (!this.mrp || !this.price || this.mrp <= 0) return 0;
    return Math.round(((this.mrp - this.price) / this.mrp) * 100);
});

// ================= STATICS =================
productSchema.statics.getPublished = function() {
    return this.find({ isActive: true, isPublished: true });
};

productSchema.statics.search = function(query) {
    return this.find({
        $or: [
            { name: { $regex: query, $options: "i" } },
            { brand: { $regex: query, $options: "i" } },
            { type: { $regex: query, $options: "i" } },
        ],
    });
};

module.exports = mongoose.model("Product", productSchema);