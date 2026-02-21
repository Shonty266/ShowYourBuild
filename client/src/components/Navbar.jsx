import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiSearch, FiPlus, FiUser, FiLogOut, FiLayout, FiBell, FiCheck, FiShield, FiGrid, FiMenu } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import logo from '../assets/logo.png';

const Navbar = () => {
    const { user, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const dropdownRef = useRef(null);
    const notificationRef = useRef(null);
    const location = useLocation();

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setIsNotificationOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownRef, notificationRef]);

    useEffect(() => {
        if (user) {
            fetchNotifications();
            // Poll for notifications every 15 seconds for timely collaboration invites
            const interval = setInterval(fetchNotifications, 15000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const { data } = await axios.get('/api/notifications');
            // Show only the 10 most recent notifications
            setNotifications(data.slice(0, 10));
            // Keep unread count accurate for all fetched notifications
            setUnreadCount(data.filter(n => !n.read).length);
        } catch (error) {
            console.error('Error fetching notifications');
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await axios.put('/api/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
            toast.success('All marked as read');
        } catch (error) {
            toast.error('Failed to mark read');
        }
    };

    const handleCollaborationResponse = async (projectId, status, notificationId) => {
        try {
            await axios.put(`/api/projects/${projectId}/teammates/respond`, { status });

            // Mark notification as read
            await axios.put(`/api/notifications/${notificationId}/read`);

            // Update local state
            setNotifications(prev => prev.map(n =>
                n._id === notificationId ? { ...n, read: true } : n
            ));
            setUnreadCount(prev => Math.max(0, prev - 1));

            if (status === 'accepted') {
                toast.success('Project accepted! It will now show on your profile.');
            } else {
                toast.success('Collaboration declined.');
            }
        } catch (error) {
            console.error('Error responding to collaboration:', error);
            toast.error('Failed to respond to invitation');
        }
    };

    const handleLogout = () => {
        logout();
        toast.success('Successfully logged out');
        setIsDropdownOpen(false);
    };

    // Don't show navbar on login/signup pages
    if (['/login', '/sign-up', '/verify-email', '/onboarding'].includes(location.pathname)) {
        return null;
    }

    // Helper for time ago
    const timeAgo = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + "y ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + "mo ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + "d ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + "h ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + "m ago";
        return "just now";
    };

    return (
        <header className={`sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-blue-100 px-10 py-3 flex items-center ${user ? 'justify-between' : 'justify-center'} md:justify-between transition-all duration-300 relative`}>
            <div className="flex items-center gap-4">
                <Link to="/" className="text-xl font-bold tracking-tight text-gray-900 no-underline flex items-center gap-2">
                    <img src={logo} alt="ShowYourBuild Logo" className="h-12 md:h-12 rounded-xl object-contain mix-blend-multiply" />
                </Link>

                <nav className="items-center gap-4 hidden md:flex">
                    <Link to="/explore" className={`text-sm font-medium text-gray-500 transition-colors hover:text-primary hover:bg-primary/5 px-4 py-2 rounded-xl ${location.pathname === '/explore' ? 'text-primary bg-primary/5' : 'text-gray-600'}`}>
                        Explore
                    </Link>
                </nav>
            </div>

            <div className="flex items-center gap-4">
                {user ? (
                    <>
                        {user.isAdmin ? (
                            <Link to="/admin" className="hidden md:flex items-center gap-2 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/5 hover:text-primary transition-colors">
                                <FiGrid size={16} />
                                <span>Dashboard</span>
                            </Link>
                        ) : (
                            <Link to="/create-project" className={`hidden md:flex items-center gap-2 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/5 hover:text-primary transition-colors ${location.pathname === '/create-project' ? 'text-primary bg-primary/5' : 'text-gray-600'}`}>
                                <FiPlus size={16} />
                                <span>Post</span>
                            </Link>
                        )}

                        {/* Notifications */}
                        <div className="relative " ref={notificationRef}>
                            <button
                                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                                className="flex items-center justify-center relative hover:bg-blue-50 p-2 rounded-full transition-colors border border-transparent hover:border-blue-100 text-gray-600"
                            >
                                <FiBell size={20} />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                                )}
                            </button>

                            {isNotificationOpen && (
                                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl shadow-blue-100/50 border border-blue-100 py-2 overflow-hidden animate-in slide-in-from-top-2 fade-in duration-200 z-50">
                                    <div className="px-4 py-3 border-b border-blue-50 mb-1 flex justify-between items-center">
                                        <p className="text-sm font-semibold text-gray-900">Notifications</p>
                                        {unreadCount > 0 && (
                                            <button
                                                onClick={handleMarkAllRead}
                                                className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1"
                                            >
                                                <FiCheck size={12} /> Mark all read
                                            </button>
                                        )}
                                    </div>

                                    <div className="max-h-96 overflow-y-auto custom-scrollbar">
                                        {notifications.length > 0 ? (
                                            notifications.map((notification) => (
                                                <div
                                                    key={notification._id}
                                                    className={`px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 relative ${!notification.read ? (notification.type === 'collaboration' ? 'bg-violet-50/40' : 'bg-blue-50/30') : ''}`}
                                                >
                                                    <div className="flex gap-3">
                                                        <Link to={`/profile/${notification.sender?.username}`}>
                                                            <img
                                                                src={notification.sender?.avatar || `https://ui-avatars.com/api/?name=${notification.sender?.username || 'User'}`}
                                                                alt="sender"
                                                                className="w-10 h-10 rounded-full object-cover border border-gray-100 flex-shrink-0 hover:opacity-80 transition-opacity"
                                                            />
                                                        </Link>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm text-gray-800">
                                                                <Link to={`/profile/${notification.sender?.username}`} className="font-semibold hover:underline decoration-primary underline-offset-2">
                                                                    {notification.sender?.username}
                                                                </Link>
                                                                {notification.type === 'like' && ' liked your project '}
                                                                {notification.type === 'comment' && ' commented on your project '}
                                                                {notification.type === 'reply' && ' replied to your comment on '}
                                                                {notification.type === 'follow' && ' started following you'}
                                                                {notification.type === 'signup' && ' joined the platform'}
                                                                {notification.type === 'collaboration' && ' invited you to collaborate on '}
                                                                {notification.project && (
                                                                    <span className="font-medium text-primary truncate block sm:inline">
                                                                        {notification.project.title}
                                                                    </span>
                                                                )}
                                                            </p>
                                                            {notification.type === 'collaboration' && !notification.read && (
                                                                <div className="mt-2 flex gap-2" onClick={e => e.stopPropagation()}>
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); handleCollaborationResponse(notification.project?._id, 'accepted', notification._id); }}
                                                                        className="px-3 py-1 bg-primary text-white text-xs font-bold rounded-xl hover:opacity-90 transition-all"
                                                                    >
                                                                        ✓ Accept
                                                                    </button>
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); handleCollaborationResponse(notification.project?._id, 'declined', notification._id); }}
                                                                        className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-xl hover:bg-gray-200 transition-all"
                                                                    >
                                                                        ✗ Decline
                                                                    </button>
                                                                </div>
                                                            )}
                                                            <p className="text-xs text-gray-400 mt-1">{timeAgo(notification.createdAt)}</p>
                                                        </div>
                                                        {!notification.read && (
                                                            <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="px-4 py-4 text-center text-gray-400">
                                                <p className="text-sm">No notifications yet</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="relative hidden md:block" ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-2 hover:bg-blue-50 p-1 rounded-full transition-colors border border-transparent hover:border-blue-100"
                            >
                                <img
                                    src={user.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
                                    alt="Avatar"
                                    className="w-8 h-8 rounded-full bg-blue-100 object-cover border border-white shadow-sm"
                                />
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl shadow-blue-100/50 border border-blue-100 py-2 overflow-hidden animate-in slide-in-from-top-2 fade-in duration-200">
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
                                    {!user.isAdmin && (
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
                    </>
                ) : (
                    <div className="hidden md:flex items-center gap-3">
                        <Link to="/explore" className="md:hidden text-sm font-medium text-gray-600 hover:text-black transition-colors">Explore</Link>
                        <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-black transition-colors">Login</Link>
                        <Link to="/sign-up" className="bg-primary text-white px-5 py-2 rounded-xl text-sm font-medium hover:scale-105 active:scale-95 transition-transform shadow-md hover:shadow-lg">Sign Up</Link>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Navbar;
