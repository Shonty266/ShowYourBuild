import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import AnimatedDropdown from '../components/AnimatedDropdown';
import { FiBriefcase, FiTarget, FiActivity, FiUser, FiCode, FiPenTool, FiCpu, FiTrendingUp, FiZap, FiUsers, FiFolder, FiMoreHorizontal, FiGlobe, FiArrowLeft, FiArrowRight } from 'react-icons/fi';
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
        <div className="flex items-center justify-center min-h-screen bg-slate-50/50 p-4 md:p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="w-full max-w-4xl bg-white rounded-md shadow-2xl border border-gray-100 overflow-hidden grid grid-cols-1 md:grid-cols-10 max-h-[90vh]"
            >
                {/* Left side panel (hidden on mobile/tablet) */}
                <div className="hidden md:flex md:col-span-4 bg-gradient-to-br from-[#012a60] via-[#023e8a] to-[#0096c7] p-8 flex-col justify-between relative overflow-hidden select-none">
                    {/* Abstract blobs */}
                    <div className="absolute top-0 right-0 w-60 h-60 bg-cyan-400/20 rounded-full blur-2xl -mr-16 -mt-16"></div>
                    <div className="absolute bottom-0 left-0 w-60 h-60 bg-blue-600/30 rounded-full blur-2xl -ml-16 -mb-16"></div>

                    <div className="relative z-10">
                        <Link to="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white font-medium text-xs transition-colors mb-12">
                            <FiArrowLeft /> Back to Home
                        </Link>

                        <div className="space-y-4">
                            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                                <FiZap className="text-amber-400 text-xs animate-pulse" />
                                <span className="text-white text-[10px] font-bold uppercase tracking-wider">ShowYourBuild</span>
                            </div>
                            <h1 className="text-2xl xl:text-3xl font-extrabold text-white leading-tight font-display tracking-tight">
                                Personalize <br />
                                your build space.
                            </h1>
                            <p className="text-white/80 text-xs leading-relaxed font-light">
                                Tell us about your background so we can tailor the showcases, templates, and builder matches to your career goals.
                            </p>
                        </div>
                    </div>

                    {/* Glassmorphic Mockup Profile Card */}
                    <div className="relative z-10 my-6 bg-white/10 backdrop-blur-md border border-white/15 p-4 rounded-md shadow-lg w-full">
                        {/* Profile Header */}
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-400 to-pink-500 p-0.5 shadow-lg">
                                <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-gray-900 text-xs">JD</div>
                            </div>
                            <div>
                                <h3 className="font-bold text-white text-xs">Jane Doe</h3>
                                <div className="flex items-center gap-1 text-[9px] text-white/60">
                                    <FiGlobe className="text-cyan-300" />
                                    <span>jane.showyourbuild.online</span>
                                </div>
                            </div>
                        </div>
                        {/* Project Card */}
                        <div className="bg-black/20 rounded-lg p-3 border border-white/10">
                            <div className="flex justify-between items-start mb-1.5">
                                <span className="text-[8px] font-bold tracking-wider text-cyan-300 bg-cyan-950/80 px-1.5 py-0.5 rounded uppercase">Active Build</span>
                            </div>
                            <h4 className="font-bold text-white text-xs">SaaS Boilerplate v2</h4>
                            <p className="text-white/70 text-[10px] mt-0.5 line-clamp-2">Building a next-gen dashboard for real-time subdomain routing.</p>
                        </div>
                    </div>

                    <div className="relative z-10 text-white/60 text-[10px]">
                        © {new Date().getFullYear()} ShowYourBuild
                    </div>
                </div>

                {/* Right side panel (form container) */}
                <div className="col-span-1 md:col-span-6 flex flex-col p-6 sm:p-8 overflow-y-auto custom-scrollbar justify-center">
                    <div>
                        {/* Mobile Logo */}
                        <div className="flex md:hidden justify-between items-center mb-6">
                            <button onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary transition-colors">
                                <FiArrowLeft /> Back
                            </button>
                            <span className="text-xs font-bold text-primary">ShowYourBuild</span>
                        </div>

                        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                            Profile Customization
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Tell us about yourself to customize your builder experience.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4 mt-6">
                        <div className="space-y-3">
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
                        </div>

                        <div className="space-y-2 pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary text-white h-10 rounded-md font-semibold hover:bg-primary/95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-xs shadow-lg shadow-primary/10"
                            >
                                {loading ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        Complete Profile <FiArrowRight />
                                    </>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className="w-full text-gray-400 h-10 rounded-md font-semibold hover:text-gray-600 hover:bg-gray-50 transition-all text-[11px] text-center"
                            >
                                Skip for now
                            </button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

export default Onboarding;
