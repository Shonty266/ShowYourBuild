import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    HiHome, HiOutlineHome,
    HiMagnifyingGlass, HiOutlineMagnifyingGlass,
    HiPlusCircle, HiOutlinePlusCircle,
    HiUser, HiOutlineUser,
    HiArrowRightOnRectangle, HiOutlineArrowRightOnRectangle,
    HiRectangleStack, HiOutlineRectangleStack
} from 'react-icons/hi2';
import { FiUser, FiLayout, FiLogOut, FiShield, FiGrid, FiUsers } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const MobileNavbar = () => {
    const location = useLocation();
    const { user, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const isActive = (path) => location.pathname === path;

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

    const navItems = [
        {
            path: '/',
            iconActive: HiHome,
            iconInactive: HiOutlineHome,
            label: 'Home'
        },
        {
            path: '/explore',
            iconActive: HiMagnifyingGlass,
            iconInactive: HiOutlineMagnifyingGlass,
            label: 'Explore'
        },
        // Post or Dashboard
        ...(user ? (
            user.isAdmin ? [{
                path: '/admin',
                iconActive: FiGrid,
                iconInactive: FiGrid,
                label: 'Dashboard'
            }] : [{
                path: '/create-project',
                iconActive: HiPlusCircle,
                iconInactive: HiOutlinePlusCircle,
                label: 'Post'
            }]
        ) : []),
        user
            ? {
                path: user.isAdmin ? '/admin/profile' : '/profile',
                iconActive: HiUser,
                iconInactive: HiOutlineUser,
                label: 'Profile'
            }
            : {
                path: '/login',
                iconActive: HiArrowRightOnRectangle,
                iconInactive: HiOutlineArrowRightOnRectangle,
                label: 'Login'
            }
    ];

    // Don't show on auth pages
    if (['/login', '/sign-up', '/verify-email', '/onboarding'].includes(location.pathname)) {
        return null;
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-100 px-6 pb-6 pt-3 flex justify-between items-end z-50 md:hidden shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.05)] text-gray-500 min-h-[85px]">
            {navItems.map((item) => {
                const active = isActive(item.path);
                const Icon = active ? item.iconActive : item.iconInactive;

                // Profile Avatar with Dropdown
                if (item.label === 'Profile' && user) {
                    return (
                        <div className="relative flex flex-col items-center justify-end w-16" key={item.path} ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className={`flex flex-col items-center gap-1.5 p-2 transition-all duration-300 ${active || isDropdownOpen ? 'text-primary' : 'text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                <div className={`relative p-0.5 rounded-full transition-all duration-300 ${active || isDropdownOpen ? 'ring-2 ring-primary ring-offset-2 scale-110' : ''}`}>
                                    <img
                                        src={user.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
                                        alt="Profile"
                                        className="w-7 h-7 rounded-full object-cover"
                                    />
                                </div>
                                <span className={`text-[11px] font-medium transition-colors ${active || isDropdownOpen ? 'text-primary font-bold' : ''}`}>
                                    {item.label}
                                </span>
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute bottom-full right-0 mb-4 w-60 bg-white rounded-2xl shadow-xl shadow-blue-100/50 border border-blue-100 py-2 overflow-hidden animate-slide-in-up origin-bottom-right">
                                    <div className="px-4 py-3 border-b border-blue-50 mb-1">
                                        <p className="text-sm font-medium text-gray-900 truncate">{user.username}</p>
                                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                    </div>

                                    <Link
                                        to={user.isAdmin ? "/admin/profile" : "/profile"}
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        <FiUser size={16} className="text-gray-600" />
                                        Profile
                                    </Link>
                                    {user.isAdmin ? (
                                        <>
                                            <Link
                                                to="/admin/users"
                                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                                onClick={() => setIsDropdownOpen(false)}
                                            >
                                                <FiUsers size={16} className="text-gray-600" />
                                                Users
                                            </Link>
                                            <Link
                                                to="/admin/projects"
                                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                                onClick={() => setIsDropdownOpen(false)}
                                            >
                                                <FiLayout size={16} className="text-gray-600" />
                                                Projects
                                            </Link>
                                        </>
                                    ) : (
                                        <Link
                                            to="/projects"
                                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors"
                                            onClick={() => setIsDropdownOpen(false)}
                                        >
                                            <FiLayout size={16} className="text-gray-600" />
                                            My Projects
                                        </Link>
                                    )}



                                    <div className="border-t border-blue-50 my-1"></div>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors text-left"
                                    >
                                        <FiLogOut size={16} />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                }

                // Standard Links
                return (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`group flex flex-col items-center justify-end w-16 gap-1.5 p-2 transition-all duration-300 ${active ? 'text-primary' : 'text-gray-400 hover:text-gray-600'
                            }`}
                    >
                        <div className={`relative transition-transform duration-300 ${active ? 'scale-110 -translate-y-1' : 'group-active:scale-95'}`}>
                            <Icon size={28} strokeWidth={active ? 0 : 1.5} />
                            {active && (
                                <span className="absolute -bottom-2 left-1/2 w-1 h-1 bg-primary rounded-full -translate-x-1/2 opacity-0 animate-fade-in"></span>
                            )}
                        </div>
                        <span className={`text-[11px] font-medium transition-colors ${active ? 'text-primary font-bold' : ''}`}>
                            {item.label}
                        </span>
                    </Link>
                );
            })}
        </div>
    );
};

export default MobileNavbar;
