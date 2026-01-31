// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Package, Home } from 'lucide-react';
import { productAPI } from '../api';
import ProductModal from '../components/ProductModal';
import DeleteModal from '../components/DeleteModal';
import Toast from '../components/Toast';

const Dashboard = () => {
    const [products, setProducts] = useState([]);
    const [activePage, setActivePage] = useState('products');
    const [activeTab, setActiveTab] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch products from backend
    const fetchProducts = async () => {
        setLoading(true);
        try {
            console.log('🔄 Fetching products...');
            const response = await productAPI.getAllProducts();

            if (response.success) {
                const productsData = response.data.data || response.data || [];
                console.log(`✅ Fetched ${productsData.length} products`);
                setProducts(productsData);
            } else {
                throw new Error(response.message || 'Failed to fetch products');
            }
        } catch (err) {
            console.error('🚨 Error fetching products:', err);
            showToast(err.message || "Failed to fetch products", "error");
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchProducts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Show toast notification
    const showToast = (msg, type = 'success') => {
        setToast({ show: true, message: msg, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
    };

    // Handle publish/unpublish toggle
    const handlePublishToggle = async (id) => {
        try {
            const product = products.find(p => p._id === id);
            if (!product) return;

            const currentStatus = product.isActive !== false; // Default to true if undefined
            const newStatus = !currentStatus;

            console.log(`🔄 Toggling product ${id} status from ${currentStatus} to ${newStatus}`);

            // Using updateProduct API to toggle isActive
            const response = await productAPI.updateProduct(id, {
                isActive: newStatus
            });

            if (response.success) {
                // Update local state
                setProducts(prev => prev.map(p =>
                    p._id === id ? { ...p, isActive: newStatus } : p
                ));

                showToast(
                    newStatus ? "Product Published Successfully!" : "Product Unpublished Successfully!"
                );
            }
        } catch (err) {
            console.error('🚨 Error toggling product status:', err);
            showToast(err.message || "Status update failed", "error");
        }
    };

    // Add product button handler - ONLY ON PRODUCTS PAGE
    const handleAddProduct = () => {
        if (activePage === 'products') {
            setSelectedProduct(null);
            setIsModalOpen(true);
        }
    };

    // Filter products based on active tab and search
    const filteredProducts = products.filter(product => {
        // Filter by tab
        let tabFilter = true;
        if (activeTab === 'Published') {
            tabFilter = product.isActive !== false;
        } else if (activeTab === 'Unpublished') {
            tabFilter = product.isActive === false;
        }

        // Filter by search query
        const searchFilter = searchQuery === '' ||
            product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (product.brand && product.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (product.type && product.type.toLowerCase().includes(searchQuery.toLowerCase()));

        return tabFilter && searchFilter;
    });

    // Handle product delete
    const handleDeleteConfirm = async () => {
        if (!selectedProduct) return;

        try {
            console.log(`🗑️ Deleting product: ${selectedProduct._id}`);
            const response = await productAPI.deleteProduct(selectedProduct._id);

            if (response.success) {
                // Remove from local state
                setProducts(prev => prev.filter(p => p._id !== selectedProduct._id));
                setIsDeleteOpen(false);
                setSelectedProduct(null);
                showToast("Product Deleted Successfully!", "error");
            }
        } catch (err) {
            console.error('🚨 Error deleting product:', err);
            showToast(err.message || "Delete failed", "error");
        }
    };

    return (
        <div className="flex h-screen bg-white font-sans">

            {/* --- LEFT SIDEBAR (BLACK COLOR) --- */}
            <div className="w-64 bg-gradient-to-b from-[#0F1220] to-[#0B0E1A] text-white flex flex-col">
                {/* Logo with Orange infinity icon */}
                <div className="p-6 border-b border-gray-800">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold tracking-tight">Productr</h1>
                            {/* Orange Infinity Icon */}
                            <div className="text-orange-500">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                    <path d="M12 2C15.31 2 18 4.69 18 8C18 11.31 15.31 14 12 14C8.69 14 6 11.31 6 8C6 4.69 8.69 2 12 2Z" fill="#FF6B35" />
                                    <path d="M12 22C8.69 22 6 19.31 6 16C6 12.69 8.69 10 12 10C15.31 10 18 12.69 18 16C18 19.31 15.31 22 12 22Z" fill="#FF6B35" />
                                    <path d="M8 12C8 9.79 9.79 8 12 8C14.21 8 16 9.79 16 12C16 14.21 14.21 16 12 16C9.79 16 8 14.21 8 12Z" fill="white" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search Bar - SIDEBAR ME */}
                <div className="px-4 py-3">
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                            🔍
                        </span>
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg py-2 pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-gray-600 placeholder-gray-500"
                        />
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4">
                    <div className="space-y-2">
                        <button
                            onClick={() => setActivePage('home')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activePage === 'home'
                                    ? 'bg-gradient-to-r from-[#2A2F45] to-[#1F2437] text-white'
                                    : 'text-gray-400 hover:bg-[#1F2437] hover:text-white'
                                }`}
                        >

                            <span>🏠</span>
                            <span>Home</span>
                        </button>

                        <button
                            onClick={() => setActivePage('products')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activePage === 'products'
                                ? 'bg-gradient-to-r from-[#2A2F45] to-[#1F2437] text-white'
                                : 'text-gray-400 hover:bg-[#1F2437] hover:text-white'
                                }`}
                        >
                            <span>🛍️</span>
                            <span>Products</span>
                        </button>
                    </div>
                </nav>

                {/* Footer/User */}
                <div className="p-4 border-t border-gray-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center font-bold">
                            S
                        </div>
                        <div className="flex-1">
                            <p className="font-semibold">Sisyphus</p>
                            <p className="text-xs text-gray-400">Admin</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MAIN CONTENT AREA --- */}
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* --- TOP HEADER --- */}
                <div className="bg-gradient-to-r from-[#FFF6F0] to-white px-6 py-2">
                    <div className="flex items-center justify-between gap-6">

                        {/* Left - Title */}
                        <h1 className="flex items-center gap-2 text-sm font-medium text-gray-700">
                            {activePage === 'home' ? (
                                <Home size={15} className="text-gray-400" />
                            ) : (
                                <Package size={15} className="text-gray-400" />
                            )}
                            {activePage === 'home' ? 'Home' : 'Products'}
                        </h1>

                        {/* Right - Search Bar */}
                        <div className="relative w-[280px]">
                            <input
                                type="text"
                                placeholder="Search Services, Products"
                                className="w-full rounded-lg border border-gray-200 bg-white py-1.5 pl-9 pr-3 text-sm text-gray-700 outline-none focus:ring-1 focus:ring-blue-500"
                            />
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                                🔍
                            </span>
                        </div>
                    </div>
                </div>



                {/* --- MAIN CONTENT --- */}
                <div className="flex-1 overflow-y-auto p-8">
                    {activePage === 'home' ? (
                        /* HOME PAGE VIEW - VIEW ONLY */
                        <div>
                            {/* Tabs */}
                            <div className="flex gap-8 border-b border-gray-100 mb-8">
                                {['Published', 'Unpublished'].map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`pb-4 px-1 text-sm font-bold transition-all relative ${activeTab === tab
                                            ? 'text-blue-600'
                                            : 'text-gray-400 hover:text-gray-600'
                                            }`}
                                    >
                                        {tab}
                                        {activeTab === tab && (
                                            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-500"></div>
                                        )}
                                    </button>
                                ))}
                            </div>

                            {/* Loading State */}
                            {loading ? (
                                <div className="flex justify-center items-center h-[60vh]">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                </div>
                            ) : filteredProducts.length === 0 ? (
                                /* Empty State */
                                <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                                    <div className="w-24 h-24 bg-gray-100 rounded-3xl flex items-center justify-center mb-6">
                                        <span className="text-3xl">📦</span>
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                        No {activeTab} Products
                                    </h2>
                                    <p className="text-gray-500 mb-6">
                                        Your {activeTab.toLowerCase()} products will appear here
                                    </p>
                                    <p className="text-gray-400 text-sm">
                                        {searchQuery ? 'Try a different search' : 'Switch to Products tab to add products'}
                                    </p>
                                </div>
                            ) : (
                                /* Products Grid */
                                <ProductGrid
                                    products={filteredProducts}
                                    onPublish={handlePublishToggle}
                                    onEdit={(p) => { setSelectedProduct(p); setIsModalOpen(true); }}
                                    onDelete={(p) => { setSelectedProduct(p); setIsDeleteOpen(true); }}
                                />
                            )}
                        </div>
                    ) : (
                        /* PRODUCTS PAGE VIEW - WITH ADD BUTTON */
                        <div>
                            {loading ? (
                                <div className="flex justify-center items-center h-[70vh]">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                </div>
                            ) : products.length === 0 ? (
                                /* Empty Products State - WITH ADD BUTTON */
                                <div className="flex flex-col items-center justify-center h-[70vh] text-center">
                                    <div className="w-32 h-32 bg-gradient-to-br from-blue-50 to-blue-100 rounded-[40px] flex items-center justify-center mb-8 shadow-inner">
                                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" className="text-blue-600">
                                            <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2.5" />
                                            <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2.5" />
                                            <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2.5" />
                                            <path d="M14 17.5H21M17.5 14V21" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                        </svg>
                                    </div>
                                    <h2 className="text-3xl font-bold text-gray-800 mb-4">
                                        Feels a little empty over here...
                                    </h2>
                                    <p className="text-gray-500 mb-8 max-w-md">
                                        You can create products without connecting store.
                                        You can add products to store anytime.
                                    </p>
                                    <button
                                        onClick={handleAddProduct}
                                        className="bg-[#0017E5] text-white px-8 py-3.5 rounded-xl font-bold shadow-lg hover:scale-105 transition-all"
                                    >
                                        Add your Products
                                    </button>
                                </div>
                            ) : (
                                /* Products List with Header - WITH ADD BUTTON */
                                <div>
                                    <div className="flex justify-between items-center mb-8">
                                        <div>
                                            <h1 className="text-2xl font-bold text-gray-900">Products</h1>
                                            <p className="text-gray-500 text-sm mt-1">

                                            </p>
                                        </div>
                                        <button
                                            onClick={handleAddProduct}
                                            className="flex items-center gap-2 text-black px-5 py-2.5 rounded-lg font-bold -700 transition-all"
                                        >
                                            <span className="text-lg">+</span> Add Product
                                        </button>
                                    </div>

                                    <ProductGrid
                                        products={filteredProducts}
                                        onPublish={handlePublishToggle}
                                        onEdit={(p) => { setSelectedProduct(p); setIsModalOpen(true); }}
                                        onDelete={(p) => { setSelectedProduct(p); setIsDeleteOpen(true); }}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* --- TOAST NOTIFICATION --- */}
            {toast.show && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, show: false })}
                />
            )}

            {/* --- MODALS --- */}
            {isModalOpen && (
                <ProductModal
                    editData={selectedProduct}
                    onClose={() => {
                        setIsModalOpen(false);
                        setSelectedProduct(null);
                    }}
                    onSuccess={(msg) => {
                        setIsModalOpen(false);
                        setSelectedProduct(null);
                        fetchProducts(); // Refresh products list
                        showToast(msg || "Product saved successfully");
                    }}
                />
            )}

            {isDeleteOpen && (
                <DeleteModal
                    product={selectedProduct}
                    onClose={() => setIsDeleteOpen(false)}
                    onConfirm={handleDeleteConfirm}
                />
            )}
        </div>
    );
};

// --- PRODUCT GRID COMPONENT ---
const ProductGrid = ({ products, onPublish, onEdit, onDelete }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(product => {
                const isPublished = product.isActive !== false;
                const imageUrl = product.images?.[0]?.url ||
                    product.images?.[0]?.path ||
                    'https://via.placeholder.com/300x300/EAEAEA/808080?text=No+Image';

                return (
                    <div key={product._id} className="border border-gray-200 rounded-3xl p-6 hover:shadow-lg transition-all bg-white">
                        {/* Product Status Badge */}
                        <div className="flex justify-between items-start mb-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${isPublished
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                                }`}>
                                {isPublished ? 'Published' : 'Unpublished'}
                            </span>
                            <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold">
                                {product.type || 'Food'}
                            </span>
                        </div>

                        {/* Product Image */}
                        <div className="bg-gray-100 rounded-2xl h-52 flex items-center justify-center mb-5 overflow-hidden">
                            <img
                                src={imageUrl}
                                alt={product.name}
                                className="max-h-full max-w-full object-contain p-4"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'https://via.placeholder.com/300x300/EAEAEA/808080?text=Image+Error';
                                }}
                            />
                        </div>

                        {/* Product Info */}
                        <h3 className="font-bold text-lg text-gray-900 mb-4 truncate" title={product.name}>
                            {product.name}
                        </h3>

                        <div className="space-y-2 text-xs text-gray-500 mb-6">
                            <div className="flex justify-between">
                                <span className="font-medium">Stock</span>
                                <span className="text-gray-900 font-medium">{product.stock || 0}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">MRP</span>
                                <span className="text-gray-900">₹{product.mrp || 0}</span>
                            </div>
                            <div className="flex justify-between border-t border-gray-100 pt-2">
                                <span className="font-medium">Selling Price</span>
                                <span className="text-gray-900 font-bold">₹{product.price || product.mrp || 0}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">Brand</span>
                                <span className="text-gray-900">{product.brand || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">Return</span>
                                <span className={`font-medium ${product.eligibility === 'Yes' ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                    {product.eligibility === 'Yes' ? 'Allowed' : 'Not Allowed'}
                                </span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => onPublish(product._id)}
                                className={`flex-1 py-3 rounded-xl text-white font-bold text-xs transition-all ${isPublished
                                    ? 'bg-green-600 hover:bg-green-700'
                                    : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                            >
                                {isPublished ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                                onClick={() => onEdit(product)}
                                className="flex-1 py-3 border border-gray-300 rounded-xl font-bold text-xs text-gray-700 hover:bg-gray-50 transition-all"
                            >
                                Edit
                            </button>
                            <button
                                onClick={() => onDelete(product)}
                                className="px-4 py-3 border border-gray-300 rounded-xl text-gray-500 hover:text-red-500 hover:border-red-300 hover:bg-red-50 transition-all"
                                title="Delete"
                            >
                                🗑️
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Dashboard;