import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiLayers, FiZap, FiTarget, FiActivity, FiGlobe } from 'react-icons/fi';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const navigate = useNavigate();
    const { login } = useAuth();

    const validateField = (name, value) => {
        let error = '';

        switch (name) {
            case 'email':
                if (!value) error = 'Email is required';
                else if (!/\S+@\S+\.\S+/.test(value)) error = 'Please enter a valid email';
                break;
            case 'password':
                if (!value) error = 'Password is required';
                else if (value.length < 6) error = 'Password must be at least 6 characters';
                break;
            default:
                break;
        }

        return error;
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouched({ ...touched, [name]: true });
        setErrors({ ...errors, [name]: validateField(name, value) });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'email') setEmail(value);
        else if (name === 'password') setPassword(value);

        if (touched[name]) {
            setErrors({ ...errors, [name]: validateField(name, value) });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate all fields
        const newErrors = {
            email: validateField('email', email),
            password: validateField('password', password)
        };

        setErrors(newErrors);
        setTouched({ email: true, password: true });

        // Check if there are any errors
        if (Object.values(newErrors).some(error => error)) {
            return;
        }

        setLoading(true);
        try {
            const userData = await login(email, password);
            toast.success('Login successful!');
            if (userData.isAdmin) {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Failed to login';
            toast.error(errorMessage);

            if (errorMessage.includes('verify')) {
                navigate('/verify-email', { state: { email } });
            }
        } finally {
            setLoading(false);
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
            const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=profile%20email&access_type=offline`;
            window.location.href = url;
        } else if (provider === 'github') {
            const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
            if (!clientId || clientId === 'your_github_client_id') {
                toast.error('GitHub Login not configured');
                return;
            }
            const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email`;
            window.location.href = url;
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50/50 p-4 md:p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden grid grid-cols-1 md:grid-cols-10 max-h-[90vh]"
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
                                Your projects. <br />
                                Your subdomain.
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
                <div className="col-span-1 md:col-span-6 flex flex-col p-6 sm:p-8 overflow-y-auto custom-scrollbar justify-center">
                    <div>
                        {/* Mobile Logo */}
                        <div className="flex md:hidden justify-between items-center mb-6">
                            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary transition-colors">
                                <FiArrowLeft /> Back
                            </Link>
                            <span className="text-xs font-bold text-primary">ShowYourBuild</span>
                        </div>

                        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Welcome Back</h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Log in to manage your vanity subdomain and showcase your creations.
                        </p>
                    </div>

                    {/* Social Authentication */}
                    <div className="grid grid-cols-2 gap-3 mt-6">
                        <button
                            onClick={() => handleSocialLogin('google')}
                            className="flex items-center justify-center gap-2 h-10 px-3 rounded-md border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all font-medium text-xs text-gray-700 focus:outline-none"
                        >
                            <FcGoogle size={16} />
                            Google
                        </button>
                        <button
                            onClick={() => handleSocialLogin('github')}
                            className="flex items-center justify-center gap-2 h-10 px-3 rounded-md border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all font-medium text-xs text-gray-700 focus:outline-none"
                        >
                            <FaGithub size={16} className="text-gray-900" />
                            GitHub
                        </button>
                    </div>

                    <div className="flex items-center my-4">
                        <div className="flex-1 border-t border-gray-100"></div>
                        <span className="px-3 text-[9px] text-gray-400 font-bold uppercase tracking-wider">or email login</span>
                        <div className="flex-1 border-t border-gray-100"></div>
                    </div>

                    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-[10px] font-semibold text-gray-700 mb-1 uppercase tracking-wider">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={email}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder="name@example.com"
                                    className={`w-full px-3 h-10 rounded-md border ${touched.email && errors.email
                                        ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500'
                                        : touched.email && !errors.email
                                            ? 'border-green-500 focus:ring-green-500/20 focus:border-green-500'
                                            : 'border-gray-200 focus:ring-primary/20 focus:border-primary'
                                        } focus:ring-4 outline-none transition-all text-xs bg-gray-50/50 hover:bg-white`}
                                />
                                {touched.email && errors.email && (
                                    <p className="mt-1 text-[10px] text-red-500 font-medium">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-[10px] font-semibold text-gray-700 mb-1 uppercase tracking-wider">Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={password}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    placeholder="Enter password"
                                    className={`w-full px-3 h-10 rounded-md border ${touched.password && errors.password
                                        ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500'
                                        : touched.password && !errors.password
                                            ? 'border-green-500 focus:ring-green-500/20 focus:border-green-500'
                                            : 'border-gray-200 focus:ring-primary/20 focus:border-primary'
                                        } focus:ring-4 outline-none transition-all text-xs bg-gray-50/50 hover:bg-white`}
                                />
                                {touched.password && errors.password && (
                                    <p className="mt-1 text-[10px] text-red-500 font-medium">{errors.password}</p>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary text-white h-10 rounded-md font-semibold hover:bg-primary/95 transition-all mt-4 disabled:opacity-50 text-xs shadow-lg shadow-primary/10 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                'Log In'
                            )}
                        </button>
                    </form>

                    <div className="text-center text-xs text-gray-500 mt-4">
                        Don't have an account?{' '}
                        <Link to="/sign-up" className="text-primary font-bold hover:underline">
                            Create Account
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
