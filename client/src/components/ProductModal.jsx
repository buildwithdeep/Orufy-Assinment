// src/components/ProductModal.jsx
import React, { useState, useRef, useEffect } from 'react';
import { productAPI } from '../api';

const ProductModal = ({ onClose, onSuccess, editData }) => {
    // Form data state
    const [formData, setFormData] = useState({
        name: '',
        type: 'Foods',
        stock: '',
        mrp: '',
        price: '',
        brand: '',
        eligibility: 'Yes'
    });

    // Images state
    const [imageFiles, setImageFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [existingImages, setExistingImages] = useState([]);

    // Error and loading states
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiError, setApiError] = useState('');

    // Refs for focusing
    const nameRef = useRef(null);

    // Image upload constants
    const MAX_IMAGES = 5;

    // Cleanup function for blob URLs
    useEffect(() => {
        return () => {
            imagePreviews.forEach(preview => {
                if (preview.startsWith('blob:')) {
                    URL.revokeObjectURL(preview);
                }
            });
        };
    }, [imagePreviews]);

    // Initialize edit data
    useEffect(() => {
        if (editData) {
            // Set form data
            setFormData({
                name: editData.name || '',
                type: editData.type || 'Foods',
                stock: editData.stock !== undefined ? editData.stock : '',
                mrp: editData.mrp !== undefined ? editData.mrp : '',
                price: editData.price !== undefined ? editData.price : '',
                brand: editData.brand || '',
                eligibility: editData.eligibility || 'Yes'
            });

            // Set existing images from backend
            if (editData.images && Array.isArray(editData.images)) {
                const previews = editData.images.map(img => {
                    if (img.url) return img.url;
                    if (img.path) return img.path;
                    return img;
                }).filter(url => url);

                setImagePreviews(previews);
                setExistingImages(editData.images);
            }
        }
    }, [editData]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    // Handle image upload
    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);

        // Check total images limit
        const totalImages = imagePreviews.length + files.length;
        if (totalImages > MAX_IMAGES) {
            setErrors(prev => ({
                ...prev,
                images: `Maximum ${MAX_IMAGES} images allowed. You have ${imagePreviews.length} already.`
            }));
            return;
        }

        // Validate each file
        const validFiles = [];
        const invalidFiles = [];

        files.forEach(file => {
            // Check file type
            if (!file.type.startsWith('image/')) {
                invalidFiles.push(file.name);
                return;
            }

            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                invalidFiles.push(`${file.name} (too large)`);
                return;
            }

            validFiles.push(file);
        });

        if (invalidFiles.length > 0) {
            setErrors(prev => ({
                ...prev,
                images: `Invalid files: ${invalidFiles.join(', ')}`
            }));
        }

        if (validFiles.length > 0) {
            // Create previews
            const newPreviews = validFiles.map(file => URL.createObjectURL(file));
            setImagePreviews(prev => [...prev, ...newPreviews]);

            // Store files
            setImageFiles(prev => [...prev, ...validFiles]);

            // Clear image error
            if (errors.images) {
                setErrors(prev => ({ ...prev, images: '' }));
            }
        }

        // Reset file input
        e.target.value = '';
    };

    // Remove image
    const removeImage = (index) => {
        // Check if it's a new image (blob URL) or existing image
        const isNewImage = imagePreviews[index].startsWith('blob:');

        if (isNewImage) {
            // Revoke blob URL to prevent memory leak
            URL.revokeObjectURL(imagePreviews[index]);

            // Remove from imageFiles (new uploads)
            const fileIndex = index - (imagePreviews.length - imageFiles.length);
            if (fileIndex >= 0) {
                setImageFiles(prev => prev.filter((_, i) => i !== fileIndex));
            }
        } else {
            // Remove from existing images
            setExistingImages(prev => prev.filter((_, i) => i !== index));
        }

        // Remove from previews
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    // Validate form
    const validateForm = () => {
        const newErrors = {};

        // Product Name validation (Required)
        if (!formData.name.trim()) {
            newErrors.name = 'Product name is required';
        } else if (formData.name.length < 2) {
            newErrors.name = 'Product name must be at least 2 characters';
        }

        // Stock validation (Optional but must be valid)
        if (formData.stock !== '' && (isNaN(formData.stock) || parseInt(formData.stock) < 0)) {
            newErrors.stock = 'Please enter a valid stock quantity';
        }

        // MRP validation (Optional but must be valid)
        if (formData.mrp !== '' && (isNaN(formData.mrp) || parseFloat(formData.mrp) < 0)) {
            newErrors.mrp = 'Please enter a valid MRP';
        }

        // Price validation (Optional but must be valid)
        if (formData.price !== '' && (isNaN(formData.price) || parseFloat(formData.price) < 0)) {
            newErrors.price = 'Please enter a valid selling price';
        }

        // Check if price is less than MRP (only if both provided)
        if (formData.mrp && formData.price && parseFloat(formData.price) > parseFloat(formData.mrp)) {
            newErrors.price = 'Selling price cannot be greater than MRP';
        }

        setErrors(newErrors);

        // Focus on first error field
        if (newErrors.name && nameRef.current) {
            nameRef.current.focus();
        }

        return Object.keys(newErrors).length === 0;
    };

    // Prepare form data for API
    const prepareFormData = () => {
        const data = {
            name: formData.name.trim(),
            type: formData.type,
            eligibility: formData.eligibility,
            brand: formData.brand || '',
            images: imageFiles // API layer will handle FormData
        };

        // Add numeric fields only if they have value
        if (formData.stock !== '') data.stock = formData.stock;
        if (formData.mrp !== '') data.mrp = formData.mrp;
        if (formData.price !== '') data.price = formData.price;

        return data;
    };

    // ProductModal.jsx - handleSubmit function mein
    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');

        // Step 1: Validate form
        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            // Prepare data
            const productData = prepareFormData();
            console.log('📤 Submitting product data:', productData);

            let response;

            // Make API call through API layer
            if (editData && editData._id) {
                response = await productAPI.updateProduct(editData._id, productData);
            } else {
                response = await productAPI.createProduct(productData);
            }

            console.log('✅ API Response:', response);

            // IMPORTANT: Response is already {success, message, data}
            if (response.success) {
                // Clean up blob URLs
                imagePreviews.forEach(preview => {
                    if (preview.startsWith('blob:')) {
                        URL.revokeObjectURL(preview);
                    }
                });

                // Show success message
                const successMessage = editData
                    ? "Product Updated Successfully!"
                    : "Product Added Successfully!";

                onSuccess(successMessage);
                onClose();
            } else {
                throw new Error(response.message || 'Failed to save product');
            }

        } catch (err) {
            console.error('🚨 Product Modal Error:', err);

            // Clean up blob URLs on error
            imagePreviews.forEach(preview => {
                if (preview.startsWith('blob:')) {
                    URL.revokeObjectURL(preview);
                }
            });

            // Set error message - err is now {success: false, message, status, data}
            const errorMessage = err.message || 'Error saving product. Please try again.';
            setApiError(errorMessage);

            // If backend sent validation errors, update field errors
            if (err.data && err.data.errors) {
                const fieldErrors = {};
                err.data.errors.forEach(error => {
                    if (error.includes('name')) fieldErrors.name = error;
                    else if (error.includes('stock')) fieldErrors.stock = error;
                    else if (error.includes('mrp')) fieldErrors.mrp = error;
                    else if (error.includes('price')) fieldErrors.price = error;
                    else if (error.includes('brand')) fieldErrors.brand = error;
                });

                if (Object.keys(fieldErrors).length > 0) {
                    setErrors(prev => ({ ...prev, ...fieldErrors }));
                }
            }

        } finally {
            setIsSubmitting(false);
        }
    };

    // Check if submit button should be disabled
    const isCreateDisabled = !formData.name.trim() || isSubmitting;

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white w-full max-w-[460px] rounded-2xl shadow-2xl overflow-hidden">
                {/* Modal Header */}
                <div className="flex justify-between items-center px-8 py-5 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800">
                        {editData ? 'Edit Product' : 'Add Product'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 text-2xl hover:text-black transition-colors"
                        disabled={isSubmitting}
                        aria-label="Close modal"
                    >
                        &times;
                    </button>
                </div>

                {/* API Error Message */}
                {apiError && (
                    <div className="mx-8 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-red-500">⚠️</span>
                            <span className="text-red-700 text-sm font-medium">Error</span>
                        </div>
                        <p className="text-red-600 text-sm">{apiError}</p>
                        <button
                            onClick={() => setApiError('')}
                            className="mt-2 text-red-600 text-sm font-medium px-3 py-1 hover:bg-red-100 rounded"
                        >
                            OK
                        </button>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                    {/* 1. Product Name (Required) */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-600">
                            Product Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            ref={nameRef}
                            type="text"
                            name="name"
                            value={formData.name}
                            placeholder="CakeZone Walnut Brownie"
                            className={`w-full border ${errors.name ? 'border-red-500 ring-1 ring-red-200' : 'border-gray-200'} rounded-xl p-3 bg-white outline-none focus:border-blue-500 transition-colors`}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            autoFocus
                        />
                        {errors.name && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <span>⚠️</span> {errors.name}
                            </p>
                        )}
                    </div>

                    {/* 2. Product Type */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-600">Product Type</label>
                        <select
                            name="type"
                            className="w-full border border-gray-200 rounded-xl p-3 bg-white outline-none focus:border-blue-500 appearance-none cursor-pointer"
                            value={formData.type}
                            onChange={handleChange}
                            disabled={isSubmitting}
                        >
                            <option value="Foods">Foods</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Clothes">Clothes</option>
                            <option value="Beauty Products">Beauty Products</option>
                            <option value="Others">Others</option>
                        </select>
                    </div>

                    {/* 3. Quantity Stock (Optional) */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-600">Quantity Stock</label>
                        <input
                            type="number"
                            name="stock"
                            value={formData.stock}
                            placeholder="Total numbers of Stock available"
                            className={`w-full border ${errors.stock ? 'border-red-500 ring-1 ring-red-200' : 'border-gray-200'} rounded-xl p-3 bg-white outline-none focus:border-blue-500`}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            min="0"
                        />
                        {errors.stock && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <span>⚠️</span> {errors.stock}
                            </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">Leave empty for 0 stock</p>
                    </div>

                    {/* 4. MRP (Optional) */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-600">MRP</label>
                        <input
                            type="number"
                            name="mrp"
                            value={formData.mrp}
                            placeholder="Enter MRP"
                            className={`w-full border ${errors.mrp ? 'border-red-500 ring-1 ring-red-200' : 'border-gray-200'} rounded-xl p-3 bg-white outline-none focus:border-blue-500`}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            min="0"
                            step="0.01"
                        />
                        {errors.mrp && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <span>⚠️</span> {errors.mrp}
                            </p>
                        )}
                    </div>

                    {/* 5. Selling Price (Optional) */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-600">Selling Price</label>
                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            placeholder="Enter selling price"
                            className={`w-full border ${errors.price ? 'border-red-500 ring-1 ring-red-200' : 'border-gray-200'} rounded-xl p-3 bg-white outline-none focus:border-blue-500`}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            min="0"
                            step="0.01"
                        />
                        {errors.price && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <span>⚠️</span> {errors.price}
                            </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">Leave empty to use MRP as selling price</p>
                    </div>

                    {/* 6. Brand Name (Optional) */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-600">Brand Name</label>
                        <input
                            type="text"
                            name="brand"
                            value={formData.brand}
                            placeholder="Enter brand name (optional)"
                            className="w-full border border-gray-200 rounded-xl p-3 bg-white outline-none focus:border-blue-500"
                            onChange={handleChange}
                            disabled={isSubmitting}
                        />
                    </div>

                    {/* 7. Upload Product Images (Optional) */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-600">
                            Upload Product Images
                            <span className="text-gray-400 font-normal ml-1">(Max {MAX_IMAGES} images)</span>
                        </label>

                        {/* Upload Box */}
                        <label className={`block border-2 border-dashed ${errors.images ? 'border-red-300' : 'border-gray-300'} rounded-2xl p-6 text-center bg-white ${!(isSubmitting || imagePreviews.length >= MAX_IMAGES) ? 'cursor-pointer hover:border-blue-400' : ''} transition-colors`}>
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageUpload}
                                disabled={isSubmitting || imagePreviews.length >= MAX_IMAGES}
                            />
                            <p className="text-xs text-gray-400 italic mb-1">PNG, JPG, JPEG up to 5MB</p>
                            <p className={`font-bold ${errors.images ? 'text-red-600' : 'text-gray-700'}`}>
                                {imagePreviews.length >= MAX_IMAGES ? 'Max limit reached' : 'Browse or Drop Images'}
                            </p>
                            {imagePreviews.length > 0 && imagePreviews.length < MAX_IMAGES && (
                                <p className="text-xs text-blue-500 mt-2">+ Add More Photos</p>
                            )}
                        </label>

                        {/* Image Count */}
                        {imagePreviews.length > 0 && (
                            <p className="text-xs text-gray-500 mt-1">
                                {imagePreviews.length} of {MAX_IMAGES} photos uploaded
                                {editData && existingImages.length > 0 && ` (${existingImages.length} existing)`}
                            </p>
                        )}

                        {/* Error Message */}
                        {errors.images && (
                            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <span>⚠️</span> {errors.images}
                            </p>
                        )}

                        {/* Image Previews */}
                        {imagePreviews.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                                {imagePreviews.map((preview, index) => (
                                    <div key={index} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                                        <img
                                            src={preview}
                                            alt={`Preview ${index + 1}`}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = 'https://via.placeholder.com/64x64?text=Error';
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute top-0 right-0 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-bl-lg hover:bg-red-600 transition-colors"
                                            disabled={isSubmitting}
                                            aria-label={`Remove image ${index + 1}`}
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* 8. Exchange or Return Eligibility */}
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-600">Exchange or Return Eligibility</label>
                        <select
                            name="eligibility"
                            className="w-full border border-gray-200 rounded-xl p-3 bg-white outline-none focus:border-blue-500 appearance-none cursor-pointer"
                            value={formData.eligibility}
                            onChange={handleChange}
                            disabled={isSubmitting}
                        >
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                        </select>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                        <button
                            type="submit"
                            className={`w-full text-white py-4 rounded-2xl font-bold shadow-lg transition-all ${isCreateDisabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#0017E5] hover:bg-blue-800'}`}
                            disabled={isCreateDisabled}
                        >
                            {isSubmitting ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                                    {editData ? 'Updating...' : 'Creating...'}
                                </span>
                            ) : (
                                editData ? 'Update Product' : 'Create Product'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductModal;