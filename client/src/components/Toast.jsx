// src/components/Toast.jsx
import React, { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
    useEffect(() => {
        if (duration > 0) {
            const timer = setTimeout(() => {
                onClose?.();
            }, duration);
            
            return () => clearTimeout(timer);
        }
    }, [duration, onClose]);

    const getIcon = () => {
        switch (type) {
            case 'success':
                return (
                    <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center">
                        <span className="text-white text-sm">✓</span>
                    </div>
                );
            case 'error':
                return (
                    <div className="w-7 h-7 rounded-full bg-red-500 flex items-center justify-center">
                        <span className="text-white text-sm">✕</span>
                    </div>
                );
            case 'warning':
                return (
                    <div className="w-7 h-7 rounded-full bg-yellow-500 flex items-center justify-center">
                        <span className="text-white text-sm">!</span>
                    </div>
                );
            case 'info':
                return (
                    <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center">
                        <span className="text-white text-sm">i</span>
                    </div>
                );
            default:
                return null;
        }
    };

    const getBgColor = () => {
        switch (type) {
            case 'success': return 'bg-green-50 border-green-200';
            case 'error': return 'bg-red-50 border-red-200';
            case 'warning': return 'bg-yellow-50 border-yellow-200';
            case 'info': return 'bg-blue-50 border-blue-200';
            default: return 'bg-gray-50 border-gray-200';
        }
    };

    const getTextColor = () => {
        switch (type) {
            case 'success': return 'text-green-800';
            case 'error': return 'text-red-800';
            case 'warning': return 'text-yellow-800';
            case 'info': return 'text-blue-800';
            default: return 'text-gray-800';
        }
    };

    return (
        <div className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 border shadow-xl rounded-xl px-5 py-3 flex items-center gap-3 animate-slideUp z-50 ${getBgColor()}`}>
            {getIcon()}
            <span className={`font-medium ${getTextColor()}`}>{message}</span>
            <button 
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 text-lg ml-2"
            >
                ×
            </button>
        </div>
    );
};

export default Toast;