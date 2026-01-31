// src/components/DeleteModal.jsx
import React, { useState } from 'react';

const DeleteModal = ({ product, onClose, onConfirm }) => {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await onConfirm();
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white w-full max-w-[380px] rounded-2xl shadow-2xl overflow-hidden relative">
                {/* Modal Header */}
                <div className="px-5 py-3 border-b border-gray-200">
                    <h2 className="text-base font-semibold text-gray-800">
                        Delete
                    </h2>
                </div>

                {/* Modal Content */}
                <div className="p-5">
                    {/* <div className="flex items-center justify-center mb-6">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                            <span className="text-3xl text-red-500">🗑️</span>
                        </div>
                    </div> */}

                    <h3 className="text-sm font-medium text-gray-600 text-center mb-1 whitespace-nowrap">
                        Are you sure you really want to delete this product
                    </h3>

                    <h3 className="text-sm font-semibold text-gray-900 mb-7">
                        "{product?.name || 'Unnamed Product'}" ?
                    </h3>



                    {/* <p className="text-gray-600 text-center mb-2">
                        You are about to delete the product:
                    </p>
                    
                    
                    
                    <p className="text-sm text-gray-500 text-center mb-8">
                        This action cannot be undone. All product data including images will be permanently deleted.
                    </p> */}

                    {/* Action Buttons */}
                    <div className="flex justify-end mt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl"
                        >
                            ✕
                        </button>


                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="px-5 py-2 bg-[#0017E5] text-white rounded-md text-sm font-medium hover:opacity-90 transition-colors disabled:opacity-60"

                        >

                            {isDeleting ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                                    Deleting...
                                </span>
                            ) : (
                                'Delete'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeleteModal;