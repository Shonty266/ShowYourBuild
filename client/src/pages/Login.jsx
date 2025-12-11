import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const { login } = useAuth();
    const navigate = useNavigate();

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
            await login(email, password);
            toast.success('Login successful!');
            navigate('/');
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
            const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=profile email&access_type=offline`;
            window.location.href = url;
        } else if (provider === 'github') {
            const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
            if (!clientId || clientId === 'your_github_client_id') {
                toast.error('GitHub Login not configured');
                return;
            }
            const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=user:email`;
            window.location.href = url;
        } else if (provider === 'linkedin') {
            const clientId = import.meta.env.VITE_LINKEDIN_CLIENT_ID;
            if (!clientId || clientId === 'your_linkedin_client_id') {
                toast.error('LinkedIn Login not configured');
                return;
            }
            const url = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=r_liteprofile r_emailaddress`;
            window.location.href = url;
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4 py-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 w-full max-w-md">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Login to ShowYourBuild</h2>
                    <p className="text-gray-500 text-sm">Welcome back! Please enter your details.</p>
                </div>

                {/* Social Login Icons */}
                <div className="flex justify-center gap-3 mb-5">
                    <button
                        onClick={() => handleSocialLogin('google')}
                        className="p-3 rounded-full border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
                        aria-label="Continue with Google"
                    >
                        <FcGoogle size={24} />
                    </button>
                    <button
                        onClick={() => handleSocialLogin('github')}
                        className="p-3 rounded-full border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
                        aria-label="Continue with GitHub"
                    >
                        <FaGithub size={24} className="text-gray-900" />
                    </button>
                    <button
                        onClick={() => handleSocialLogin('linkedin')}
                        className="p-3 rounded-full border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
                        aria-label="Continue with LinkedIn"
                    >
                        <FaLinkedin size={24} className="text-[#0077B5]" />
                    </button>
                </div>

                <div className="flex items-center my-5">
                    <div className="flex-1 border-t border-gray-200"></div>
                    <span className="px-4 text-xs text-gray-400 font-medium uppercase">or</span>
                    <div className="flex-1 border-t border-gray-200"></div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Enter your email"
                            className={`w-full px-4 py-2.5 rounded-lg border ${touched.email && errors.email
                                ? 'border-red-500 focus:ring-red-500'
                                : touched.email && !errors.email
                                    ? 'border-green-500 focus:ring-green-500'
                                    : 'border-gray-300 focus:ring-primary'
                                } focus:ring-2 focus:border-transparent outline-none transition-all text-sm`}
                        />
                        {touched.email && errors.email && (
                            <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={password}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Enter your password"
                            className={`w-full px-4 py-2.5 rounded-lg border ${touched.password && errors.password
                                ? 'border-red-500 focus:ring-red-500'
                                : touched.password && !errors.password
                                    ? 'border-green-500 focus:ring-green-500'
                                    : 'border-gray-300 focus:ring-primary'
                                } focus:ring-2 focus:border-transparent outline-none transition-all text-sm`}
                        />
                        {touched.password && errors.password && (
                            <p className="mt-1 text-xs text-red-500">{errors.password}</p>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary text-white py-2.5 rounded-lg font-medium hover:opacity-90 transition-all mt-4 disabled:opacity-50"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-500">
                    <p>Don't have an account? <Link to="/sign-up" className="text-primary font-semibold hover:underline">Sign up</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Login;
