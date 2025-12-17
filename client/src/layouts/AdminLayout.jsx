import React, { useRef, useEffect } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { FiUsers, FiLayout, FiUser, FiMenu, FiGrid, FiHome, FiChevronsLeft, FiChevronsRight, FiShield } from 'react-icons/fi';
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

const MobileAdminTabs = ({ navItems }) => {
    const location = useLocation();
    const [isVisible, setIsVisible] = useState(true);
    const lastScrollY = useRef(0);

    useEffect(() => {
        let ticking = false;

        const handleScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const currentScrollY = window.scrollY;
                    const prevScrollY = lastScrollY.current;
                    const threshold = 10; // Minimum scroll distance to trigger update

                    if (Math.abs(currentScrollY - prevScrollY) > threshold) {
                        if (currentScrollY < 50) {
                            setIsVisible(true);
                        } else if (currentScrollY > prevScrollY) {
                            setIsVisible(false); // Scrolling DOWN
                        } else {
                            setIsVisible(true); // Scrolling UP
                        }
                        lastScrollY.current = currentScrollY;
                    }
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (location.pathname === '/admin/profile') return null;

    return (
        <div className={`md:hidden sticky top-[50px] z-20 bg-gray-50/95 backdrop-blur-sm px-4 py-3 transition-transform duration-300 ease-in-out ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
            }`}>
            <div className="flex p-1 bg-white border border-gray-200 rounded-xl shadow-sm">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.end}
                        className={({ isActive }) => `flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all duration-200 ${isActive
                            ? 'bg-primary text-white shadow-md'
                            : 'text-gray-500 hover:bg-gray-50'
                            }`}
                    >
                        <item.icon size={16} />
                        {item.label}
                    </NavLink>
                ))}
            </div>
        </div>
    );
};

const AdminLayout = () => {
    const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
    const location = useLocation();

    const navItems = [
        { path: '/admin', icon: FiGrid, label: 'Dashboard', end: true },
        { path: '/admin/users', icon: FiUsers, label: 'Users' },
        { path: '/admin/projects', icon: FiLayout, label: 'Projects' },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar - Hidden on Mobile */}
            <div className={`hidden md:block fixed inset-y-0 left-0 z-10 bg-white border-r border-gray-100 transform transition-all duration-500 ease-in-out 
                ${isDesktopCollapsed ? 'md:w-20' : 'md:w-64'}
                md:fixed md:top-16 md:h-[calc(100vh-4rem)] md:translate-x-0 overflow-visible`}
            >
                <div className="flex flex-col h-full pt-4">
                    {/* Collapse Toggle for Desktop */}


                    <div className={`px-6 pb-4 flex items-center ${isDesktopCollapsed ? 'justify-center' : 'justify-between'} flex-shrink-0`}>
                        <div className={`transition-all duration-200 overflow-hidden ${isDesktopCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                            <h2 className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                                Admin Menu
                            </h2>
                        </div>
                        <div className="hidden md:flex relative group">
                            <button
                                onClick={() => setIsDesktopCollapsed(!isDesktopCollapsed)}
                                className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                            >
                                {isDesktopCollapsed ? <FiChevronsRight size={20} /> : <FiChevronsLeft size={20} />}
                            </button>
                            {/* Tooltip */}
                            <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-[60] whitespace-nowrap pointer-events-none">
                                {isDesktopCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                            </div>
                        </div>
                    </div>

                    <nav className="flex-1 px-4 space-y-2 overflow-y-auto overflow-x-hidden custom-scrollbar">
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
                <div className="w-full">
                    {/* Mobile Admin Navigation Tabs */}
                    <MobileAdminTabs navItems={navItems} />

                    <div className="hidden md:block">
                        <AdminBreadcrumbs />
                    </div>
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
