import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { FiTwitter, FiLinkedin, FiGithub, FiUser, FiGlobe, FiLayers, FiMapPin, FiCalendar, FiBriefcase, FiShare2, FiEdit2, FiYoutube, FiInstagram, FiUserPlus, FiUserCheck, FiX } from 'react-icons/fi';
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
import { getSubdomain, getSubdomainUrl } from '../utils/subdomain';

const PublicProfileSkeleton = () => (
    <div className="min-h-screen bg-gray-50 pb-26 md:pb-12 animate-pulse">
        {/* Banner Skeleton */}
        <div className="h-48 md:h-64 bg-gray-200 relative mb-4"></div>

        <div className="w-full px-4 md:px-4 -mt-24 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left Column Skeleton */}
                <div className="lg:col-span-4">
                    <div className="bg-white rounded-md border border-gray-200 shadow-sm p-4 flex flex-col items-center">
                        <div className="w-32 h-32 rounded-full bg-gray-200 border-4 border-white shadow-md mb-4"></div>
                        <div className="h-8 bg-gray-200 rounded-md w-2/3 mb-2"></div>
                        <div className="h-4 bg-gray-100 rounded w-1/2 mb-4"></div>
                        <div className="w-full space-y-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-10 bg-gray-50 rounded-md w-full border border-gray-100"></div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column Skeleton */}
                <div className="lg:col-span-8 space-y-4">
                    <div className="flex justify-between items-center bg-white p-4 rounded-md border border-gray-100">
                        <div className="h-6 bg-gray-200 rounded w-32"></div>
                    </div>
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-white rounded-md border border-gray-100 w-full shadow-sm"></div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
};

const PublicProfile = () => {
    const { username } = useParams();
    const subdomain = getSubdomain();
    const { user: currentUser } = useAuth(); // rename to currentUser to avoid collision with profile user state
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState([]);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isFollowing, setIsFollowing] = useState(false);
    const [followLoading, setFollowLoading] = useState(false);
    const [isFollowModalOpen, setIsFollowModalOpen] = useState(false);
    const [followModalType, setFollowModalType] = useState('followers'); // 'followers' or 'following'

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                let data;
                if (username) {
                    const res = await axios.get(`/auth/user/username/${username}`);
                    data = res.data;
                } else if (subdomain) {
                    const res = await axios.get(`/auth/user/subdomain/${subdomain}`);
                    data = res.data;
                } else {
                    setLoading(false);
                    return;
                }

                setUser(data);
                if (currentUser && data.followers?.some(f => (f._id || f) === currentUser._id)) {
                    setIsFollowing(true);
                }
                fetchUserProjects(data._id);
            } catch (error) {
                console.error('Error fetching user:', error);
                setLoading(false);
            }
        };

        fetchUserData();
    }, [username, subdomain, currentUser]);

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

    const handleFollow = async () => {
        if (!currentUser) {
            toast.error('Please login to follow users');
            return;
        }
        if (followLoading) return;
        try {
            setFollowLoading(true);
            const { data } = await axios.post(`/auth/user/${user._id}/follow`);
            toast.success(data.message);

            // Refresh data from server to ensure perfect sync
            const endpoint = username 
                ? `/auth/user/username/${username}` 
                : `/auth/user/subdomain/${subdomain}`;
            const userRes = await axios.get(endpoint);
            setUser(userRes.data);
            if (currentUser) {
                setIsFollowing(userRes.data.followers?.some(f => (f._id || f) === currentUser._id));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to toggle follow');
        } finally {
            setFollowLoading(false);
        }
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
                <div className="w-full px-4 md:px-4 pt-6">
                    <PageHeader
                        title={`${capitalize(user.username)}'s Profile`}
                        subtitle="View user portfolio and projects."
                        titleClassName="text-white"
                        subtitleClassName="text-gray-100"
                    />
                </div>
            </motion.div>

            <div className="w-full px-4 md:px-4 -mt-24 relative z-10 ">
                {user && (
                    <SEO
                        title={`${capitalize(user.username)}'s Profile`}
                        description={user.bio || `Check out ${capitalize(user.username)}'s projects on ShowYourBuild!`}
                        image={user.avatar || `https://ui-avatars.com/api/?name=${capitalize(user.username)}&background=random`}
                    />
                )}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

                    {/* Left Column: Profile Card */}
                    <motion.div
                        className="lg:col-span-4"
                        initial="hidden"
                        animate="visible"
                        variants={containerVariants}
                    >
                        <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden sticky top-30">
                            <div className="p-4 text-center border-b border-gray-100">
                                {/* Avatar */}
                                <motion.div variants={itemVariants} className="relative inline-block mb-4">
                                    <img
                                        src={user.avatar || `https://ui-avatars.com/api/?name=${capitalize(user.username)}&background=random`}
                                        alt={capitalize(user.username)}
                                        className="w-32 h-32 rounded-full object-cover border-4 border-white mx-auto bg-white"
                                    />
                                </motion.div>

                                {/* Name + meta */}
                                <motion.div variants={itemVariants}>
                                    <h1 className="text-2xl font-bold text-gray-900 mb-0 flex items-center justify-center gap-2">
                                        {capitalize(user.username)}
                                        {currentUser && user.following?.some(f => f._id === currentUser._id) && (
                                            <span className="text-[10px] font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full uppercase tracking-wider">Follows You</span>
                                        )}
                                    </h1>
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
                                <motion.p variants={itemVariants} className={`text-sm leading-relaxed mb-4 px-2 ${user.bio ? 'text-gray-600' : 'text-gray-400 italic'}`}>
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
                                            className="p-2.5 text-gray-600 bg-gray-50 hover:bg-primary hover:text-white rounded-md transition-all border border-gray-200 hover:border-transparent"
                                            title={platform.label}
                                        >
                                            <platform.icon className="w-5 h-5" />
                                        </a>
                                    ))}
                                </motion.div>

                                {/* Action buttons */}
                                <motion.div variants={itemVariants} className="mt-6 pt-6 border-t border-gray-100 flex gap-3">
                                    {currentUser && user && currentUser._id === user._id ? (
                                        <Link
                                            to="/profile"
                                            className="flex-1 h-10 border border-gray-200 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors flex items-center justify-center gap-2"
                                        >
                                            <FiEdit2 size={16} /> Manage Profile
                                        </Link>
                                    ) : (
                                        <button
                                            onClick={handleFollow}
                                            disabled={followLoading}
                                            className={`flex-[2] h-10 rounded-md font-medium transition-all flex items-center justify-center gap-1.5 text-sm w-full ${isFollowing
                                                ? ' text-gray-700 border border-gray-200 hover:bg-gray-50 hover:text-black'
                                                : 'bg-primary text-white hover:opacity-90 disabled:opacity-50'
                                                }`}
                                        >
                                            {isFollowing ? <><FiUserCheck size={16} /> Following</> : <><FiUserPlus size={16} /> Follow</>}
                                        </button>
                                    )}
                                    <button
                                        onClick={handleShare}
                                        className="px-4 h-10 border border-gray-200 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors flex items-center justify-center gap-2"
                                        title="Share Profile"
                                    >
                                        <FiShare2 size={18} />
                                    </button>
                                </motion.div>
                            </div>

                            {/* Profile Stats */}
                            <motion.div
                                variants={itemVariants}
                                className="grid grid-cols-3 divide-x divide-gray-100 bg-gray-50/50"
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
                                <div
                                    className="p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer"
                                    onClick={() => { setFollowModalType('followers'); setIsFollowModalOpen(true); }}
                                >
                                    <span className="block text-2xl font-bold text-gray-900">{user.followers?.length || 0}</span>
                                    <span className="text-xs text-uppercase font-bold tracking-wider text-gray-500">FOLLOWERS</span>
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
                                <p className="text-gray-600 lg:text-gray-100 text-sm">Showcasing {capitalize(user.username)}'s build journey.</p>
                            </div>
                        </motion.div>

                        {/* Projects List */}
                        {projectsLoading ? (
                            <div className="bg-white rounded-md p-12 text-center border border-gray-100 shadow-sm">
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
                                className="bg-white rounded-md border border-gray-200 p-16 text-center shadow-sm"
                            >
                                <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-md flex items-center justify-center mx-auto mb-4 shadow-sm transform -rotate-6">
                                    <FiLayers size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No projects yet</h3>
                                <p className="text-gray-500 max-w-sm mx-auto">
                                    {capitalize(user.username)} hasn't published any projects yet. Check back later to see what they build!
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
                        shareUrl={user.subdomain ? getSubdomainUrl(user.subdomain) : window.location.href}
                        title={`Check out ${capitalize(user.username)}'s profile on ShowYourBuild`}
                    />
                )
            }

            {/* Follow/Following Modal */}
            {isFollowModalOpen && user && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
                    <div className="bg-white rounded-md w-full max-w-sm max-h-[80vh] flex flex-col shadow-2xl animate-in zoom-in-95">
                        <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 rounded-t-md z-10">
                            <h3 className="font-bold text-gray-900 capitalize text-lg">{followModalType}</h3>
                            <button
                                onClick={() => setIsFollowModalOpen(false)}
                                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <FiX size={20} />
                            </button>
                        </div>
                        <div className="overflow-y-auto p-2 custom-scrollbar flex-1">
                            {user[followModalType]?.length === 0 ? (
                                <div className="p-8 text-center text-gray-400 text-sm italic">
                                    No {followModalType} yet.
                                </div>
                            ) : (
                                <div className="flex flex-col gap-1">
                                    {user[followModalType]?.map(f => (
                                        <Link
                                            key={f._id}
                                            to={`/profile/${f.username}`}
                                            onClick={() => setIsFollowModalOpen(false)}
                                            className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-md transition-colors group"
                                        >
                                            <img
                                                src={f.avatar || `https://ui-avatars.com/api/?name=${capitalize(f.username)}&background=random`}
                                                alt={capitalize(f.username)}
                                                className="w-10 h-10 rounded-full object-cover border border-gray-200"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-gray-900 text-sm truncate group-hover:text-primary transition-colors">{capitalize(f.username)}</h4>
                                                {f.profession && <p className="text-xs text-gray-500 truncate">{f.profession}</p>}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </motion.div>
    );
};

export default PublicProfile;

