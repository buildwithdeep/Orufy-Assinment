// src/components/Input.jsx
import React from 'react';

const Input = ({
    label,
    type = 'text',
    name,
    value,
    onChange,
    placeholder = '',
    error = '',
    disabled = false,
    required = false,
    min,
    max,
    step,
    className = '',
    ...props
}) => {
    return (
        <div className="space-y-1">
            {label && (
                <label className="text-sm font-semibold text-gray-600">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}
            
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                disabled={disabled}
                min={min}
                max={max}
                step={step}
                className={`w-full border ${error ? 'border-red-500 ring-1 ring-red-200' : 'border-gray-200'} rounded-xl p-3 bg-white outline-none focus:border-blue-500 transition-colors disabled:bg-gray-50 disabled:cursor-not-allowed ${className}`}
                {...props}
            />
            
            {error && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {error}
                </p>
            )}
        </div>
    );
};

export default Input;