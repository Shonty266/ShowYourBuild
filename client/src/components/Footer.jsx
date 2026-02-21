import React from 'react';
import { Link } from 'react-router-dom';
import { FiGithub, FiTwitter, FiLinkedin, FiMail, FiHeart } from 'react-icons/fi';
import logo from '../assets/logo.png';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-gray-200 relative overflow-hidden">
            {/* Subtle background decoration */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute -top-24 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
                <div className="absolute top-24 right-1/4 w-96 h-96 bg-blue-100/50 rounded-full blur-3xl"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-4 pt-16 pb-8">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
                    {/* Brand Section */}
                    <div className="col-span-1 md:col-span-5 pr-8">
                        <Link to="/" className="inline-block mb-4">
                            <img
                                src={logo}
                                alt="ShowYourBuild Logo"
                                className="h-10 md:h-12 object-contain mix-blend-multiply transition-transform hover:scale-105 duration-300"
                            />
                        </Link>
                        <p className="text-gray-500 text-base leading-relaxed mb-4 max-w-sm">
                            A premier community platform for students and developers to showcase their projects, connect with peers, and accelerate their career growth.
                        </p>
                        <div className="flex items-center gap-5">
                            <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-1">
                                <FiGithub size={20} />
                            </a>
                            <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-1">
                                <FiTwitter size={20} />
                            </a>
                            <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-1">
                                <FiLinkedin size={20} />
                            </a>
                            <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-1">
                                <FiMail size={20} />
                            </a>
                        </div>
                    </div>

                    {/* Links Section */}
                    <div className="col-span-1 md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {/* Platform */}
                        <div>
                            <h3 className="text-gray-900 font-bold mb-4 tracking-tight">Platform</h3>
                            <ul className="space-y-4">
                                <li>
                                    <Link to="/explore" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        Explore Projects
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/create-project" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        Share Project
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/profile" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        My Profile
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </Link>
                                </li>
                                <li>
                                    <a href="#" className="text-gray-500 hover:text-primary transition-colors inline-flex items-center relative group font-medium">
                                        Leaderboard
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                        <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-primary/10 text-primary">New</span>
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Resources */}
                        <div>
                            <h3 className="text-gray-900 font-bold mb-4 tracking-tight">Resources</h3>
                            <ul className="space-y-4">
                                <li>
                                    <a href="#" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        About Us
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        Blog & News
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        Contact Support
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        FAQ
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Legal */}
                        <div>
                            <h3 className="text-gray-900 font-bold mb-4 tracking-tight">Legal</h3>
                            <ul className="space-y-4">
                                <li>
                                    <a href="#" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        Privacy Policy
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        Terms of Service
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </a>
                                </li>
                                <li>
                                    <a href="#" className="text-gray-500 hover:text-primary transition-colors inline-block relative group font-medium">
                                        Cookie Guidelines
                                        <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 mb-20 md:mb-0">
                    <p className="text-gray-500 text-sm font-medium">
                        © {new Date().getFullYear()} ShowYourBuild. All rights reserved.
                    </p>
                    <p className="text-gray-500 text-sm font-medium flex items-center gap-1.5">
                        Made with <FiHeart className="text-rose-500 fill-rose-500 animate-pulse" /> for the developer community
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
