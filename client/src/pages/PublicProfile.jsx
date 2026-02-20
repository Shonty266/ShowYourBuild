import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { FiTwitter, FiLinkedin, FiGithub, FiUser, FiGlobe, FiLayers, FiMapPin, FiCalendar, FiBriefcase, FiShare2, FiEdit2, FiYoutube, FiInstagram } from 'react-icons/fi';
import { SiBehance, SiDribbble } from 'react-icons/si';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import ProjectBar from '../components/ProjectBar';
import PageHeader from '../components/PageHeader';
import ShareModal from '../components/ShareModal';
import SEO from '../components/SEO';
import NotFound from './NotFound';
import { motion } from 'framer-motion';

import { useAuth } from '../context/AuthContext';

const PublicProfileSkeleton = () => (
    <div className="min-h-screen bg-gray-50 pb-26 md:pb-12 animate-pulse">
        {/* Banner Skeleton */}
        <div className="h-48 md:h-64 bg-gray-200 relative mb-4"></div>

        <div className="w-full px-4 md:px-6 -mt-24 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column Skeleton */}
                <div className="lg:col-span-4">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col items-center">
                        <div className="w-32 h-32 rounded-full bg-gray-200 border-4 border-white shadow-md mb-4"></div>
                        <div className="h-8 bg-gray-200 rounded-md w-2/3 mb-2"></div>
                        <div className="h-4 bg-gray-100 rounded w-1/2 mb-6"></div>
                        <div className="w-full space-y-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-10 bg-gray-50 rounded-lg w-full border border-gray-100"></div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column Skeleton */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100">
                        <div className="h-6 bg-gray-200 rounded w-32"></div>
                    </div>
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-white rounded-xl border border-gray-100 w-full shadow-sm"></div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const PublicProfile = () => {
    const { id } = useParams();
    const { user: currentUser } = useAuth(); // rename to currentUser to avoid collision with profile user state
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState([]);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const { data } = await axios.get(`/auth/user/${id}`);
                setUser(data);
                fetchUserProjects(data._id);
            } catch (error) {
                console.error('Error fetching user:', error);
                setLoading(false);
            }
        };

        if (id) {
            fetchUserData();
        }
    }, [id]);

    const fetchUserProjects = async (userId) => {
        try {
            const { data } = await axios.get(`/api/projects/user/${userId}`);
            setProjects(data);
        } catch (error) {
            console.error('Error fetching projects:', error);
            // Don't show error toast for projects if user loaded fine, just show empty
        } finally {
            setProjectsLoading(false);
            setLoading(false);
        }
    };

    const handleShare = () => {
        setIsShareModalOpen(true);
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 16 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
    };

    if (loading) return <PublicProfileSkeleton />;
    if (!user) return <NotFound />;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="min-h-screen bg-gray-50 pb-30 md:pb-18"
        >
            {/* Hero / Banner Section */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="h-48 md:h-64 bg-primary/90 relative mb-4"
            >
                <div className="w-full px-4 md:px-6 pt-6">
                    <PageHeader
                        title={`${user.username}'s Profile`}
                        subtitle="View user portfolio and projects."
                        titleClassName="text-white"
                        subtitleClassName="text-gray-100"
                    />
                </div>
            </motion.div>

            <div className="w-full px-4 md:px-6 -mt-24 relative z-10 ">
                {user && (
                    <SEO
                        title={`${user.username}'s Profile`}
                        description={user.bio || `Check out ${user.username}'s projects on ShowYourBuild!`}
                        image={user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=random`}
                    />
                )}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Left Column: Profile Card */}
                    <motion.div
                        className="lg:col-span-4"
                        initial="hidden"
                        animate="visible"
                        variants={containerVariants}
                    >
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-30">
                            <div className="p-6 text-center border-b border-gray-100">
                                {/* Avatar */}
                                <motion.div variants={itemVariants} className="relative inline-block mb-4">
                                    <img
                                        src={user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=random`}
                                        alt={user.username}
                                        className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md mx-auto bg-white"
                                    />
                                </motion.div>

                                {/* Name + meta */}
                                <motion.div variants={itemVariants}>
                                    <h1 className="text-2xl font-bold text-gray-900 mb-0">{user.username}</h1>
                                    <p className="text-sm text-gray-500 mb-3">{user.email}</p>
                                    <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-4">
                                        <span className="flex items-center gap-1">
                                            <FiBriefcase className="w-3.5 h-3.5" /> {user.profession}
                                        </span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1">
                                            <FiCalendar className="w-3.5 h-3.5" /> Joined {new Date(user.createdAt || Date.now()).toLocaleDateString([], { month: 'short', year: 'numeric' })}
                                        </span>
                                    </div>
                                </motion.div>

                                {/* Bio */}
                                <motion.p variants={itemVariants} className={`text-sm leading-relaxed mb-6 px-2 ${user.bio ? 'text-gray-600' : 'text-gray-400 italic'}`}>
                                    {user.bio || "No bio added yet."}
                                </motion.p>

                                <motion.div variants={itemVariants} className="flex justify-center flex-wrap gap-3">
                                    {[
                                        { key: 'github', icon: FiGithub, label: 'GitHub' },
                                        { key: 'linkedin', icon: FiLinkedin, label: 'LinkedIn' },
                                        { key: 'twitter', icon: FiTwitter, label: 'Twitter' },
                                        { key: 'instagram', icon: FiInstagram, label: 'Instagram' },
                                        { key: 'behance', icon: SiBehance, label: 'Behance' },
                                        { key: 'dribbble', icon: SiDribbble, label: 'Dribbble' },
                                        { key: 'youtube', icon: FiYoutube, label: 'YouTube' },
                                        { key: 'website', icon: FiGlobe, label: 'Website' },
                                    ].filter(p => user.socialLinks?.[p.key]).map((platform) => (
                                        <a
                                            key={platform.key}
                                            href={user.socialLinks[platform.key]}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-2.5 text-gray-600 bg-gray-50 hover:bg-primary hover:text-white rounded-xl transition-all border border-gray-200 hover:border-transparent"
                                            title={platform.label}
                                        >
                                            <platform.icon className="w-5 h-5" />
                                        </a>
                                    ))}
                                </motion.div>

                                {/* Action buttons */}
                                <motion.div variants={itemVariants} className="mt-6 pt-6 border-t border-gray-100 flex gap-3">
                                    {currentUser && user && currentUser._id === user._id && (
                                        <Link
                                            to="/profile"
                                            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors flex items-center justify-center gap-2"
                                        >
                                            <FiEdit2 size={16} /> Manage Profile
                                        </Link>
                                    )}
                                    <button
                                        onClick={handleShare}
                                        className={`${currentUser && user && currentUser._id === user._id ? 'px-4' : 'w-full'} py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors flex items-center justify-center gap-2`}
                                        title="Share Profile"
                                    >
                                        <FiShare2 size={18} /> {!(currentUser && user && currentUser._id === user._id) && 'Share Profile'}
                                    </button>
                                </motion.div>
                            </div>

                            {/* Profile Stats */}
                            <motion.div
                                variants={itemVariants}
                                className="grid grid-cols-2 divide-x divide-gray-100 bg-gray-50/50"
                            >
                                <div className="p-4 text-center hover:bg-gray-50 transition-colors">
                                    <span className="block text-2xl font-bold text-gray-900">{projects.length}</span>
                                    <span className="text-xs text-uppercase font-bold tracking-wider text-gray-500">PROJECTS</span>
                                </div>
                                <div className="p-4 text-center hover:bg-gray-50 transition-colors">
                                    <span className="block text-2xl font-bold text-gray-900">
                                        {projects.reduce((total, project) => total + (project.likes ? project.likes.length : 0), 0)}
                                    </span>
                                    <span className="text-xs text-uppercase font-bold tracking-wider text-gray-500">LIKES</span>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>

                    {/* Right Column: Content */}
                    <div className="lg:col-span-8 space-y-6 pt-0 lg:pt-4">
                        {/* Projects Header */}
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.2 }}
                            className="flex items-center justify-between"
                        >
                            <div>
                                <h2 className="text-2xl font-bold lg:text-white text-gray-900">Projects</h2>
                                <p className="text-gray-600 lg:text-gray-100 text-sm">Showcasing {user.username}'s build journey.</p>
                            </div>
                        </motion.div>

                        {/* Projects List */}
                        {projectsLoading ? (
                            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-gray-500">Loading masterpiece...</p>
                            </div>
                        ) : projects.length > 0 ? (
                            <motion.div
                                className="flex flex-col gap-4"
                                initial="hidden"
                                animate="visible"
                                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } } }}
                            >
                                {projects.map((project) => {
                                    const ownerId = project.user?._id || project.user;
                                    const isCollaborated = ownerId && user._id && ownerId.toString() !== user._id.toString();
                                    return (
                                        <motion.div
                                            key={project._id}
                                            variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } } }}
                                        >
                                            <ProjectBar
                                                project={project}
                                                showAuthor={false}
                                                allowEdit={false}
                                                collaborated={isCollaborated}
                                            />
                                        </motion.div>
                                    );
                                })}
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.97 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.4, delay: 0.3 }}
                                className="bg-white rounded-2xl border border-gray-200 p-16 text-center shadow-sm"
                            >
                                <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm transform -rotate-6">
                                    <FiLayers size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No projects yet</h3>
                                <p className="text-gray-500 max-w-sm mx-auto">
                                    {user.username} hasn't published any projects yet. Check back later to see what they build!
                                </p>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
            {
                user && (
                    <ShareModal
                        isOpen={isShareModalOpen}
                        onClose={() => setIsShareModalOpen(false)}
                        shareUrl={window.location.href}
                        title={`Check out ${user.username}'s profile on ShowYourBuild`}
                    />
                )
            }
        </motion.div>
    );
};

export default PublicProfile;

