// client/src/api/index.js
import axios from "axios";

// ================= BASE URL =================
const API_BASE_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

// ================= AXIOS INSTANCE =================
const api = axios.create({
    baseURL: API_BASE_URL + "/api",
    timeout: 30000,
});

// ================= REQUEST INTERCEPTOR =================
api.interceptors.request.use(
    function(config) {
        const token = localStorage.getItem("authToken");

        if (token) {
            config.headers.Authorization = "Bearer " + token;
        }

        // FormData ke liye browser ko Content-Type set karne do
        if (config.data instanceof FormData) {
            if (config.headers["Content-Type"]) {
                delete config.headers["Content-Type"];
            }
        } else {
            config.headers["Content-Type"] = "application/json";
        }

        console.log(
            "🔵 API Request:",
            config.method ? config.method.toUpperCase() : "",
            config.url
        );

        return config;
    },
    function(error) {
        console.error("🚨 Request Error:", error);
        return Promise.reject(error);
    }
);

// ================= RESPONSE INTERCEPTOR =================
api.interceptors.response.use(
    function(response) {
        // backend ka direct data return
        return response.data;
    },
    function(error) {
        let message = "Something went wrong";
        let status = 500;

        if (error.response && error.response.status) {
            status = error.response.status;
        }

        if (
            error.response &&
            error.response.data &&
            error.response.data.message
        ) {
            message = error.response.data.message;
        } else if (error.message) {
            message = error.message;
        }

        console.error("🚨 API Error:", {
            url: error.config && error.config.url,
            method: error.config && error.config.method,
            status: status,
            message: message,
        });

        return Promise.reject({
            success: false,
            status: status,
            message: message,
        });
    }
);

// ================= PRODUCT API =================
export const productAPI = {
    createProduct: function(productData) {
        const formData = new FormData();

        Object.keys(productData).forEach(function(key) {
            const value = productData[key];
            if (value === undefined || value === null) return;

            if (key === "images" && Array.isArray(value)) {
                value.forEach(function(file) {
                    if (file instanceof File) {
                        formData.append("images", file);
                    }
                });
            } else {
                formData.append(key, value);
            }
        });

        return api.post("/products", formData);
    },

    getAllProducts: function() {
        return api.get("/products");
    },

    getProductById: function(id) {
        if (!id) throw new Error("Product ID is required");
        return api.get("/products/" + id);
    },

    updateProduct: function(id, productData) {
        if (!id) throw new Error("Product ID is required");

        const formData = new FormData();

        Object.keys(productData).forEach(function(key) {
            const value = productData[key];
            if (value === undefined || value === null) return;

            if (key === "images" && Array.isArray(value)) {
                value.forEach(function(file) {
                    if (file instanceof File) {
                        formData.append("images", file);
                    }
                });
            } else {
                formData.append(key, value);
            }
        });

        return api.put("/products/" + id, formData);
    },

    deleteProduct: function(id) {
        if (!id) throw new Error("Product ID is required");
        return api.delete("/products/" + id);
    },
};

// ================= AUTH API =================
export const authAPI = {
    login: function(email, password) {
        return api.post("/auth/login", {
            email: email,
            password: password,
        });
    },

    verifyOTP: function(email, otp) {
        return api.post("/auth/verify-otp", {
            email: email,
            otp: otp,
        });
    },

    logout: function() {
        return api.post("/auth/logout");
    },
};

// ================= HEALTH API =================
export const healthAPI = {
    check: function() {
        return api.get("/health");
    },
};

export default api;