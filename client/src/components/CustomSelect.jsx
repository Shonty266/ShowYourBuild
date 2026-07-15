import React, { useState, useEffect, useRef } from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

const CustomSelect = ({ label, name, value, options, onChange, error, required }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleSelect = (optionValue) => {
        onChange({ target: { name, value: optionValue } });
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {label && (
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}

            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-4 h-10 rounded-md border bg-white flex items-center justify-between transition-all duration-200 outline-none ${isOpen
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-gray-200 hover:border-gray-300'
                    } ${error ? 'border-red-500 focus:ring-red-500/20' : ''}`}
            >
                <span className={`block truncate text-sm ${!value ? 'text-gray-400' : 'text-gray-900'}`}>
                    {value || 'Select an option'}
                </span>
                <FiChevronDown
                    className={`ml-2 text-gray-400 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`}
                    size={16}
                />
            </button>

            {/* Dropdown Menu */}
            <div
                className={`absolute z-20 w-full mt-1.5 bg-white rounded-md border border-gray-100 py-1 transition-all duration-200 max-h-[200px] overflow-y-auto custom-scrollbar origin-top ${isOpen
                    ? 'opacity-100 transform scale-100 translate-y-0 visible'
                    : 'opacity-0 transform scale-95 -translate-y-2 invisible'
                    }`}
            >
                {options.map((option) => (
                    <button
                        key={option}
                        type="button"
                        onClick={() => handleSelect(option)}
                        className={`w-full px-4 py-2 text-left text-sm flex items-center justify-between hover:bg-gray-50 transition-colors ${value === option ? 'text-primary font-medium bg-gray-50' : 'text-gray-700'
                            }`}
                    >
                        {option}
                        {value === option && <FiCheck className="text-primary" size={14} />}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default CustomSelect;
