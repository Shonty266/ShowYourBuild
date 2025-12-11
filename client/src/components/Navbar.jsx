import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiSearch, FiPlus, FiUser, FiLogOut, FiLayout } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const location = useLocation();

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownRef]);

    const handleLogout = () => {
        logout();
        toast.success('Successfully logged out');
        setIsDropdownOpen(false);
    };

    // Don't show navbar on login/signup pages
    if (['/login', '/sign-up', '/verify-email', '/onboarding'].includes(location.pathname)) {
        return null;
    }

    return (
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-blue-100 px-8 py-3 flex items-center justify-between transition-all duration-300">
            <div className="flex items-center gap-8">
                <Link to="/" className="text-xl font-bold tracking-tight text-gray-900 no-underline flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                        S
                    </div>
                    <span>ShowYourBuild</span>
                </Link>

                <nav className="hidden md:flex items-center gap-6">
                    <Link to="/explore" className={`text-sm font-medium text-gray-500 transition-colors hover:text-primary hover:bg-blue-50 px-4 py-2 rounded-md ${location.pathname === '/explore' ? 'text-primary' : 'text-gray-600'}`}>
                        Explore
                    </Link>
                </nav>
            </div>

            <div className="flex items-center gap-4">
                {user ? (
                    <>
                        <Link to="/create-project" className="flex items-center gap-2 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-50 transition-colors">
                            <FiPlus size={16} />
                            <span>Post</span>
                        </Link>

                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-2 hover:bg-blue-50 p-1 rounded-full transition-colors border border-transparent hover:border-blue-100"
                            >
                                <img
                                    src={user.avatar?.startsWith('http') ? user.avatar : `http://localhost:5000${user.avatar}`}
                                    alt="Avatar"
                                    className="w-8 h-8 rounded-full bg-blue-100 object-cover border border-white shadow-sm"
                                />
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl shadow-blue-100/50 border border-blue-100 py-2 overflow-hidden animate-in slide-in-from-top-2 fade-in duration-200">
                                    <div className="px-4 py-3 border-b border-blue-50 mb-1">
                                        <p className="text-sm font-medium text-gray-900 truncate">{user.username}</p>
                                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                    </div>

                                    <Link
                                        to="/profile"
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        <FiUser size={16} className="text-gray-600" />
                                        Profile
                                    </Link>
                                    <Link
                                        to="/projects"
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        <FiLayout size={16} className="text-gray-600" />
                                        My Projects
                                    </Link>

                                    <div className="border-t border-blue-50 my-1"></div>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors text-left"
                                    >
                                        <FiLogOut size={16} />
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex items-center gap-3">
                        <Link to="/explore" className="md:hidden text-sm font-medium text-gray-600 hover:text-black transition-colors">Explore</Link>
                        <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-black transition-colors">Login</Link>
                        <Link to="/sign-up" className="bg-primary text-white px-5 py-2 rounded-full text-sm font-medium hover:scale-105 active:scale-95 transition-transform shadow-md hover:shadow-lg">Sign Up</Link>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Navbar;
