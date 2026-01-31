const Product = require("../models/Product");
const fs = require("fs");
const path = require("path");

// ================= IMAGE URL HELPER =================
const getImageUrl = (req, filename) => {
    if (!filename) return "";
    return `${req.protocol}://${req.get("host")}/uploads/${filename}`;
};

// ================= CREATE PRODUCT =================
const createProduct = async(req, res) => {
    try {
        const { name, type, stock, mrp, price, brand, eligibility } = req.body;

        if (!name || name.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Product name is required",
            });
        }

        const productData = {
            name: name.trim(),
            type: type || "Foods",
            stock: stock !== undefined && stock !== null ? parseInt(stock, 10) : 0,
            mrp: mrp !== undefined && mrp !== null ? parseFloat(mrp) : 0,
            price: price !== undefined && price !== null ? parseFloat(price) : 0,
            brand: brand || "",
            eligibility: eligibility || "Yes",
            isActive: true,
            isPublished: false,
        };

        if (req.files && req.files.length > 0) {
            productData.images = req.files.map((file) => ({
                filename: file.filename,
                path: file.path,
                url: getImageUrl(req, file.filename),
            }));
        }

        const product = await Product.create(productData);

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Validation Error",
                errors: Object.values(error.errors).map((e) => e.message),
            });
        }

        res.status(500).json({
            success: false,
            message: "Error creating product",
        });
    }
};

// ================= GET ALL PRODUCTS =================
const getAllProducts = async(req, res) => {
    try {
        const {
            page = 1,
                limit = 100,
                sort = "-createdAt",
                search,
                type,
                published,
        } = req.query;

        const filter = {};

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { brand: { $regex: search, $options: "i" } },
                { type: { $regex: search, $options: "i" } },
            ];
        }

        if (type) filter.type = type;

        if (published === "true") {
            filter.isPublished = true;
            filter.isActive = true;
        }

        const products = await Product.find(filter)
            .sort(sort)
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit));

        const total = await Product.countDocuments(filter);

        res.json({
            success: true,
            count: products.length,
            total,
            pages: Math.ceil(total / Number(limit)),
            currentPage: Number(page),
            data: products,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching products",
        });
    }
};

// ================= GET PRODUCT BY ID =================
const getProductById = async(req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });
        }

        res.json({ success: true, data: product });
    } catch {
        res.status(400).json({
            success: false,
            message: "Invalid product ID",
        });
    }
};

// ================= UPDATE PRODUCT =================
const updateProduct = async(req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product)
            return res.status(404).json({ success: false, message: "Product not found" });

        const updateData = {};
        const fields = [
            "name",
            "type",
            "stock",
            "mrp",
            "price",
            "brand",
            "eligibility",
            "isActive",
            "isPublished",
        ];

        fields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] =
                    field === "name" && typeof req.body[field] === "string" ?
                    req.body[field].trim() :
                    req.body[field];
            }
        });

        if (req.files && req.files.length > 0) {
            const newImages = req.files.map((file) => ({
                filename: file.filename,
                path: file.path,
                url: getImageUrl(req, file.filename),
            }));
            updateData.images = [...product.images, ...newImages];
        }

        const updated = await Product.findByIdAndUpdate(
            req.params.id,
            updateData, { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: "Product updated successfully",
            data: updated,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error updating product",
        });
    }
};

// ================= DELETE PRODUCT =================
const deleteProduct = async(req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product)
            return res.status(404).json({ success: false, message: "Product not found" });

        if (product.images) {
            product.images.forEach((img) => {
                const filePath = path.resolve(img.path);
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            });
        }

        await Product.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: "Product deleted successfully",
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Error deleting product",
        });
    }
};

// ================= TOGGLE PUBLISH =================
const togglePublish = async(req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product)
            return res.status(404).json({ success: false, message: "Product not found" });

        product.isPublished = !product.isPublished;
        product.isActive = true;
        await product.save();

        res.json({
            success: true,
            message: "Product publish status updated",
            data: product,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Error updating publish status",
        });
    }
};

// ================= PRODUCT STATS =================
const getProductStats = async(req, res) => {
    try {
        const totalProducts = await Product.countDocuments();
        const publishedProducts = await Product.countDocuments({
            isPublished: true,
            isActive: true,
        });

        res.json({
            success: true,
            data: { totalProducts, publishedProducts },
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Error fetching stats",
        });
    }
};

module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    togglePublish,
    getProductStats,
};