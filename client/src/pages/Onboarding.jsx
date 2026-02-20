import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AnimatedDropdown from '../components/AnimatedDropdown';
import { FiBriefcase, FiTarget, FiActivity, FiUser, FiCode, FiPenTool, FiCpu, FiTrendingUp, FiZap, FiUsers, FiFolder, FiMoreHorizontal } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Onboarding = () => {
    const navigate = useNavigate();
    const { checkUserStatus } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        profession: '',
        experience: '',
        goal: ''
    });

    // Dropdown key-value options
    const professionOptions = [
        { label: 'Developer', value: 'Developer', icon: <FiCode className="w-4 h-4" /> },
        { label: 'Graphic Designer', value: 'Graphic Designer', icon: <FiPenTool className="w-4 h-4" /> },
        { label: 'Interior Designer', value: 'Interior Designer', icon: <FiActivity className="w-4 h-4" /> },
        { label: 'Architect', value: 'Architect', icon: <FiActivity className="w-4 h-4" /> },
        { label: 'Digital Marketer', value: 'Digital Marketer', icon: <FiTrendingUp className="w-4 h-4" /> },
        { label: 'Hardware Engineer', value: 'Hardware Engineer', icon: <FiCpu className="w-4 h-4" /> },
        { label: 'Content Creator', value: 'Content Creator', icon: <FiZap className="w-4 h-4" /> },
        { label: 'Artist', value: 'Artist', icon: <FiBriefcase className="w-4 h-4" /> },
        { label: 'Product Manager', value: 'Product Manager', icon: <FiBriefcase className="w-4 h-4" /> },
        { label: 'Student', value: 'Student', icon: <FiUser className="w-4 h-4" /> },
        { label: 'Other', value: 'Other', icon: <FiMoreHorizontal className="w-4 h-4" /> },
    ];

    const experienceOptions = [
        { label: 'Beginner (0-1 yr)', value: 'Beginner', icon: <FiActivity className="w-4 h-4" /> },
        { label: 'Intermediate (1-3 yrs)', value: 'Intermediate', icon: <FiActivity className="w-4 h-4" /> },
        { label: 'Advanced (3-5 yrs)', value: 'Advanced', icon: <FiActivity className="w-4 h-4" /> },
        { label: 'Expert (5+ yrs)', value: 'Expert', icon: <FiActivity className="w-4 h-4" /> },
    ];

    const goalOptions = [
        { label: 'Build Portfolio', value: 'Build Portfolio', icon: <FiTrendingUp className="w-4 h-4" /> },
        { label: 'Find Inspiration', value: 'Find Inspiration', icon: <FiZap className="w-4 h-4" /> },
        { label: 'Networking', value: 'Networking', icon: <FiUsers className="w-4 h-4" /> },
        { label: 'Find Projects', value: 'Find Projects', icon: <FiFolder className="w-4 h-4" /> },
        { label: 'Other', value: 'Other', icon: <FiMoreHorizontal className="w-4 h-4" /> },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.profession || !formData.experience || !formData.goal) {
            toast.error('Please fill in all fields');
            return;
        }

        setLoading(true);

        try {
            await axios.put('/auth/profile', formData);
            await checkUserStatus(); // Refresh user context
            toast.success('Profile updated successfully!');
            navigate('/');
        } catch (error) {
            console.error('Onboarding error', error);
            toast.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4 py-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 w-full max-w-md relative"
            >
                <div className="text-center mb-4 mt-1">
                    <h2 className="text-xl font-bold text-gray-900 mb-0.5">
                        Tell us about yourself
                    </h2>
                    <p className="text-gray-500 text-xs">
                        Help us personalize your experience.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="space-y-3 animate-in fade-in">
                        <AnimatedDropdown
                            label="Profession"
                            options={professionOptions}
                            value={formData.profession}
                            onChange={(val) => setFormData({ ...formData, profession: val })}
                            placeholder="What's your primary role?"
                        />

                        <AnimatedDropdown
                            label="Experience Level"
                            options={experienceOptions}
                            value={formData.experience}
                            onChange={(val) => setFormData({ ...formData, experience: val })}
                            placeholder="How long have you been building?"
                        />

                        <AnimatedDropdown
                            label="Primary Goal"
                            options={goalOptions}
                            value={formData.goal}
                            onChange={(val) => setFormData({ ...formData, goal: val })}
                            placeholder="What brings you here?"
                        />

                        <div className="space-y-2 mt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary text-white py-2 rounded-lg font-medium hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                            >
                                {loading ? 'Saving...' : 'Complete Profile'}
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className="w-full text-gray-500 py-2 rounded-lg font-medium hover:text-gray-700 transition-all text-sm"
                            >
                                Skip for now
                            </button>
                        </div>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default Onboarding;
