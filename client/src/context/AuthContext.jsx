import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import Loader from '../components/Loader';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Configure axios defaults
    axios.defaults.withCredentials = true;
    const API_URL = window.location.hostname === 'localhost'
        ? (import.meta.env.VITE_API_URL || 'http://localhost:5000')
        : 'https://show-your-build-server.vercel.app';
    axios.defaults.baseURL = API_URL;

    useEffect(() => {
        checkUserStatus();
    }, []);

    const checkUserStatus = async () => {
        try {
            const { data } = await axios.get('/auth/me');
            setUser(data);
            return data;
        } catch (error) {
            setUser(null);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        const { data } = await axios.post('/auth/login', { email, password });
        setUser(data);
        return data;
    };

    const register = async (userData) => {
        const { data } = await axios.post('/auth/register', userData);
        return data;
    };

    const verifyOtp = async (email, otp) => {
        const { data } = await axios.post('/auth/verify-otp', { email, otp });
        setUser(data);
        return data;
    };

    const logout = async () => {
        await axios.post('/auth/logout');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, verifyOtp, logout, loading, checkUserStatus }}>
            {loading ? <Loader /> : children}
        </AuthContext.Provider>
    );
};
