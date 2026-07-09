import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { FiArrowRight, FiArrowLeft, FiBriefcase, FiTarget, FiActivity, FiUser, FiCode, FiPenTool, FiCpu, FiTrendingUp, FiZap, FiUsers, FiFolder, FiMoreHorizontal } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import AnimatedDropdown from '../components/AnimatedDropdown';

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

    const { register } = useAuth();
    const navigate = useNavigate();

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
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4 py-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 w-full max-w-md relative overflow-hidden"
            >
                {/* Progress Bar */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gray-100">
                    <div
                        className="h-full bg-primary transition-all duration-500 ease-in-out"
                        style={{ width: step === 1 ? '50%' : '100%' }}
                    ></div>
                </div>

                <div className="mb-3 mt-2">
                    <Link to="/" className="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-primary transition-colors">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Home
                    </Link>
                </div>

                <div className="text-center mb-4">
                    <h2 className="text-xl font-bold text-gray-900 mb-0.5">
                        {step === 1 ? 'Create your account' : 'Tell us about yourself'}
                    </h2>
                    <p className="text-gray-500 text-xs">
                        {step === 1 ? 'Start showing your builds to the world.' : 'Help us personalize your experience.'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <AnimatePresence mode="wait">
                        {step === 1 ? (
                            <motion.div

                                className="space-y-2.5"
                            >
                                {/* Social Login Icons - Only on Step 1 */}
                                <div className="flex gap-2 mb-3">
                                    <button
                                        type="button"
                                        onClick={() => handleSocialLogin('google')}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
                                    >
                                        <FcGoogle size={18} />
                                        <span className="text-xs font-medium text-gray-700">Google</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleSocialLogin('github')}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
                                    >
                                        <FaGithub size={18} className="text-gray-900" />
                                        <span className="text-xs font-medium text-gray-700">GitHub</span>
                                    </button>

                                </div>

                                <div className="flex items-center mb-3">
                                    <div className="flex-1 border-t border-gray-200"></div>
                                    <span className="px-3 text-xs text-gray-400 font-medium uppercase">or</span>
                                    <div className="flex-1 border-t border-gray-200"></div>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 rounded-xl border ${errors.username ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm`}
                                        placeholder="johndoe"
                                    />
                                    {errors.username && <p className="mt-0.5 text-xs text-red-500">{errors.username}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 rounded-xl border ${errors.email ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm`}
                                        placeholder="john@example.com"
                                    />
                                    {errors.email && <p className="mt-0.5 text-xs text-red-500">{errors.email}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className={`w-full px-3 py-2 rounded-xl border ${errors.password ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm`}
                                        placeholder="••••••••"
                                    />
                                    {formData.password && (
                                        <div className="mt-1.5 space-y-0.5">
                                            <div className="flex items-center gap-1.5 text-xs">
                                                <div className={`w-1.5 h-1.5 rounded-full ${formData.password.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                <span className={formData.password.length >= 8 ? 'text-green-600' : 'text-gray-500'}>At least 8 characters</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs">
                                                <div className={`w-1.5 h-1.5 rounded-full ${/[A-Z]/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                <span className={/[A-Z]/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}>One uppercase letter</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs">
                                                <div className={`w-1.5 h-1.5 rounded-full ${/[a-z]/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                <span className={/[a-z]/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}>One lowercase letter</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs">
                                                <div className={`w-1.5 h-1.5 rounded-full ${/[0-9]/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                <span className={/[0-9]/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}>One number</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs">
                                                <div className={`w-1.5 h-1.5 rounded-full ${/[!@#$%^&*(),.?":{}|<>]/.test(formData.password) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                                <span className={/[!@#$%^&*(),.?":{}|<>]/.test(formData.password) ? 'text-green-600' : 'text-gray-500'}>One special character (!@#$%...)</span>
                                            </div>
                                        </div>
                                    )}
                                    {errors.password && <p className="mt-0.5 text-xs text-red-500">{errors.password}</p>}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="w-full bg-primary text-white py-2 rounded-xl font-medium hover:opacity-90 transition-all flex items-center justify-center gap-2 mt-3 text-sm"
                                >
                                    Continue <FiArrowRight />
                                </button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-2.5"
                            >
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

                                <div className="flex gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={handleBack}
                                        className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-xl font-medium hover:bg-gray-200 transition-all flex items-center justify-center gap-1.5 text-sm"
                                    >
                                        <FiArrowLeft /> Back
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-[2] bg-primary text-white py-2 rounded-xl font-medium hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 text-sm"
                                    >
                                        {loading ? 'Sending OTP...' : 'Send OTP & Signup'}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </form>

                <div className="mt-4 text-center text-xs text-gray-500">
                    <p>Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link></p>
                </div>
            </motion.div>
        </div>
    );
};

export default Signup;
