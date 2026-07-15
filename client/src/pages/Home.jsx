import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FiGithub, FiLinkedin, FiTwitter, FiYoutube, FiInstagram, FiUserPlus, FiClock, FiHeart, FiExternalLink } from 'react-icons/fi';
import { SiBehance, SiDribbble } from 'react-icons/si';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';

import Footer from '../components/Footer';

const Home = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [activeFaq, setActiveFaq] = useState(null);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const { data } = await axios.get('/api/projects');
                setProjects(data);
            } catch (error) {
                console.error('Error fetching projects:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    // Scroll to top button visibility
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 400) {
                setShowScrollTop(true);
            } else {
                setShowScrollTop(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const [filter, setFilter] = useState('All');
    const filters = ['All', 'New', 'Trending'];

    const filteredProjects = [...projects].sort((a, b) => {
        if (filter === 'Trending') {
            // Sort by number of likes (descending)
            const likesA = a.likes ? a.likes.length : 0;
            const likesB = b.likes ? b.likes.length : 0;
            return likesB - likesA;
        }

        if (filter === 'New' || filter === 'All') {
            // Sort by creation date (newest first)
            return new Date(b.createdAt) - new Date(a.createdAt);
        }

        return 0;
    });

    const formatTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    if (loading) return <Loader />;

    return (
        <div className="min-h-screen bg-slate-50/50">
            {/* Hero Section */}
            <div className="relative border-b border-gray-200 bg-white overflow-hidden">
                {/* Grid Background */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white"></div>

                {/* Accent Glow */}
                <motion.div
                    animate={{
                        scale: [1, 1.1, 0.9, 1],
                        x: [0, 30, -20, 0],
                        y: [0, -50, 20, 0],
                    }}
                    transition={{
                        duration: 7,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut"
                    }}
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-3xl"
                />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-4 lg:px-4 pt-10 pb-10 md:pt-14 md:pb-14">
                    <div className="max-w-5xl mx-auto text-center">
                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 backdrop-blur-sm"
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                            </span>
                            <span className="text-sm font-semibold text-primary">The community for students, creators, and innovators</span>
                        </motion.div>

                        {/* Main Heading */}
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-4xl md:text-7xl font-black text-gray-900 tracking-tight leading-[1.05] mb-4"
                        >
                            The All-in-One Platform
                            <span className="block mt-2 bg-primary bg-clip-text text-transparent">
                                for your <span className="italic font-serif">Proof of Work.</span>
                            </span>
                        </motion.h1>

                        {/* Subheading */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-lg md:text-xl text-gray-600 mb-4 leading-relaxed max-w-3xl mx-auto font-medium"
                        >
                            Build your legacy, showcase your finest projects, and connect with a global community. ShowYourBuild is where your skills meet opportunity.
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-10"
                        >
                            <a
                                href="/explore"
                                className="group px-4 md:px-12 py-4 bg-primary text-white rounded-xl font-semibold text-lg hover:opacity-90 transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 inline-flex items-center gap-2"
                            >
                                Explore Projects
                                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </a>
                            <a
                                href="/create-project"
                                className="px-4 md:px-12 py-4 bg-primary/10 text-gray-900 border-2 border-transparent rounded-xl font-semibold text-lg hover:border-primary/30 hover:bg-primary/10 hover:text-primary transition-all inline-flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Share Your Work
                            </a>
                        </motion.div>

                        {/* Stats */}

                    </div>
                </div>
            </div>

            {/* Team Collaboration Feature */}
            <div className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="bg-primary/5 rounded-xl p-4 md:p-12 border border-primary/10 flex flex-col md:flex-row items-center justify-between gap-4"
                    >
                        <div className="max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                                Connect & Build
                            </div>
                            <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">
                                Team Collaboration <span className="text-primary italic font-serif">Made Easy.</span>
                            </h2>
                            <p className="text-gray-600 text-lg leading-relaxed">
                                Don't build alone. Add your teammates to your projects, share credit seamlessly, and showcase how well you work in a team environment. Engage with the community by commenting on inspiring projects and replying to real-time feedback. Real-world projects require teamwork and communication—your portfolio should reflect that.
                            </p>
                        </div>
                        <div className="shrink-0 flex items-center justify-center -space-x-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-primary/10 border-4 border-white shadow-lg flex items-center justify-center text-3xl relative transition-transform duration-300 hover:-translate-y-2 hover:z-20 z-10 cursor-pointer">
                                    {['👨‍💻', '👩‍💻', '👨‍🎨', '👩‍🔬'][i - 1]}
                                </div>
                            ))}
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white border-4 border-white shadow-lg flex items-center justify-center text-primary font-black relative transition-transform duration-300 hover:-translate-y-2 hover:z-20 z-10 cursor-pointer text-sm md:text-base">
                                + Team
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Featured Builds Section */}
            <div className="py-12 bg-gray-50/50 border-y border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-4">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                            Showcase
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">
                            Trending <span className="text-primary italic font-serif">Builds.</span>
                        </h2>
                        <p className="text-gray-500 text-lg max-w-2xl mx-auto font-medium">
                            Explore some of the most liked and recently shared projects from creators in our community.
                        </p>
                    </div>

                    {projects.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                            {filteredProjects.slice(0, 3).map((project) => {
                                return (
                                    <motion.div
                                        key={project._id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        className="group bg-white rounded-md overflow-hidden shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300 flex flex-col h-full"
                                    >
                                        <Link to={`/explore`} className="flex flex-col h-full">
                                            {/* Image */}
                                            <div className="relative overflow-hidden bg-gray-100 w-full aspect-video">
                                                {project.images && project.images.length > 0 ? (
                                                    <img
                                                        src={project.images[0]}
                                                        alt={project.title}
                                                        loading="lazy"
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex items-center justify-center">
                                                        <span className="text-4xl font-bold text-gray-300">
                                                            {project.title.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}

                                                {/* Type Badge */}
                                                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                                                    {project.type && (
                                                        <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-gray-900 shadow-sm w-fit">
                                                            {project.type}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Content */}
                                            <div className="p-4 flex-1 flex flex-col">
                                                {/* Author and Time */}
                                                <div className="flex items-center gap-2 mb-2">
                                                    <img
                                                        src={project.user?.avatar || `https://ui-avatars.com/api/?name=${project.user?.username || 'User'}&background=random`}
                                                        alt={project.user?.username}
                                                        className="w-6 h-6 rounded-full object-cover ring-1 ring-gray-100"
                                                    />
                                                    <span className="font-medium text-sm text-gray-900">{project.user?.username || 'developer'}</span>
                                                    <span className="text-xs text-gray-400">•</span>
                                                    <span className="text-xs text-gray-400 flex items-center gap-1">
                                                        <FiClock size={12} />
                                                        {formatTimeAgo(project.createdAt)}
                                                    </span>
                                                </div>

                                                {/* Title */}
                                                <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                                                    {project.title}
                                                </h3>

                                                {/* Description */}
                                                <p className="text-sm text-gray-600 line-clamp-2 mb-4 flex-1">
                                                    {project.description}
                                                </p>

                                                {/* Tech Stack & Tags */}
                                                <div className="mt-auto mb-5 space-y-2.5">
                                                    {project.skills && project.skills.length > 0 && (
                                                        <div className="flex items-start gap-2">
                                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pt-1 shrink-0">Skills</span>
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {project.skills.slice(0, 3).map((skill, i) => (
                                                                    <span key={i} className="px-2 py-0.5 bg-primary text-white text-xs font-medium rounded-md">
                                                                        {skill}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Footer Stats */}
                                                <div className="flex items-center gap-4 pt-3 border-t border-gray-100 mt-auto">
                                                    <div className="flex items-center gap-1.5 text-gray-400">
                                                        <FiHeart size={14} />
                                                        <span className="text-xs font-medium">{project.likes?.length || 0}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-gray-400 ml-auto">
                                                        <span className="text-xs font-bold text-primary group-hover:underline flex items-center gap-1">
                                                            View Details
                                                            <FiExternalLink size={12} />
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-white rounded-md border border-gray-200 p-8 max-w-md mx-auto shadow-sm">
                            <p className="text-gray-500 text-sm mb-4">No projects have been shared yet. Be the first to showcase your proof of work!</p>
                            <Link to="/create-project" className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-md hover:bg-primary/95 transition-all">
                                Share Your Build
                            </Link>
                        </div>
                    )}

                    {projects.length > 0 && (
                        <div className="text-center">
                            <Link
                                to="/explore"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 rounded-md text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-black transition-all shadow-sm"
                            >
                                Explore All Projects
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Platform Highlights Section - Redesigned */}
            <div className="py-10 bg-gray-50/50 border-y border-gray-100 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-4">
                                Master Your Brand
                            </div>
                            <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4 leading-[1.1]">
                                Your professional <span className="text-primary">identity</span>, <span className="italic font-serif">refined.</span>
                            </h2>
                            <p className="text-lg text-gray-600 mb-4 leading-relaxed">
                                Beyond just a portfolio, ShowYourBuild is your digital headquarters. Build your personal audience by allowing others to follow your journey, and follow top creators to stay inspired. We help you synthesize your projects into a cohesive narrative that speaks to recruiters and collaborators.
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[
                                    {
                                        title: 'Vanity Subdomains', desc: 'Get your own custom URL like name.showyourbuild.online.', icon: (
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                                        )
                                    },
                                    {
                                        title: 'Project Stories', desc: 'Narrative-driven project logs.', icon: (
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                        )
                                    },
                                    {
                                        title: 'Proof of Work', icon: (
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                                        ), desc: 'Verified links and live demos.'
                                    },
                                    {
                                        title: 'Social Network', icon: (
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                        ), desc: 'Follow creators & real-time alerts.'
                                    }
                                ].map((feature, i) => (
                                    <div key={i} className="p-4 rounded-xl bg-white border border-primary/10 shadow-sm hover:shadow-md transition-all">
                                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                                            {feature.icon}
                                        </div>
                                        <h4 className="font-bold text-gray-900 mb-1">{feature.title}</h4>
                                        <p className="text-gray-500 text-xs leading-relaxed">{feature.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
                            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, type: 'spring' }}
                            className="relative group"
                        >
                            {/* Mockup Profile Card */}
                            <div className="relative z-10 bg-white rounded-xl border border-primary/10 shadow-2xl overflow-hidden aspect-[4/3] flex flex-col">
                                <div className="h-24 bg-gradient-to-r from-primary to-primary/70 p-4 flex justify-between items-start">
                                    <div className="w-16 h-16 rounded-xl bg-white border-4 border-white shadow-lg flex items-center justify-center text-2xl">👤</div>
                                    <div className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] text-white font-black uppercase tracking-widest">Live Profile</div>
                                </div>
                                <div className="p-4 pt-10 flex-1">
                                    <div className="mb-4 flex justify-between items-start">
                                        <div>
                                            <h3 className="text-xl font-black text-gray-900 leading-none">Alex Rivera</h3>
                                            <p className="text-primary text-xs font-bold mt-1">Full Stack Developer & Product Designer</p>
                                        </div>
                                        <button className="px-3 py-1.5 bg-primary text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-sm hover:opacity-90 transition-opacity">
                                            <FiUserPlus size={12} /> Follow
                                        </button>
                                    </div>
                                    <div className="flex gap-2 flex-wrap mb-4">
                                        {['React', 'Node.js', 'Figma', 'UI/UX'].map(tag => (
                                            <span key={tag} className="px-2 py-1 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-bold text-gray-600">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <div className="space-y-3">
                                        <div className="h-2 bg-gray-100 rounded-full w-full" />
                                        <div className="h-2 bg-gray-100 rounded-full w-3/4" />
                                        <div className="h-2 bg-gray-100 rounded-full w-1/2" />
                                    </div>
                                </div>
                                <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center mt-auto">
                                    <div className="flex -space-x-2">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="w-6 h-6 rounded-full bg-primary/10 border-2 border-white overflow-hidden">
                                                <img src={`https://ui-avatars.com/api/?name=User+${i}&background=random`} alt="User" />
                                            </div>
                                        ))}
                                        <div className="w-6 h-6 rounded-full bg-primary text-[8px] text-white flex items-center justify-center border-2 border-white font-bold">+12</div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-black text-gray-900">2.4k</span>
                                            <span className="text-[8px] text-gray-400 font-bold uppercase tracking-tighter">Followers</span>
                                        </div>
                                        <div className="w-px h-6 bg-gray-200" />
                                        <div className="text-[10px] font-bold text-gray-400 italic font-mono lowercase">@alex_r</div>
                                    </div>
                                </div>
                            </div>

                            {/* Decorative Floating Elements */}
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.5 }}
                                className="absolute -top-6 -left-12 z-20 bg-white/90 backdrop-blur-md p-3 rounded-xl border border-primary/20 shadow-xl flex items-center gap-3"
                            >
                                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-xs">
                                    <FiUserPlus size={14} />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-gray-900">New Follower!</span>
                                    <span className="text-[8px] text-gray-500 font-bold">@sarah_dev started following you</span>
                                </div>
                            </motion.div>

                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4, repeat: Infinity }}
                                className="absolute -top-4 -right-8 w-32 h-32 bg-primary/10 rounded-full blur-3xl -z-10"
                            />
                            <motion.div
                                animate={{ y: [0, 10, 0] }}
                                transition={{ duration: 6, repeat: Infinity }}
                                className="absolute -bottom-10 -left-10 w-48 h-48 bg-primary/20 rounded-full blur-[80px] -z-10"
                            />
                        </motion.div>
                    </div>
                </div>
            </div>

            <div className="py-10 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-4">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                            The Process
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">How it <span className="text-primary italic font-serif">works</span></h2>
                        <p className="text-gray-500 text-lg max-w-2xl mx-auto">Three simple steps to supercharge your creative and professional journey.</p>
                    </div>

                    <div className="relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden md:block absolute top-12 left-10 right-10 h-0.5 bg-gray-100 -z-10"></div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            {/* Step 1 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                                className="relative bg-white pt-4"
                            >
                                <div className="w-24 h-24 mx-auto bg-primary text-white rounded-xl flex items-center justify-center text-3xl font-bold shadow-xl rotate-3 hover:rotate-6 transition-transform duration-300 mb-4">
                                    1
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">Create</h3>
                                <p className="text-gray-600 text-center leading-relaxed">
                                    Work on your assignments, personal projects, or professional experiments. Any work you're proud of counts.
                                </p>
                            </motion.div>

                            {/* Step 2 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                                className="relative bg-white pt-4"
                            >
                                <div className="w-24 h-24 mx-auto bg-white border-2 border-primary text-primary rounded-xl flex items-center justify-center text-3xl font-bold shadow-xl -rotate-3 hover:-rotate-6 transition-transform duration-300 mb-4">
                                    2
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">Share</h3>
                                <p className="text-gray-600 text-center leading-relaxed">
                                    Post your project with high-quality images and a link to its source or live version. Add tags to reach the right audience.
                                </p>
                            </motion.div>

                            {/* Step 3 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                className="relative bg-white pt-4"
                            >
                                <div className="w-24 h-24 mx-auto bg-primary text-white rounded-xl flex items-center justify-center text-3xl font-bold shadow-xl rotate-3 hover:rotate-6 transition-transform duration-300 mb-4">
                                    3
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">Improve</h3>
                                <p className="text-gray-600 text-center leading-relaxed">
                                    Receive professional feedback, creative critiques, and collaborative suggestions from a global community of peers.
                                </p>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>


            {/* Who is it for? Section - Redesigned */}
            <div className="py-10 bg-gray-50/50 border-y border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-4">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                            The Audience
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">Who is it <span className="text-primary italic font-serif">for?</span></h2>
                        <p className="text-gray-500 text-lg max-w-2xl mx-auto font-medium">A home for every kind of builder and creator looking to elevate their identity.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            {
                                title: 'Students',
                                path: 'Academic Excellence',
                                desc: 'Turn assignments into high-quality professional proof-of-work that stands out in internship applications.',
                                icon: (
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>
                                )
                            },
                            {
                                title: 'Developers',
                                path: 'Technical Authority',
                                desc: 'Ship your side projects and SaaS builds with rich documentation and live repository integrations.',
                                icon: (
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                                )
                            },
                            {
                                title: 'Designers',
                                path: 'Visual Narrative',
                                desc: 'Present your UI/UX case studies and branding work with stunning galleries and design philosophy.',
                                icon: (
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                )
                            },
                            {
                                title: 'Entrepreneurs',
                                path: 'Build in Public',
                                desc: 'Validate MVPs and share the evolution of your startup with early adopters and investors.',
                                icon: (
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                )
                            },
                            {
                                title: 'Freelancers',
                                path: 'Professional Autonomy',
                                desc: 'Build a reputation-based showroom for your clients and showcase your expertise through completed builds.',
                                icon: (
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                )
                            },
                            {
                                title: 'Creators',
                                path: 'Digital Presence',
                                desc: 'Organize photography, videography, and written work into a unified professional showroom.',
                                icon: (
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                )
                            }
                        ].map((user, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.05 }}
                                className="group p-4 rounded-xl bg-white border border-gray-100 hover:border-primary/20 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300"
                            >
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-primary/5 text-primary flex items-center justify-center transition-colors group-hover:bg-primary group-hover:text-white">
                                        {user.icon}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-gray-900 leading-tight tracking-tight">{user.title}</h3>
                                        <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{user.path}</p>
                                    </div>
                                </div>
                                <p className="text-gray-500 text-sm leading-relaxed">
                                    {user.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Free Forever Mission Section */}
            <div className="py-10 bg-primary relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px]"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-4 relative z-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="max-w-3xl mx-auto"
                    >
                        <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Built for the community, <br /><span className="text-blue-200 italic font-serif">free forever.</span></h2>
                        <p className="text-lg text-blue-100/80 mb-4 leading-relaxed">
                            We believe that showcasing your work shouldn't come with a price tag. ShowYourBuild is a social mission to empower students and creators with professional tools at zero cost.
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: 'Unlimited Projects', icon: '♾️' },
                                { label: 'AI Assistance', icon: '🤖' },
                                { label: 'Custom Profiles', icon: '🎨' },
                                { label: 'Global Search', icon: '🌍' }
                            ].map((item, i) => (
                                <div key={i} className="p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
                                    <div className="text-2xl mb-2">{item.icon}</div>
                                    <div className="text-xs font-bold text-white uppercase tracking-wider">{item.label}</div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Why Join Section */}
            <div className="py-10 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-4">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                            Community
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">Why join the <span className="text-primary italic font-serif">community?</span></h2>
                        <p className="text-gray-500 text-lg max-w-2xl mx-auto font-medium">Connect with students, creators, and professionals to get feedback and grow together.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                            { title: 'Build Your Audience', desc: 'Follow inspiring creators, build your own following, and stay updated with real-time notifications.', icon: '👥' },
                            { title: 'Rich Feedback', desc: 'Get structural, creative, and technical critiques to improve your builds.', icon: '💬' },
                            { title: 'Real Growth', desc: 'Build your identity and track your professional evolution over time.', icon: '📈' }
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-primary/20 transition-all text-center"
                            >
                                <div className="text-4xl mb-4">{item.icon}</div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Ecosystem & Integrations Section */}
            <div className="py-10 bg-gray-50/50 border-y border-gray-100 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-4">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                            Workflow
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">Ecosystem &amp; <span className="text-primary italic font-serif">Integrations</span></h2>
                        <p className="text-gray-500 text-lg max-w-2xl mx-auto font-medium">ShowYourBuild seamlessly connects with the tools you already use every day.</p>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            {
                                name: 'GitHub',
                                role: 'Source Control',
                                desc: 'Link your repositories directly to your project story for real-time proof of work.',
                                color: 'bg-[#24292e]',
                                logo: <FiGithub className="w-8 h-8" />
                            },
                            {
                                name: 'Figma',
                                role: 'Design Hub',
                                desc: 'Embed your design files and prototypes to showcase your creative process visually.',
                                color: 'bg-[#F24E1E]',
                                logo: (
                                    <svg className="w-8 h-8" viewBox="0 0 38 57" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M19 28.5C19 25.8478 17.9464 23.3043 16.0711 21.4289C14.1957 19.5536 11.6522 18.5 9 18.5C6.34784 18.5 3.8043 19.5536 1.92893 21.4289C0.0535692 23.3043 -1 25.8478 -1 28.5V38H9C11.6522 38 14.1957 36.9464 16.0711 35.0711C17.9464 33.1957 19 30.6522 19 28.5Z" fill="white" />
                                        <path d="M19 9.5C19 6.84784 17.9464 4.3043 16.0711 2.42893C14.1957 0.553569 11.6522 -0.5 9 -0.5C6.34784 -0.5 3.8043 0.553569 1.92893 2.42893C0.0535692 4.3043 -1 6.84784 -1 9.5C-1 12.1522 0.0535692 14.6957 1.92893 16.5711C3.8043 18.4464 6.34784 19.5 9 19.5H19V9.5Z" fill="white" />
                                        <path d="M39 9.5C39 6.84784 37.9464 4.3043 36.0711 2.42893C34.1957 0.553569 31.6522 -0.5 29 -0.5C26.3478 -0.5 23.8043 0.553569 21.9289 2.42893C20.0536 4.3043 19 6.84784 19 9.5C19 12.1522 20.0536 14.6957 21.9289 16.5711C23.8043 18.4464 26.3478 19.5 29 19.5C31.6522 19.5 34.1957 18.4464 36.0711 16.5711C37.9464 14.6957 39 12.1522 39 9.5Z" fill="white" />
                                        <path d="M39 28.5C39 25.8478 37.9464 23.3043 36.0711 21.4289C34.1957 19.5536 31.6522 18.5 29 18.5C26.3478 18.5 23.8043 19.5536 21.9289 21.4289C20.0536 23.3043 19 25.8478 19 28.5C19 31.1522 20.0536 33.6957 21.9289 35.5711C23.8043 37.4464 26.3478 38.5 29 38.5C31.6522 38.5 34.1957 37.4464 36.0711 35.5711C37.9464 33.6957 39 31.1522 39 28.5Z" fill="white" />
                                        <path d="M19 47.5C19 44.8478 17.9464 42.3043 16.0711 40.4289C14.1957 38.5536 11.6522 37.5 9 37.5C6.34784 37.5 3.8043 38.5536 1.92893 40.4289C0.0535692 42.3043 -1 44.8478 -1 47.5C-1 50.1522 0.0535692 52.6957 1.92893 54.5711C3.8043 56.4464 6.34784 57.5 9 57.5C11.6522 57.5 14.1957 56.4464 16.0711 54.5711C17.9464 52.6957 19 50.1522 19 47.5Z" fill="white" />
                                    </svg>
                                )
                            },
                            {
                                name: 'LinkedIn',
                                role: 'Social Reach',
                                desc: 'Share your milestone updates and verified profiles directly to your professional network.',
                                color: 'bg-[#0077b5]',
                                logo: <FiLinkedin className="w-8 h-8" />
                            },
                            {
                                name: 'Twitter / X',
                                role: 'Audience Growth',
                                desc: 'Broadcast your launches and project milestones to grow your personal brand in public.',
                                color: 'bg-[#000000]',
                                logo: <FiTwitter className="w-8 h-8" />
                            },
                            {
                                name: 'Instagram',
                                role: 'Visual Stories',
                                desc: 'Showcase your design process and project visuals to a creative, engaged audience.',
                                color: 'bg-gradient-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045]',
                                logo: <FiInstagram className="w-8 h-8" />
                            },
                            {
                                name: 'Behance',
                                role: 'Design Portfolio',
                                desc: 'Cross-link your creative case studies and design work for maximum creative industry visibility.',
                                color: 'bg-[#1769ff]',
                                logo: <SiBehance className="w-8 h-8" />
                            },
                            {
                                name: 'Dribbble',
                                role: 'Creative Community',
                                desc: 'Connect your shots and UI explorations with your full project context on ShowYourBuild.',
                                color: 'bg-[#ea4c89]',
                                logo: <SiDribbble className="w-8 h-8" />
                            },
                            {
                                name: 'YouTube',
                                role: 'Video Showcase',
                                desc: 'Attach demo videos and build walkthroughs directly to your project page for richer storytelling.',
                                color: 'bg-[#FF0000]',
                                logo: <FiYoutube className="w-8 h-8" />
                            },
                        ].map((tool, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.07 }}
                                className="group p-4 rounded-xl bg-white border border-gray-100 hover:shadow-2xl hover:shadow-primary/5 transition-all flex flex-col items-center text-center"
                            >
                                <div className={`w-14 h-14 rounded-xl ${tool.color} text-white flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}>
                                    {tool.logo}
                                </div>
                                <h3 className="text-base font-bold text-gray-900 mb-1">{tool.name}</h3>
                                <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-3">{tool.role}</p>
                                <p className="text-gray-500 text-xs leading-relaxed">{tool.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* FAQ Section */}
            <div className="py-10 bg-white">
                <div className="max-w-3xl mx-auto px-4 sm:px-4 lg:px-4">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-4">
                            Information
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">Frequently Asked <span className="text-primary italic font-serif">Questions</span></h2>
                        <p className="text-gray-500 text-lg max-w-2xl mx-auto font-medium">Everything you need to know about the platform.</p>
                    </div>
                    <div className="space-y-4">
                        {[
                            { q: "Is ShowYourBuild really free?", a: "Yes! Our Starter plan is free forever. It's designed for students and creators who want to showcase their primary builds without any cost." },
                            { q: "Can I use my portfolio for job applications?", a: "Absolutely. ShowYourBuild profiles are designed to act as a professional 'Proof of Work' that you can share with recruiters and clients." },
                            { q: "How does the AI generation work?", a: "Our AI helps you draft compelling project descriptions and 'Project Stories' by analyzing your technical inputs and goals." },
                            { q: "How do the new social features work?", a: "You can seamlessly follow other builders, explore detailed follower/following lists, and receive instant real-time notifications when people interact with you or your projects." },
                            { q: "Can I collaborate with other users?", a: "Yes, you can find teammates, invite them to your projects, leave feedback, and grow your professional network." }
                        ].map((faq, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className={`border rounded-xl overflow-hidden transition-all duration-300 ${activeFaq === i ? 'border-primary shadow-lg shadow-primary/5' : 'border-gray-100 hover:border-gray-200'}`}
                            >
                                <button
                                    onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                                    className="w-full flex items-center justify-between p-4 text-left focus:outline-none"
                                >
                                    <span className={`font-bold transition-colors ${activeFaq === i ? 'text-primary' : 'text-gray-900'}`}>{faq.q}</span>
                                    <motion.span
                                        animate={{ rotate: activeFaq === i ? 45 : 0 }}
                                        className={`text-2xl transition-colors ${activeFaq === i ? 'text-primary font-black' : 'text-gray-400'}`}
                                    >
                                        +
                                    </motion.span>
                                </button>
                                <AnimatePresence>
                                    {activeFaq === i && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3, ease: "easeInOut" }}
                                        >
                                            <div className="p-4 pt-0 text-gray-600 leading-relaxed text-sm bg-gray-50/30">
                                                {faq.a}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom CTA */}
            <div className="py-10 bg-primary text-white text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="max-w-3xl mx-auto px-4"
                >
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to share your work?</h2>
                    <p className="text-blue-100/80 text-lg mb-4">Join thousands of students, creators, and professionals building, sharing, and learning together. It's free and takes less than a minute.</p>
                    <Link to="/sign-up" className="inline-block px-10 py-4 bg-white text-primary rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all transform hover:-translate-y-1">
                        Sign Up for Free
                    </Link>
                </motion.div>
            </div>

            {/* Scroll to Top Button */}
            <button
                onClick={scrollToTop}
                className={`fixed md:bottom-8 bottom-30 right-8 z-50 p-4 bg-primary text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16 pointer-events-none'}`}
                aria-label="Scroll to top"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
            </button>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default Home;
