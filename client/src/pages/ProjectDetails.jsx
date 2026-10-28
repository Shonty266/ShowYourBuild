import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FiGithub, FiExternalLink, FiHeart, FiShare2, FiUser, FiUsers, FiCalendar, FiTag, FiEdit2, FiTrash2, FiLinkedin, FiTwitter, FiGlobe, FiEye, FiLayers, FiChevronLeft, FiChevronRight, FiYoutube, FiInstagram, FiBookmark, FiCornerDownRight, FiCpu, FiRefreshCw } from 'react-icons/fi';
import { SiBehance, SiDribbble } from 'react-icons/si';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import EditProjectModal from '../components/EditProjectModal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import ShareModal from '../components/ShareModal';
import SEO from '../components/SEO';
import ProjectCard from '../components/ProjectCard';
import { motion, AnimatePresence } from 'framer-motion';

const ProjectDetailsSkeleton = () => (
    <div className="w-full px-4 md:px-4 py-6 pb-30 md:pb-12 animate-pulse">
        {/* Header Skeleton */}
        <div className="h-10 bg-gray-200 rounded-xl w-1/3 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-10"></div>

        {/* Compact Header Skeleton */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                    <div className="h-8 bg-gray-200 rounded-xl w-1/2 mb-3"></div>
                    <div className="flex gap-3">
                        <div className="h-6 bg-gray-200 rounded w-20"></div>
                        <div className="h-6 bg-gray-200 rounded w-24"></div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <div className="h-10 bg-gray-200 rounded-xl w-16"></div>
                    <div className="h-10 bg-gray-200 rounded-xl w-16"></div>
                    <div className="h-10 bg-gray-200 rounded-xl w-20"></div>
                </div>
            </div>
        </div>

        <div className="space-y-4">
            {/* Gallery Skeleton */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="aspect-video bg-gray-200"></div>
                <div className="flex gap-2 p-3 bg-gray-50">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="w-20 h-14 bg-gray-200 rounded-xl"></div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-4">
                    {/* About Skeleton */}
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                        <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                        <div className="space-y-2">
                            <div className="h-4 bg-gray-100 rounded w-full"></div>
                            <div className="h-4 bg-gray-100 rounded w-full"></div>
                            <div className="h-4 bg-gray-100 rounded w-3/4"></div>
                        </div>
                    </div>
                    {/* Skills Skeleton */}
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                        <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                        <div className="flex flex-wrap gap-2">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="h-8 bg-gray-100 rounded-xl w-16"></div>
                            ))}
                        </div>
                    </div>
                </div>
                {/* Sidebar Skeleton */}
                <div className="space-y-4">
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                        <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                        <div className="flex gap-2">
                            <div className="h-10 bg-gray-200 rounded-xl flex-1"></div>
                            <div className="h-10 bg-gray-200 rounded-xl flex-1"></div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden h-72">
                        <div className="h-20 bg-gray-200"></div>
                        <div className="flex flex-col items-center -mt-10 px-4">
                            <div className="w-20 h-20 rounded-full bg-gray-200 border-4 border-white shadow-sm"></div>
                            <div className="h-6 bg-gray-200 rounded w-2/3 mt-3"></div>
                            <div className="h-4 bg-gray-100 rounded w-full mt-2"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const ProjectDetails = () => {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(0);
    const [isEditing, setIsEditing] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const { user } = useAuth();

    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);
    const [likeLoading, setLikeLoading] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);

    const [commentText, setCommentText] = useState('');
    const [commentLoading, setCommentLoading] = useState(false);

    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [replyLoading, setReplyLoading] = useState(false);

    const [bookmarked, setBookmarked] = useState(false);
    const [bookmarkLoading, setBookmarkLoading] = useState(false);

    const [direction, setDirection] = useState(0);
    const hasViewedRef = useRef(false);
    const [summaryLoading, setSummaryLoading] = useState(false);

    const handleRegenerateSummary = async () => {
        setSummaryLoading(true);
        try {
            const { data } = await axios.put(`/api/projects/${project._id}/summary`);
            setProject(prev => ({ ...prev, summary: data.summary }));
            toast.success('AI summary updated successfully!');
        } catch (error) {
            console.error('Failed to update summary:', error);
            toast.error(error.response?.data?.message || 'Failed to regenerate summary');
        } finally {
            setSummaryLoading(false);
        }
    };

    const slideVariants = {
        enter: (direction) => ({
            x: direction > 0 ? 1000 : -1000,
            opacity: 0
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1
        },
        exit: (direction) => ({
            zIndex: 0,
            x: direction < 0 ? 1000 : -1000,
            opacity: 0
        })
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { type: 'spring', stiffness: 100 }
        }
    };

    const timerRef = useRef(null);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const { data } = await axios.get(`/api/projects/${id}`);
                setProject(data);
                setLikesCount(data.likes?.length || 0);
                if (user && data.likes?.includes(user._id)) {
                    setLiked(true);
                }
                if (user && user.bookmarks?.includes(data._id)) {
                    setBookmarked(true);
                }

                // Fetch hybrid similar builds
                try {
                    const recRes = await axios.get(`/api/projects/${id}/recommendations`);
                    setRecommendations(recRes.data || []);
                } catch (recErr) {
                    console.warn('Failed to load similar builds:', recErr);
                }
            } catch (error) {
                console.error('Error fetching project:', error);
                toast.error('Failed to load project details');
            } finally {
                setLoading(false);
            }
        };

        timerRef.current = setTimeout(async () => {
            const viewKey = `viewed_project_${id}`;
            if (hasViewedRef.current || sessionStorage.getItem(viewKey)) return;
            hasViewedRef.current = true;
            sessionStorage.setItem(viewKey, 'true');
            try {
                await axios.post(`/api/projects/${id}/view`);
            } catch (error) {
                console.error('Error incrementing views:', error);
            }
        }, 3000);

        fetchProject();

        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [id, user]);

    if (loading) return <ProjectDetailsSkeleton />;
    if (!project) return null;

    const handleLike = async () => {
        if (!user) {
            toast.error('Please login to like projects');
            return;
        }
        if (likeLoading) return;
        try {
            setLikeLoading(true);
            const { data } = await axios.put(`/api/projects/${id}/like`);
            const isLikedNow = data.includes(user._id);
            setLiked(isLikedNow);
            setLikesCount(data.length);
            if (isLikedNow) toast.success('Project liked!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to like project');
        } finally {
            setLikeLoading(false);
        }
    };

    const handleBookmark = async () => {
        if (!user) {
            toast.error('Please login to bookmark projects');
            return;
        }
        if (bookmarkLoading) return;
        try {
            setBookmarkLoading(true);
            const { data } = await axios.put(`/api/projects/${id}/bookmark`);
            setBookmarked(data.bookmarks.includes(id));
            toast.success(data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to toggle bookmark');
        } finally {
            setBookmarkLoading(false);
        }
    };

    const handleShare = () => setIsShareModalOpen(true);

    const handleDeleteProject = async () => {
        try {
            setLoading(true);
            await axios.delete(`/api/projects/${id}`);
            toast.success('Project deleted successfully');
            window.location.href = '/profile';
        } catch (error) {
            console.error('Error deleting project:', error);
            toast.error(error.response?.data?.message || 'Failed to delete project');
        } finally {
            setLoading(false);
        }
    };

    const handlePostComment = async () => {
        if (!commentText.trim()) return;
        try {
            setCommentLoading(true);
            const { data } = await axios.post(`/api/projects/${id}/comment`, { text: commentText });
            setProject(prev => ({ ...prev, comments: data }));
            setCommentText('');
            toast.success('Comment posted!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to post comment');
        } finally {
            setCommentLoading(false);
        }
    };

    const handlePostReply = async (parentId) => {
        if (!replyText.trim()) return;
        try {
            setReplyLoading(true);
            const { data } = await axios.post(`/api/projects/${id}/comment`, { text: replyText, parentId });
            setProject(prev => ({ ...prev, comments: data }));
            setReplyText('');
            setReplyingTo(null);
            toast.success('Reply posted!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to post reply');
        } finally {
            setReplyLoading(false);
        }
    };

    const nextImage = () => {
        setDirection(1);
        setActiveImage((prev) => (prev + 1) % project.images.length);
    };

    const prevImage = () => {
        setDirection(-1);
        setActiveImage((prev) => (prev - 1 + project.images.length) % project.images.length);
    };

    const getImageUrl = (url) => url ? (url.startsWith('http') ? url : `${window.location.origin}${url}`) : null;
    const getAvatarUrl = (url) => url ? (url.startsWith('http') ? url : `${window.location.origin}${url}`) : null;

    const formatCommentDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        const diffInHours = Math.floor(diffInMinutes / 60);

        if (diffInHours < 24 && diffInSeconds >= 0) {
            if (diffInHours > 0) {
                return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
            }
            if (diffInMinutes > 0) {
                return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
            }
            return 'Just now';
        }

        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen bg-gray-50"
        >
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full px-4 md:px-4 py-6 pb-30 md:pb-12"
            >
                <PageHeader
                    title="Project Details"
                    subtitle="View and manage your project details here."
                />

                {project && (
                    <SEO
                        title={project.title}
                        description={project.description}
                        image={project.images && project.images.length > 0 ? getImageUrl(project.images[0]) : null}
                    />
                )}

                <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">{project.title}</h1>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                                {project.type && (
                                    <span className="flex items-center gap-1 bg-primary/5 text-primary px-2 py-1 rounded font-semibold">
                                        <FiTag className="w-3 h-3" /> {project.type}
                                    </span>
                                )}
                                {project.stage && (
                                    <span className="flex items-center gap-1 bg-gray-100 text-gray-800 px-2 py-1 rounded font-semibold border border-gray-200">
                                        <FiLayers className="w-3 h-3" /> {project.stage}
                                    </span>
                                )}
                                <span className="flex items-center gap-1">
                                    <FiCalendar className="w-3 h-3" /> {formatCommentDate(project.createdAt)}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={handleLike}
                                className={`flex items-center gap-1 px-3 py-1.5 rounded-md font-medium transition-all text-sm ${liked
                                    ? 'bg-rose-50 text-rose-600 border border-rose-200'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                    }`}
                            >
                                <FiHeart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                                <span>{likesCount}</span>
                            </button>
                            <button
                                onClick={handleBookmark}
                                className={`flex items-center gap-1 px-3 py-1.5 rounded-md font-medium transition-all text-sm ${bookmarked
                                    ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                    }`}
                            >
                                <FiBookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                                <span>Save</span>
                            </button>
                            <div className="flex items-center gap-1 px-3 py-1.5 rounded-md font-medium bg-white text-gray-700 border border-gray-200 text-sm">
                                <FiEye className="w-4 h-4" />
                                <span>{project.views || 0}</span>
                            </div>
                            <button
                                onClick={handleShare}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-md font-medium bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition-all text-sm"
                            >
                                <FiShare2 className="w-4 h-4" />
                                <span>Share</span>
                            </button>
                        </div>
                    </div>
                </motion.div>

                <div className="space-y-4">
                    <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="aspect-video bg-gray-100 relative group">
                            <AnimatePresence initial={false} custom={direction}>
                                {project.images && project.images.length > 0 ? (
                                    <motion.img
                                        key={activeImage}
                                        src={getImageUrl(project.images[activeImage])}
                                        alt={project.title}
                                        custom={direction}
                                        variants={slideVariants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={{
                                            x: { type: "spring", stiffness: 300, damping: 30 },
                                            opacity: { duration: 0.2 }
                                        }}
                                        className="absolute inset-0 w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">No images available</div>
                                )}
                            </AnimatePresence>

                            {project.images && project.images.length > 1 && (
                                <div className="absolute inset-0 flex items-center justify-between p-4 pointer-events-none z-10">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                        className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm pointer-events-auto"
                                    >
                                        <FiChevronLeft size={24} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                        className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm pointer-events-auto"
                                    >
                                        <FiChevronRight size={24} />
                                    </button>
                                </div>
                            )}
                        </div>
                        {project.images && project.images.length > 1 && (
                            <div className="flex gap-2 p-3 overflow-x-auto bg-gray-50">
                                {project.images.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setActiveImage(idx)}
                                        className={`relative w-20 h-14 rounded-md overflow-hidden flex-shrink-0 border-2 transition-all ${activeImage === idx ? 'border-primary ring-2 ring-primary/20' : 'border-transparent opacity-70 hover:opacity-100'}`}
                                    >
                                        <img src={getImageUrl(img)} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2 space-y-4">
                            {/* AI Build Summary Card */}
                            {(project.summary || (user && ((typeof project.user === 'object' && project.user?._id === user._id) || project.user === user._id || user.isAdmin))) && (
                                <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 relative overflow-hidden">
                                    <div className="flex items-center justify-between gap-3 mb-3">
                                        <div>
                                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                                <div className="w-1 h-4 bg-primary rounded-full"></div>
                                                AI Build Summary
                                            </h3>
                                            <p className="text-xs text-gray-500 mt-0.5">2-sentence synthesis of what was built & key challenges solved</p>
                                        </div>

                                        {(user && ((typeof project.user === 'object' && project.user?._id === user._id) || project.user === user._id || user.isAdmin)) && (
                                            <button
                                                type="button"
                                                onClick={handleRegenerateSummary}
                                                disabled={summaryLoading}
                                                className="text-xs font-semibold px-3 py-1.5 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-all shadow-xs shrink-0"
                                                title="Generate or update 2-sentence summary with AI"
                                            >
                                                <FiRefreshCw size={12} className={summaryLoading ? "animate-spin text-primary" : "text-primary"} />
                                                {summaryLoading ? 'Generating...' : project.summary ? 'Regenerate' : 'Generate Summary'}
                                            </button>
                                        )}
                                    </div>

                                    {project.summary ? (
                                        <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                                            {project.summary}
                                        </p>
                                    ) : (
                                        <div className="text-xs text-gray-500">
                                            No AI summary available yet. Click "Generate Summary" to create one automatically.
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                                <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-primary rounded-full"></div>
                                    About Project
                                </h3>
                                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">{project.description}</p>
                            </motion.div>

                            <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col gap-4">
                                {project.skills && project.skills.length > 0 && (
                                    <div>
                                        <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                                            <div className="w-1 h-4 bg-primary rounded-full"></div>
                                            Skills & Tools
                                        </h3>
                                        <div className="flex flex-wrap gap-1.5">
                                            {project.skills.map((skill, index) => (
                                                <span key={`skill-${index}`} className="px-2.5 py-1 bg-primary text-white rounded-md text-xs font-semibold">{skill}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {project.tags && project.tags.length > 0 && (
                                    <div>
                                        <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                                            <div className="w-1 h-4 bg-primary rounded-full"></div>
                                            Tags
                                        </h3>
                                        <div className="flex flex-wrap gap-1.5">
                                            {project.tags.map((tag, index) => (
                                                <span key={`tag-${index}`} className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md text-xs font-medium border border-gray-200">#{tag}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </motion.div>

                            <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <div className="w-1 h-6 bg-primary rounded-full"></div>
                                    Comments ({project.comments?.length || 0})
                                </h3>

                                {user ? (
                                    <div className="mb-4">
                                        <textarea
                                            value={commentText}
                                            onChange={(e) => setCommentText(e.target.value)}
                                            placeholder="Share your thoughts..."
                                            rows="3"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary outline-none resize-none text-sm"
                                        />
                                        <div className="flex justify-end mt-3">
                                            <button
                                                onClick={handlePostComment}
                                                disabled={commentLoading || !commentText.trim()}
                                                className="px-4 py-2 bg-primary text-white rounded-md font-medium disabled:opacity-50"
                                            >
                                                {commentLoading ? 'Posting...' : 'Post Comment'}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mb-4 p-4 bg-gray-50 rounded-md border border-gray-200 text-center">
                                        <p className="text-gray-600 text-sm">
                                            <a href="/login" className="text-primary font-semibold hover:underline">Sign in</a> to leave a comment
                                        </p>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    {project.comments && project.comments.length > 0 ? (
                                        [...project.comments].reverse().map((comment) => (
                                            <div key={comment._id} className="border-b border-gray-100 pb-4 last:border-0">
                                                <div className="flex items-start gap-3">
                                                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 border border-gray-200">
                                                        {comment.user?.avatar ? (
                                                            <img src={getAvatarUrl(comment.user.avatar)} alt={comment.user.username} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-[#023E8A] text-white font-semibold">
                                                                {comment.user?.username?.[0]?.toUpperCase() || 'U'}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="font-semibold text-gray-900 text-sm">{comment.user?.username || 'Anonymous'}</span>
                                                            <span className="text-xs text-gray-500">{formatCommentDate(comment.createdAt)}</span>
                                                        </div>
                                                        <p className="text-gray-600 text-sm">{comment.text}</p>

                                                        {user && (
                                                            <button
                                                                onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                                                                className="text-xs font-semibold text-gray-500 hover:text-primary mt-2 flex items-center gap-1"
                                                            >
                                                                <FiCornerDownRight className="w-3 h-3" /> Reply
                                                            </button>
                                                        )}

                                                        {replyingTo === comment._id && (
                                                            <div className="mt-3">
                                                                <textarea
                                                                    value={replyText}
                                                                    onChange={(e) => setReplyText(e.target.value)}
                                                                    placeholder={`Replying to ${comment.user?.username}...`}
                                                                    rows="2"
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary outline-none resize-none text-sm"
                                                                />
                                                                <div className="flex justify-end gap-2 mt-2">
                                                                    <button onClick={() => setReplyingTo(null)} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-md font-medium">Cancel</button>
                                                                    <button
                                                                        onClick={() => handlePostReply(comment._id)}
                                                                        disabled={replyLoading || !replyText.trim()}
                                                                        className="px-3 py-1.5 bg-primary text-white rounded-md text-xs font-medium disabled:opacity-50"
                                                                    >
                                                                        Post Reply
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {comment.replies && comment.replies.length > 0 && (
                                                            <div className="mt-4 space-y-3 pl-3 border-l-2 border-gray-100">
                                                                {comment.replies.map(reply => (
                                                                    <div key={reply._id} className="flex items-start gap-2">
                                                                        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 border border-gray-200 mt-0.5 shrink-0">
                                                                            {reply.user?.avatar ? (
                                                                                <img src={getAvatarUrl(reply.user.avatar)} alt={reply.user.username} className="w-full h-full object-cover" />
                                                                            ) : (
                                                                                <div className="w-full h-full flex items-center justify-center bg-[#023E8A] text-white text-xs font-semibold">
                                                                                    {reply.user?.username?.[0]?.toUpperCase() || 'U'}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                        <div className="bg-gray-50 rounded-md rounded-tl-sm p-3 flex-1">
                                                                            <div className="flex items-center gap-2 mb-1">
                                                                                <span className="font-semibold text-gray-900 text-xs">{reply.user?.username || 'Anonymous'}</span>
                                                                                <span className="text-[10px] text-gray-500">{formatCommentDate(reply.createdAt)}</span>
                                                                            </div>
                                                                            <p className="text-gray-600 text-sm whitespace-pre-wrap">{reply.text}</p>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-gray-500 text-center py-4 text-sm">No comments yet.</p>
                                    )}
                                </div>
                            </motion.div>
                        </div>

                        <div className="space-y-4">
                            <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                                <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-primary rounded-full"></div>
                                    Links
                                </h3>
                                <div className="flex gap-2">
                                    {project.liveLink ? (
                                        <a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full bg-primary text-white py-2.5 rounded-md font-medium text-sm">
                                            <FiExternalLink className="w-4 h-4" /> Live Site
                                        </a>
                                    ) : (
                                        <button disabled className="flex items-center justify-center gap-2 w-full bg-gray-100 text-gray-400 py-2.5 rounded-md font-medium text-sm">
                                            <FiExternalLink className="w-4 h-4" /> Live Site
                                        </button>
                                    )}
                                    {project.githubLink && (
                                        <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full bg-white text-gray-800 border border-gray-200 py-2.5 rounded-md font-medium text-sm">
                                            <FiLayers className="w-4 h-4" /> Assets
                                        </a>
                                    )}
                                </div>
                            </motion.div>

                            <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                                <div className="h-20 bg-primary relative">
                                    <div className="absolute inset-0 bg-white/10" ></div>
                                </div>
                                <div className="px-4 pb-4 -mt-10 flex flex-col items-center text-center">
                                    <Link to={user && project.user._id === (user._id || user) ? '/profile' : `/profile/${project.user.username}`} className="group flex flex-col items-center w-full relative z-10">
                                        <div className="w-20 h-20 rounded-full overflow-hidden bg-white border-4 border-white shadow-sm group-hover:scale-105 transition-transform">
                                            {project.user?.avatar ? (
                                                <img src={getAvatarUrl(project.user.avatar)} alt={project.user.username} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400">
                                                    <FiUser className="w-8 h-8" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="mt-2">
                                            <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors">{project.user?.username || 'Unknown User'}</h3>
                                            <p className="text-gray-500 text-xs mt-1 line-clamp-2">{project.user?.bio || 'No bio available'}</p>
                                        </div>
                                    </Link>
                                    <div className="mt-4 w-full pt-3 border-t border-gray-50">
                                        <div className="flex justify-center gap-2">
                                            {[
                                                { key: 'github', Icon: FiGithub },
                                                { key: 'linkedin', Icon: FiLinkedin },
                                                { key: 'twitter', Icon: FiTwitter },
                                                { key: 'instagram', Icon: FiInstagram },
                                                { key: 'behance', Icon: SiBehance },
                                                { key: 'dribbble', Icon: SiDribbble },
                                                { key: 'youtube', Icon: FiYoutube },
                                                { key: 'website', Icon: FiGlobe }
                                            ].filter(({ key }) => project.user?.socialLinks?.[key]).map(({ key, Icon }) => (
                                                <a key={key} href={project.user.socialLinks[key]} target="_blank" rel="noopener noreferrer" className="p-2 text-gray-500 hover:text-white hover:bg-primary rounded-md transition-all bg-gray-50">
                                                    <Icon className="w-4 h-4" />
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {project.teammates && project.teammates.some(t => t.status === 'accepted') && (
                                <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-2">
                                        <div className="w-1 h-6 bg-primary rounded-full"></div>
                                        Project Team
                                    </h3>
                                    <div className="space-y-3">
                                        {project.teammates.filter(t => t.status === 'accepted').map((teammate) => (
                                            <div key={teammate.user._id} className="flex items-center gap-3 p-2 rounded-md border border-gray-50 hover:bg-gray-50 transition-all group">
                                                <img
                                                    src={teammate.user.avatar || `https://ui-avatars.com/api/?name=${teammate.user.username}&background=random`}
                                                    alt={teammate.user.username}
                                                    className="w-10 h-10 rounded-full border border-gray-100 shrink-0"
                                                />
                                                {/* Social links */}
                                                <div className="flex gap-1 shrink-0">
                                                    {[
                                                        { key: 'github', Icon: FiGithub },
                                                        { key: 'linkedin', Icon: FiLinkedin },
                                                        { key: 'twitter', Icon: FiTwitter },
                                                        { key: 'instagram', Icon: FiInstagram },
                                                        { key: 'behance', Icon: SiBehance },
                                                        { key: 'dribbble', Icon: SiDribbble },
                                                        { key: 'youtube', Icon: FiYoutube },
                                                        { key: 'website', Icon: FiGlobe },
                                                    ].map(({ key, Icon }) => {
                                                        const link = teammate.user.socialLinks?.[key];
                                                        if (!link) return null;
                                                        return (
                                                            <a
                                                                key={key}
                                                                href={link}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                onClick={e => e.stopPropagation()}
                                                                className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md transition-all"
                                                                title={key}
                                                            >
                                                                <Icon size={12} />
                                                            </a>
                                                        );
                                                    })}
                                                </div>
                                                <Link
                                                    to={`/profile/${teammate.user.username}`}
                                                    className="flex-1 min-w-0"
                                                >
                                                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-primary transition-colors truncate">
                                                        {teammate.user.username}
                                                    </h4>
                                                    <p className="text-[10px] font-bold text-primary uppercase tracking-wider truncate">
                                                        {teammate.role || 'Collaborator'}
                                                    </p>
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {user && !user.isAdmin && project.user && (() => {
                                const ownerId = project.user._id || project.user;
                                const isOwner = ownerId && ownerId.toString() === user._id.toString();

                                if (!isOwner) return null;
                                return (
                                    <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col gap-3">
                                        <button onClick={() => setIsEditing(true)} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-medium bg-primary text-white hover:opacity-90 transition-all">
                                            <FiEdit2 className="w-4 h-4" /> Edit Project
                                        </button>
                                        <button onClick={() => setIsDeleteModalOpen(true)} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-medium bg-white text-red-600 border border-red-200 hover:bg-red-50 transition-all">
                                            <FiTrash2 className="w-4 h-4" /> Delete Project
                                        </button>
                                    </motion.div>
                                );
                            })()}
                        </div>
                    </div>
                </div>

                {/* Similar Builds Recommendation Section */}
                {recommendations && recommendations.length > 0 && (
                    <motion.div variants={itemVariants} className="mt-8 pt-8 border-t border-gray-100">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                    <div className="w-1 h-5 bg-primary rounded-full"></div>
                                    Similar Builds You Might Like
                                </h2>
                                <p className="text-xs text-gray-500 mt-1">Discovered using hybrid semantic embeddings & tech stack matching</p>
                            </div>
                            <span className="text-xs text-gray-400 font-medium">
                                {recommendations.length} {recommendations.length === 1 ? 'build' : 'builds'}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {recommendations.map(recProject => (
                                <ProjectCard key={recProject._id} project={recProject} />
                            ))}
                        </div>
                    </motion.div>
                )}

                {isEditing && (
                    <EditProjectModal
                        project={project}
                        onClose={() => setIsEditing(false)}
                        onUpdate={(updatedProject) => {
                            setProject(updatedProject);
                            toast.success('Project updated successfully!');
                            setTimeout(() => window.location.reload(), 1000);
                        }}
                    />
                )}

                <ConfirmationModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={handleDeleteProject}
                    title="Delete Project?"
                    message="Are you sure you want to delete this project? This action cannot be undone."
                    isLoading={loading}
                />
            </motion.div>

            {project && (
                <ShareModal
                    isOpen={isShareModalOpen}
                    onClose={() => setIsShareModalOpen(false)}
                    shareUrl={window.location.href}
                    title={`Check out ${project.title} on ShowYourBuild`}
                />
            )}
        </motion.div>
    );
};

export default ProjectDetails;
