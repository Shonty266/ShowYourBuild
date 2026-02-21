import React from 'react';

const PageHeader = ({ title, subtitle, action, className = '', titleClassName = 'text-gray-900', subtitleClassName = 'text-gray-600' }) => {
    return (
        <div className={`flex flex-row justify-between items-start md:items-center mb-4 gap-4 ${className}`}>
            <div className="text-left">
                <h1 className={`text-2xl md:text-3xl font-bold ${titleClassName}`}>{title}</h1>
                {subtitle && <div className={`text-sm ${subtitleClassName}`}>{subtitle}</div>}
            </div>
            {action && (
                <div className="w-auto">
                    {action}
                </div>
            )}
        </div>
    );
};

export default PageHeader;
