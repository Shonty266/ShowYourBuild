import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';

const Breadcrumbs = () => {
    const location = useLocation();
    const [isVisible, setIsVisible] = useState(true);
    // We use useRef to store the last scroll position so updating it doesn't trigger a re-render
    const lastScrollY = useRef(0);



    // --- Scroll Logic ---
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            // Threshold to prevent jittering at the very top of the page.
            if (currentScrollY < 50) {
                setIsVisible(true);
                lastScrollY.current = currentScrollY;
                return;
            }

            // Determine scroll direction
            if (currentScrollY > lastScrollY.current && isVisible) {
                setIsVisible(false); // Scrolling DOWN
            } else if (currentScrollY < lastScrollY.current && !isVisible) {
                setIsVisible(true); // Scrolling UP
            }

            // Update last scroll position
            lastScrollY.current = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, [isVisible]);

    // --- Breadcrumb Generation Logic ---
    const pathnames = location.pathname.split('/').filter((x) => x);
    const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    // --- Existing Route Check ---
    // Don't show breadcrumbs on home page, login, or signup pages
    const excludedRoutes = ['/', '/login', '/sign-up', '/verify-email', '/onboarding', '/admin', '/admin/users', '/admin/projects', '/admin/profile'];
    if (excludedRoutes.includes(location.pathname)) {
        return null;
    }

    return (
        <nav
            className={`flex px-4 md:px-6 py-3 text-gray-700 border-b border-gray-100 bg-white/50 backdrop-blur-sm z-30 sticky top-16 transition-all duration-300 ease-in-out ${isVisible
                ? 'translate-y-0 opacity-100'
                : '-translate-y-full opacity-0 pointer-events-none'
                }`}
            aria-label="Breadcrumb"
        >
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
                <li className="inline-flex items-center">
                    <Link to="/" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-black transition-colors">
                        <FiHome className="w-4 h-4 mr-2" />
                        Home
                    </Link>
                </li>
                {pathnames.map((value, index) => {
                    const to = `/${pathnames.slice(0, index + 1).join('/')}`;
                    const isLast = index === pathnames.length - 1;
                    let decodeValue = decodeURIComponent(value);

                    if (decodeValue.length > 20) decodeValue = 'Details';

                    return (
                        <li key={to}>
                            <div className="flex items-center">
                                <FiChevronRight className="w-4 h-4 text-gray-400" />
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

export default Breadcrumbs;