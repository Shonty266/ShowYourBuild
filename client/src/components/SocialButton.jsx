import React from 'react';

const SocialButton = ({ icon: Icon, label, onClick, provider }) => {
    return (
        <button
            onClick={onClick}
            className="flex items-center justify-center gap-2.5 w-full py-2.5 px-4 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
        >
            {Icon && <Icon size={20} />}
            <span>{label}</span>
        </button>
    );
};

export default SocialButton;
