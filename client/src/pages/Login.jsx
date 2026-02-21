import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const navigate = useNavigate();
    const { login } = useAuth();

    React.useEffect(() => {
        // Check if server is in sleep mode (10 PM to 10 AM IST)
        const checkServerTime = () => {
            const now = new Date();
            const istOffset = 5.5 * 60 * 60 * 1000;
            const istTime = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + istOffset);
            const hours = istTime.getHours();

            if (hours >= 22 || hours < 10) {
                toast("Connecting to Server... It might take 30-60s to wake up.", {
                    icon: '⏳',
                    duration: 6000,
                    style: {
                        borderRadius: '12px',
                        background: '#333',
                        color: '#fff',
                        fontSize: '12px'
                    },
                });
            }
        };

        checkServerTime();
    }, []);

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
            const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=profile%20email&access_type=offline`;
            window.location.href = url;
        } else if (provider === 'github') {
            const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
            if (!clientId || clientId === 'your_github_client_id') {
                toast.error('GitHub Login not configured');
                return;
            }
            const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=user:email`;
            window.location.href = url;
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4 py-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 w-full max-w-md"
            >
                <div className="mb-3">
                    <Link to="/" className="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-primary transition-colors">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Home
                    </Link>
                </div>
                <div className="text-center mb-4">
                    <h2 className="text-xl font-bold text-gray-900 mb-0.5">Login to ShowYourBuild</h2>
                    <p className="text-gray-500 text-xs">Welcome back! Please enter your details.</p>
                </div>

                {/* Social Login Icons */}
                <div className="flex gap-2 mb-3">
                    <button
                        onClick={() => handleSocialLogin('google')}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
                        aria-label="Continue with Google"
                    >
                        <FcGoogle size={18} />
                        <span className="text-xs font-medium text-gray-700">Google</span>
                    </button>
                    <button
                        onClick={() => handleSocialLogin('github')}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
                        aria-label="Continue with GitHub"
                    >
                        <FaGithub size={18} className="text-gray-900" />
                        <span className="text-xs font-medium text-gray-700">GitHub</span>
                    </button>

                </div>

                <div className="flex items-center my-3">
                    <div className="flex-1 border-t border-gray-200"></div>
                    <span className="px-3 text-xs text-gray-400 font-medium uppercase">or</span>
                    <div className="flex-1 border-t border-gray-200"></div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Enter your email"
                            className={`w-full px-3 py-2 rounded-xl border ${touched.email && errors.email
                                ? 'border-red-500 focus:ring-red-500'
                                : touched.email && !errors.email
                                    ? 'border-green-500 focus:ring-green-500'
                                    : 'border-gray-300 focus:ring-primary'
                                } focus:ring-2 focus:border-transparent outline-none transition-all text-sm`}
                        />
                        {touched.email && errors.email && (
                            <p className="mt-0.5 text-xs text-red-500">{errors.email}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={password}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Enter your password"
                            className={`w-full px-3 py-2 rounded-xl border ${touched.password && errors.password
                                ? 'border-red-500 focus:ring-red-500'
                                : touched.password && !errors.password
                                    ? 'border-green-500 focus:ring-green-500'
                                    : 'border-gray-300 focus:ring-primary'
                                } focus:ring-2 focus:border-transparent outline-none transition-all text-sm`}
                        />
                        {touched.password && errors.password && (
                            <p className="mt-0.5 text-xs text-red-500">{errors.password}</p>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary text-white py-2 rounded-xl font-medium hover:opacity-90 transition-all mt-3 disabled:opacity-50 text-sm"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div className="mt-4 text-center text-xs text-gray-500">
                    <p>Don't have an account? <Link to="/sign-up" className="text-primary font-semibold hover:underline">Sign up</Link></p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
