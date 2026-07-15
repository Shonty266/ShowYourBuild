import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { FiMail, FiArrowLeft, FiZap, FiGlobe, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const VerifyEmail = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { verifyOtp } = useAuth();

    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);

    useEffect(() => {
        if (location.state && location.state.email) {
            setEmail(location.state.email);
        }
    }, [location]);

    const handleVerify = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = await verifyOtp(email, otp);
            toast.success('Account verified successfully!');
            if (data.isAdmin) {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid or expired OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (!email) {
            toast.error('Please enter your email address first');
            return;
        }
        setResendLoading(true);
        try {
            await axios.post('/auth/resend-otp', { email });
            toast.success('OTP resent successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to resend OTP');
        } finally {
            setResendLoading(false);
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
                                Secure your <br />
                                account.
                            </h1>
                            <p className="text-white/80 text-xs leading-relaxed font-light">
                                Enter the secure one-time passcode sent to your inbox to authenticate your account and active your vanity subdomain space.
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
                <div className="col-span-1 md:col-span-6 flex flex-col p-6 sm:p-8 overflow-y-auto custom-scrollbar justify-center text-center">
                    <div className="flex justify-center mb-2">
                        <div className="bg-[#023e8a]/10 p-3 rounded-full">
                            <FiMail className="w-6 h-6 text-[#023e8a]" />
                        </div>
                    </div>

                    <div>
                        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                            Verify Email
                        </h2>
                        <p className="mt-1 text-xs text-gray-500 leading-relaxed">
                            We've sent a 6-digit OTP code to <span className="font-semibold text-gray-800">{email || 'your email'}</span>.
                        </p>
                    </div>

                    <form onSubmit={handleVerify} className="space-y-4 mt-6 text-left">
                        <div className="space-y-3">
                            <div>
                                <label className="block text-[10px] font-semibold text-gray-700 mb-1 uppercase tracking-wider">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-3 h-10 rounded-md border border-gray-200 focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all text-xs bg-gray-50/50 hover:bg-white"
                                    placeholder="name@example.com"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-semibold text-gray-700 mb-1 uppercase tracking-wider text-center">OTP Code</label>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    className="w-full px-3 h-10 rounded-md border border-gray-200 focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all text-center text-xl tracking-[0.5em] font-mono bg-gray-50/50 hover:bg-white"
                                    placeholder="••••••"
                                    maxLength={6}
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 pt-2">
                            <button
                                type="submit"
                                disabled={loading || otp.length < 6}
                                className="w-full bg-primary text-white h-10 rounded-md font-semibold hover:bg-primary/95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-xs shadow-lg shadow-primary/10"
                            >
                                {loading ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        Verify Email <FiCheck />
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={resendLoading || !email}
                                className="text-primary text-[10px] font-bold hover:underline text-center disabled:opacity-50 disabled:no-underline py-1.5"
                            >
                                {resendLoading ? 'Resending Code...' : 'Resend OTP Code'}
                            </button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

export default VerifyEmail;
