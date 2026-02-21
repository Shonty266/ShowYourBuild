import React from 'react';
import { Link } from 'react-router-dom';
import { FiAlertTriangle, FiHome } from 'react-icons/fi';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';

const NotFound = () => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center"
        >
            <SEO title="Page Not Found" />

            <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4 shadow-sm">
                <FiAlertTriangle size={48} />
            </div>

            <h1 className="text-4xl font-bold text-gray-900 mb-2">404</h1>
            <h2 className="text-xl font-semibold text-gray-700 mb-4">Page Not Found</h2>

            <p className="text-gray-500 max-w-md mb-4">
                Oops! The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
            </p>

            <Link
                to="/"
                className="flex items-center gap-2 bg-primary text-white px-4 py-3 rounded-xl font-medium hover:bg-primary/90 transition-transform hover:scale-105 shadow-lg shadow-primary/20"
            >
                <FiHome size={20} />
                <span>Back to Home</span>
            </Link>
        </motion.div>
    );
};

export default NotFound;
