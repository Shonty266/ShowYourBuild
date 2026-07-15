import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { FiArrowRight, FiArrowLeft, FiBriefcase, FiTarget, FiActivity, FiUser, FiCode, FiPenTool, FiCpu, FiTrendingUp, FiZap, FiUsers, FiFolder, FiMoreHorizontal, FiGlobe, FiCheck, FiX, FiLoader } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import AnimatedDropdown from '../components/AnimatedDropdown';
import axios from 'axios';

const Signup = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        profession: '',
        experience: '',
        goal: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    // Username availability: 'idle' | 'checking' | 'available' | 'taken'
    const [usernameStatus, setUsernameStatus] = useState('idle');
    const usernameDebounceRef = useRef(null);

    const { register } = useAuth();
    const navigate = useNavigate();

    // Debounced username availability check
    useEffect(() => {
        const username = formData.username.trim().toLowerCase();

        // Reset status for short/empty inputs
        if (username.length < 3) {
            setUsernameStatus('idle');
            clearTimeout(usernameDebounceRef.current);
            return;
        }

        setUsernameStatus('checking');
        clearTimeout(usernameDebounceRef.current);

        usernameDebounceRef.current = setTimeout(async () => {
            try {
                const res = await axios.get(`/auth/check-username/${username}`);
                setUsernameStatus(res.data.available ? 'available' : 'taken');
            } catch {
                setUsernameStatus('idle');
            }
        }, 500);

        return () => clearTimeout(usernameDebounceRef.current);
    }, [formData.username]);

    // Dropdown Options
    const professionOptions = [
        { label: 'Developer', value: 'Developer', icon: <FiCode className="w-4 h-4" /> },
        { label: 'Designer', value: 'Designer', icon: <FiPenTool className="w-4 h-4" /> },
        { label: 'Product Manager', value: 'Product Manager', icon: <FiBriefcase className="w-4 h-4" /> },
        { label: 'Student', value: 'Student', icon: <FiUser className="w-4 h-4" /> },
        { label: 'Other', value: 'Other', icon: <FiCpu className="w-4 h-4" /> },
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

    const validateStep1 = () => {
        const newErrors = {};
        if (!formData.username) newErrors.username = 'Username is required';
        else if (formData.username.length < 3) newErrors.username = 'Username must be at least 3 characters';

        if (!formData.email) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email';

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else {
            const passwordErrors = [];
            if (formData.password.length < 8) passwordErrors.push('at least 8 characters');
            if (!/[A-Z]/.test(formData.password)) passwordErrors.push('one uppercase letter');
            if (!/[a-z]/.test(formData.password)) passwordErrors.push('one lowercase letter');
            if (!/[0-9]/.test(formData.password)) passwordErrors.push('one number');
            if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) passwordErrors.push('one special character');

            if (passwordErrors.length > 0) {
                newErrors.password = `Password must contain ${passwordErrors.join(', ')}`;
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep1()) {
            setStep(2);
        }
    };

    const handleBack = () => {
        setStep(1);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

    const handleRegister = async () => {
        setLoading(true);
        try {
            await register(formData);
            toast.success('Registration successful! Please verify your email.');
            navigate('/verify-email', { state: { email: formData.email } });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to sign up');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (step === 2) {
            await handleRegister();
        }
    };

    const handleSocialLogin = (provider) => {
        const redirectUri = `${window.location.origin}/auth/callback/${provider}`;
        if (provider === 'google') {
            const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
            if (!clientId || clientId === 'your_google_client_id') {
                toast.error('Google Login not configured');
                return;
            }
            window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=profile email&access_type=offline`;
        } else if (provider === 'github') {
            const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
            window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email`;
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50/50 p-4 md:p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden grid grid-cols-1 md:grid-cols-10 max-h-[90vh] relative"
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
                                Build your profile.<br />
                                Share your link.
                            </h1>
                            <p className="text-white/80 text-xs leading-relaxed font-light">
                                Join thousands of builders sharing their journey, launching portfolios, and collaborating with a global developer network.
                            </p>
                        </div>
                    </div>

                    {/* Terminal Mockup in place of profile card */}
                    <div className="relative z-10 my-6 bg-slate-950/80 backdrop-blur-md border border-white/10 p-4 rounded-md shadow-lg w-full font-mono text-left select-none text-[10px] text-cyan-400">
                        <div className="flex gap-1.5 mb-2.5 border-b border-white/10 pb-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        </div>
                        <div className="space-y-1">
                            <p className="text-gray-400">$ showyourbuild init</p>
                            <p className="text-emerald-400">✔ Fetching builder profile...</p>
                            <p className="text-emerald-400">✔ Checking subdomain availability...</p>
                            <p className="text-cyan-300">✔ Subdomain reserved: name.showyourbuild.online</p>
                            <p className="text-emerald-400">✔ Active project configured: SaaS Boilerplate</p>
                            <p className="text-amber-300 animate-pulse mt-1">🚀 Ready to showcase proof of work!</p>
                        </div>
                    </div>

                    <div className="relative z-10 text-white/60 text-[10px]">
                        © {new Date().getFullYear()} ShowYourBuild
                    </div>
                </div>

                {/* Right side panel (form container) */}
                <div className="col-span-1 md:col-span-6 flex flex-col p-6 sm:p-8 overflow-y-auto custom-scrollbar justify-center relative">
                    {/* Progress Bar inside right panel */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gray-100">
                        <div
                            className="h-full bg-primary transition-all duration-500 ease-in-out"
                            style={{ width: step === 1 ? '50%' : '100%' }}
                        ></div>
                    </div>

                    <div>
                        {/* Mobile Logo */}
                        <div className="flex md:hidden justify-between items-center mb-6">
                            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary transition-colors">
                                <FiArrowLeft /> Back
                            </Link>
                            <span className="text-xs font-bold text-primary">ShowYourBuild</span>
                        </div>

                        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                            {step === 1 ? 'Create Account' : 'Profile Setup'}
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            {step === 1 ? 'Start showing your builds to the world today.' : 'Help us personalize your developer space.'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4 mt-6">
                        <AnimatePresence mode="wait">
                            {step === 1 ? (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-3"
                                >
                                    {/* Social Authentication */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => handleSocialLogin('google')}
                                            className="flex items-center justify-center gap-2 h-10 px-3 rounded-md border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all font-medium text-xs text-gray-700"
                                        >
                                            <FcGoogle size={16} />
                                            Google
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleSocialLogin('github')}
                                            className="flex items-center justify-center gap-2 h-10 px-3 rounded-md border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all font-medium text-xs text-gray-700"
                                        >
                                            <FaGithub size={16} className="text-gray-900" />
                                            GitHub
                                        </button>
                                    </div>

                                    <div className="flex items-center my-3">
                                        <div className="flex-1 border-t border-gray-100"></div>
                                        <span className="px-3 text-[9px] text-gray-400 font-bold uppercase tracking-wider">or sign up with email</span>
                                        <div className="flex-1 border-t border-gray-100"></div>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-semibold text-gray-700 mb-1 uppercase tracking-wider">Username</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                name="username"
                                                value={formData.username}
                                                onChange={handleChange}
                                                placeholder="johndoe"
                                                className={`w-full px-3 pr-9 h-10 rounded-md border ${
                                                    errors.username
                                                        ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500'
                                                        : usernameStatus === 'available'
                                                        ? 'border-green-400 focus:ring-green-400/20 focus:border-green-400'
                                                        : usernameStatus === 'taken'
                                                        ? 'border-red-400 focus:ring-red-400/20 focus:border-red-400'
                                                        : 'border-gray-200 focus:ring-primary/20 focus:border-primary'
                                                } focus:ring-4 outline-none transition-all text-xs bg-gray-50/50 hover:bg-white`}
                                            />
                                            {/* Status icon inside input */}
                                            {formData.username.length >= 3 && (
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                                                    {usernameStatus === 'checking' && (
                                                        <span className="block w-3.5 h-3.5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                                                    )}
                                                    {usernameStatus === 'available' && (
                                                        <FiCheck className="text-green-500 w-3.5 h-3.5" />
                                                    )}
                                                    {usernameStatus === 'taken' && (
                                                        <FiX className="text-red-500 w-3.5 h-3.5" />
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                        {/* Status hint text */}
                                        {errors.username ? (
                                            <p className="mt-1 text-[10px] text-red-500 font-medium">{errors.username}</p>
                                        ) : usernameStatus === 'available' ? (
                                            <p className="mt-1 text-[10px] text-green-600 font-medium">✓ Username is available</p>
                                        ) : usernameStatus === 'taken' ? (
                                            <p className="mt-1 text-[10px] text-red-500 font-medium">✗ Username is already taken</p>
                                        ) : null}
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-semibold text-gray-700 mb-1 uppercase tracking-wider">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="name@example.com"
                                            className={`w-full px-3 h-10 rounded-md border ${errors.email ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-200 focus:ring-primary/20 focus:border-primary'} focus:ring-4 outline-none transition-all text-xs bg-gray-50/50 hover:bg-white`}
                                        />
                                        {errors.email && <p className="mt-1 text-[10px] text-red-500 font-medium">{errors.email}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-semibold text-gray-700 mb-1 uppercase tracking-wider">Password</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="••••••••"
                                            className={`w-full px-3 h-10 rounded-md border ${errors.password ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-200 focus:ring-primary/20 focus:border-primary'} focus:ring-4 outline-none transition-all text-xs bg-gray-50/50 hover:bg-white`}
                                        />
                                        {formData.password && (
                                            <div className="mt-2 p-2 bg-gray-50 rounded-md space-y-0.5">
                                                <div className="flex items-center gap-2 text-[10px]">
                                                    <div className={`w-1 h-1 rounded-full ${formData.password.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                    <span className={formData.password.length >= 8 ? 'text-green-600 font-medium' : 'text-gray-500'}>At least 8 characters</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px]">
                                                    <div className={`w-1 h-1 rounded-full ${/[A-Z]/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                    <span className={/[A-Z]/.test(formData.password) ? 'text-green-600 font-medium' : 'text-gray-500'}>One uppercase letter</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px]">
                                                    <div className={`w-1 h-1 rounded-full ${/[a-z]/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                    <span className={/[a-z]/.test(formData.password) ? 'text-green-600 font-medium' : 'text-gray-500'}>One lowercase letter</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px]">
                                                    <div className={`w-1 h-1 rounded-full ${/[0-9]/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                    <span className={/[0-9]/.test(formData.password) ? 'text-green-600 font-medium' : 'text-gray-500'}>One number</span>
                                                </div>
                                            </div>
                                        )}
                                        {errors.password && <p className="mt-1 text-[10px] text-red-500 font-medium">{errors.password}</p>}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleNext}
                                        className="w-full bg-primary text-white h-10 rounded-md font-semibold hover:bg-primary/95 transition-all flex items-center justify-center gap-2 mt-4 text-xs shadow-lg shadow-primary/10"
                                    >
                                        Continue <FiArrowRight />
                                    </button>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 10 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-3"
                                >
                                    <AnimatedDropdown
                                        label="Profession"
                                        options={professionOptions}
                                        value={formData.profession}
                                        onChange={(val) => setFormData({ ...formData, profession: val })}
                                        placeholder="What's your role?"
                                    />

                                    <AnimatedDropdown
                                        label="Experience Level"
                                        options={experienceOptions}
                                        value={formData.experience}
                                        onChange={(val) => setFormData({ ...formData, experience: val })}
                                        placeholder="How long building?"
                                    />

                                    <AnimatedDropdown
                                        label="Primary Goal"
                                        options={goalOptions}
                                        value={formData.goal}
                                        onChange={(val) => setFormData({ ...formData, goal: val })}
                                        placeholder="What brings you here?"
                                    />

                                    <div className="flex gap-2 pt-3">
                                        <button
                                            type="button"
                                            onClick={handleBack}
                                            className="flex-1 bg-gray-100 text-gray-700 h-10 rounded-md font-semibold hover:bg-gray-200 transition-all flex items-center justify-center gap-1 text-xs"
                                        >
                                            <FiArrowLeft /> Back
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="flex-[2] bg-primary text-white h-10 rounded-md font-semibold hover:bg-primary/95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-xs shadow-lg shadow-primary/10"
                                        >
                                            {loading ? (
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            ) : (
                                                <>
                                                    Signup <FiArrowRight />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </form>

                    <div className="text-center text-xs text-gray-500 mt-4">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary font-bold hover:underline">
                            Sign In
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Signup;
