import React from 'react';
import { Link } from 'react-router-dom';
import { FiGithub, FiTwitter, FiLinkedin, FiMail } from 'react-icons/fi';

const Footer = () => {
    return (
        <footer className="bg-gray-100 border-t border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary/30">
                                S
                            </div>
                            <span className="text-xl font-bold ">ShowYourBuild</span>
                        </div>
                        <p className="text-gray-700 max-w-md mb-4">
                            A community platform for students and developers to showcase their projects, get feedback, and grow together.
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="text-gray-700 hover:text-primary transition-colors">
                                <FiGithub size={20} />
                            </a>
                            <a href="#" className="text-gray-700 hover:text-primary transition-colors">
                                <FiTwitter size={20} />
                            </a>
                            <a href="#" className="text-gray-700 hover:text-primary transition-colors">
                                <FiLinkedin size={20} />
                            </a>
                            <a href="#" className="text-gray-700 hover:text-primary transition-colors">
                                <FiMail size={20} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-gray-700 font-semibold mb-4">Quick Links</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/explore" className="text-gray-700 hover:text-primary transition-colors">
                                    Explore Projects
                                </Link>
                            </li>
                            <li>
                                <Link to="/create-project" className="text-gray-700 hover:text-primary transition-colors">
                                    Share Project
                                </Link>
                            </li>
                            <li>
                                <Link to="/profile" className="text-gray-700 hover:text-primary transition-colors">
                                    My Profile
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h3 className="text-gray-700 font-semibold mb-4">Resources</h3>
                        <ul className="space-y-2">
                            <li>
                                <a href="#" className="text-gray-700 hover:text-primary transition-colors">
                                    About Us
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-gray-700 hover:text-primary transition-colors">
                                    Contact
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-gray-700 hover:text-primary transition-colors">
                                    Privacy Policy
                                </a>
                            </li>
                            <li>
                                <a href="#" className="text-gray-700 hover:text-primary transition-colors">
                                    Terms of Service
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-700 text-sm">
                        © {new Date().getFullYear()} ShowYourBuild. All rights reserved.
                    </p>
                    <p className="text-gray-700 text-sm">
                        Made with ❤️ for the developer community
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
