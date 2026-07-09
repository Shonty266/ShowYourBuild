import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import { motion } from 'framer-motion';

const SocialCallback = () => {
    const { provider } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { checkUserStatus } = useAuth();
    const processedRef = useRef(false);

    useEffect(() => {
        const handleCallback = async () => {
            if (processedRef.current) return;
            processedRef.current = true;

            const searchParams = new URLSearchParams(location.search);
            const code = searchParams.get('code');
            const error = searchParams.get('error');

            if (error) {
                toast.error('Social login failed');
                navigate('/login');
                return;
            }

            if (!code) {
                toast.error('No authorization code found');
                navigate('/login');
                return;
            }

            try {
                const isLocal = window.location.hostname === 'localhost';
                const apiUrl = isLocal
                    ? (import.meta.env.VITE_API_URL || 'http://localhost:5000')
                    : 'https://show-your-build-server.vercel.app';
                const redirectUri = `${window.location.origin}/auth/callback/${provider}`;

                // Exchange code for token/session
                // We use withCredentials: true if the backend sets a cookie
                await axios.post(
                    `${apiUrl}/auth/${provider}`,
                    { code, redirectUri },
                    { withCredentials: true }
                );

                const user = await checkUserStatus(); // Refresh auth context
                toast.success(`Successfully logged in with ${provider}!`);

                if (user && user.isAdmin) {
                    navigate('/admin');
                    return;
                }

                if (user && (!user.profession || !user.experience || !user.goal)) {
                    navigate('/onboarding');
                } else {
                    navigate('/');
                }
            } catch (err) {
                console.error('Social login error:', err);
                const msg = err.response?.data?.message || 'Social login failed';
                toast.error(msg);
                navigate('/login');
            }
        };

        handleCallback();
    }, [provider, location, navigate, checkUserStatus]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center min-h-screen"
        >
            <Loader />
            <p className="mt-4 text-gray-500">Completing login...</p>
        </motion.div>
    );
};

export default SocialCallback;
