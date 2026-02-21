import React from 'react';

const Tooltip = ({ text, children, className = '' }) => {
    return (
        <div className={`group relative flex items-center justify-center ${className}`}>
            {children}
            {/* Tooltip Popup */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-[60] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="relative flex flex-col items-center">
                    <div className="bg-gray-900/90 backdrop-blur-sm text-white text-[10px] font-medium py-1.5 px-3 rounded-xl shadow-xl whitespace-nowrap">
                        {text}
                    </div>
                    {/* Arrow */}
                    <div className="w-2 h-2 -mt-1 bg-gray-900/90 rotate-45 transform" />
                </div>
            </div>
        </div>
    );
};

export default Tooltip;
