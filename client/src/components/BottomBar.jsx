import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const BottomBar = () => {
    const location = useLocation();
    const [isVisible, setIsVisible] = useState(true);
    const lastScrollY = useRef(0);

    // Routes to exclude the bottom bar from
    const excludedRoutes = ['/', '/onboarding', '/sign-up', '/login', '/verify-email'];

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            // Hide if scrolling down and past 100px, show if scrolling up
            if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
                setIsVisible(false);
            } else {
                setIsVisible(true);
            }
            lastScrollY.current = currentScrollY;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (excludedRoutes.includes(location.pathname)) {
        return null;
    }

    return (
        <div className={`border-t border-gray-200 py-4 mt-auto fixed md:bottom-0 bottom-[100px] left-0 right-0 z-[40] bg-white/80 backdrop-blur-sm transition-transform duration-300 ${isVisible ? 'translate-y-0' : 'translate-y-full'}`}>
            <div className="max-w-7xl mx-auto px-4 text-center">
                <p className="text-sm text-gray-500 font-mono flex items-center justify-center gap-2">
                    <span>Built with</span>
                    <span className="text-red-500 animate-pulse">❤️</span>
                    <span>and</span>
                    <span className="text-gray-400">&lt;/&gt;</span>
                    <span>by</span>
                    <a
                        href="https://a-portfolioo.netlify.app"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-900 font-bold hover:text-primary transition-colors border-b-2 border-transparent hover:border-primary relative group"
                    >
                        Aryan
                        <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                            View Portfolio
                        </span>
                    </a>
                </p>
            </div>
        </div>
    );
};

export default BottomBar;
