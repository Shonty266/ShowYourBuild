import React, { useState, useRef, useEffect } from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

const AnimatedDropdown = ({ label, options, value, onChange, placeholder = "Select an option" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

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

    const selectedOption = options.find(opt => opt.value === value);

    return (
        <div className={`relative ${isOpen ? 'z-50' : ''}`} ref={dropdownRef}>
            {label && <label className="block text-[10px] font-semibold text-gray-700 mb-1 uppercase tracking-wider">{label}</label>}

            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-3 h-10 bg-white border rounded-md flex items-center justify-between transition-all duration-300 ${isOpen
                    ? 'border-primary ring-2 ring-primary/20 shadow-lg'
                    : 'border-gray-200 hover:border-gray-300 shadow-sm'
                    }`}
            >
                <span className={`text-xs ${selectedOption ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <FiChevronDown
                    className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            <div
                className={`absolute z-30 w-full mt-1.5 bg-white border border-gray-100 rounded-md shadow-xl overflow-hidden transition-all duration-300 origin-top ${isOpen
                    ? 'opacity-100 scale-100 translate-y-0 visible'
                    : 'opacity-0 scale-95 -translate-y-2 invisible'
                    }`}
            >
                <div className="p-1 max-h-[150px] overflow-y-auto custom-scrollbar">
                    {options.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => {
                                onChange(option.value);
                                setIsOpen(false);
                            }}
                            className={`w-full px-3 py-2 rounded-md flex items-center justify-between text-xs transition-colors ${value === option.value
                                ? 'bg-primary/5 text-primary font-medium'
                                : 'text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            <div className="flex items-center gap-2">
                                {option.icon && <span className="text-base">{option.icon}</span>}
                                <span>{option.label}</span>
                            </div>
                            {value === option.value && (
                                <FiCheck className="w-4 h-4 text-primary" />
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AnimatedDropdown;
