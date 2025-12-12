import React, { useRef, useEffect } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { FiUsers, FiLayout, FiUser, FiMenu, FiBarChart2, FiHome, FiChevronsLeft, FiChevronsRight, FiShield } from 'react-icons/fi';
import { useState } from 'react';

const AdminBreadcrumbs = () => {
    const location = useLocation();
    const [isVisible, setIsVisible] = useState(true);
    const lastScrollY = useRef(0);

    // --- Scroll Logic ---
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            if (currentScrollY < 50) {
                setIsVisible(true);
                lastScrollY.current = currentScrollY;
                return;
            }
            if (currentScrollY > lastScrollY.current && isVisible) {
                setIsVisible(false); // Scrolling DOWN
            } else if (currentScrollY < lastScrollY.current && !isVisible) {
                setIsVisible(true); // Scrolling UP
            }
            lastScrollY.current = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isVisible]);

    const pathnames = location.pathname.split('/').filter((x) => x);
    const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    if (location.pathname === '/admin') return null;

    return (
        <nav
            className={`flex px-6 py-3 text-gray-700 border-b border-gray-100 bg-white/50 backdrop-blur-sm z-30 sticky top-16 transition-all duration-300 ease-in-out ${isVisible
                ? 'translate-y-0 opacity-100'
                : '-translate-y-full opacity-0 pointer-events-none'
                }`}
            aria-label="Breadcrumb"
        >
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
                <li className="inline-flex items-center">
                    <Link to="/admin" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-black transition-colors">
                        <FiHome className="w-4 h-4 mr-2" />
                        Admin
                    </Link>
                </li>
                {pathnames.slice(1).map((value, index) => { // slice(1) to skip 'admin' as we manually added it
                    const to = `/admin/${pathnames.slice(1, index + 1).join('/')}`;
                    const isLast = index === pathnames.slice(1).length - 1;
                    let decodeValue = decodeURIComponent(value);
                    if (decodeValue.length > 20) decodeValue = 'Details';

                    return (
                        <li key={to}>
                            <div className="flex items-center">
                                <FiChevronsRight className="w-4 h-4 text-gray-400" />
                                {isLast ? (
                                    <span className="ml-1 text-sm font-medium text-primary md:ml-2">
                                        {capitalize(decodeValue)}
                                    </span>
                                ) : (
                                    <Link
                                        to={to}
                                        className="ml-1 text-sm font-medium text-gray-500 hover:text-black md:ml-2 transition-colors"
                                    >
                                        {capitalize(decodeValue)}
                                    </Link>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};

const AdminLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
    const location = useLocation();

    const navItems = [
        { path: '/admin', icon: FiBarChart2, label: 'Dashboard', end: true },
        { path: '/admin/users', icon: FiUsers, label: 'Users' },
        { path: '/admin/projects', icon: FiLayout, label: 'Projects' },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-10 bg-white border-r border-gray-100 transform transition-all duration-300 ease-in-out 
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
                ${isDesktopCollapsed ? 'md:w-20 overflow-visible' : 'md:w-64 overflow-y-auto overflow-x-hidden'}
                w-64 md:fixed md:top-16 md:h-screen md:translate-x-0`}
            >
                <div className="flex flex-col min-h-full pt-4">
                    {/* Collapse Toggle for Desktop */}


                    <div className={`px-6 pb-4 flex items-center ${isDesktopCollapsed ? 'justify-center' : 'justify-between'}`}>
                        <div className={`transition-all duration-200 overflow-hidden ${isDesktopCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                            <h2 className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                                Admin Menu
                            </h2>
                        </div>
                        <div className="hidden md:flex">
                            <button
                                onClick={() => setIsDesktopCollapsed(!isDesktopCollapsed)}
                                className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                            >
                                {isDesktopCollapsed ? <FiChevronsRight size={20} /> : <FiChevronsLeft size={20} />}
                            </button>
                        </div>
                    </div>

                    <nav className="flex-1 px-4 space-y-2">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) => `relative group flex items-center px-2 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${isActive
                                    ? 'bg-primary text-white shadow-primary/30'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                                    } ${isDesktopCollapsed ? 'justify-center' : 'gap-3'}`}
                            >
                                <item.icon size={20} className="flex-shrink-0" />
                                <span className={`transition-all duration-200 ${isDesktopCollapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-auto flex justify-center opacity-100'}`}>
                                    {item.label}
                                </span>

                                {/* Custom Tooltip */}
                                {isDesktopCollapsed && (
                                    <div className="absolute left-full ml-6 px-3 py-2 bg-gray-800 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap pointer-events-none before:content-[''] before:absolute before:top-1/2 before:-left-1 before:-translate-y-1/2 before:border-4 before:border-transparent before:border-r-gray-800">
                                        {item.label}
                                    </div>
                                )}
                            </NavLink>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <div className={`flex-1 w-full transition-all duration-300 ${isDesktopCollapsed ? 'md:ml-20' : 'md:ml-64'}`}>
                {/* Mobile toggle */}
                <button
                    className="md:hidden fixed bottom-6 right-6 z-50 p-4 bg-primary text-white rounded-full shadow-xl"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                >
                    <FiMenu size={24} />
                </button>

                <div className="w-full">
                    <AdminBreadcrumbs />
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
