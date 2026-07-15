import React from 'react';

const Loader = () => {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/10 backdrop-blur-sm z-[100]">
            <div className="flex flex-row items-center gap-3 px-4 py-4 rounded-md bg-white shadow-2xl border border-gray-100">
                <div className="w-5 h-5 border-2 border-gray-100 border-t-primary rounded-full animate-spin"></div>
                <p className="text-sm font-medium text-primary">Loading...</p>
            </div>
        </div>
    );
};

export default Loader;
