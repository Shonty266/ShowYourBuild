import React from 'react';

const PageHeader = ({ title, subtitle, action, className = '', titleClassName = 'text-gray-900', subtitleClassName = 'text-gray-600' }) => {
    return (
        <div className={`flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4 ${className}`}>
            <div className="text-left">
                <h1 className={`text-2xl md:text-3xl font-bold mb-1 ${titleClassName}`}>{title}</h1>
                {subtitle && <div className={`text-sm ${subtitleClassName}`}>{subtitle}</div>}
            </div>
            {action && (
                <div className="w-full md:w-auto">
                    {action}
                </div>
            )}
        </div>
    );
};

export default PageHeader;
