import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { FiMail } from 'react-icons/fi';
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
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4 py-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 w-full max-w-md relative overflow-hidden"
            >
                <div className="text-center mb-4 mt-1">
                    <div className="flex justify-center mb-3">
                        <div className="bg-primary/10 p-3 rounded-full">
                            <FiMail className="w-6 h-6 text-primary" />
                        </div>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-0.5">
                        Verify your email
                    </h2>
                    <p className="text-gray-500 text-xs">
                        Enter the OTP sent to your email address.
                    </p>
                </div>

                <form onSubmit={handleVerify} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            // If email was passed in state, we might want to make it read-only, but 
                            // strictly speaking letting them edit it allows them to fix a typo if they got redirected here manually.
                            // But usually you can't verify an OTP for an email you didn't just register.
                            // However, since we support `resendOtp` taking an email, this works fine.
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
                            placeholder="john@example.com"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1 text-center">OTP Code</label>
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-center text-xl tracking-[0.5em] font-mono"
                            placeholder="••••••"
                            maxLength={6}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <button
                            type="submit"
                            disabled={loading || otp.length < 6}
                            className="w-full bg-primary text-white py-2 rounded-lg font-medium hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                        >
                            {loading ? 'Verifying...' : 'Verify Email'}
                        </button>

                        <button
                            type="button"
                            onClick={handleResendOtp}
                            disabled={resendLoading || !email}
                            className="text-primary text-xs font-medium hover:underline text-center disabled:opacity-50 disabled:no-underline py-1"
                        >
                            {resendLoading ? 'Sending...' : 'Resend OTP'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default VerifyEmail;
