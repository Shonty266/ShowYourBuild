import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FiGithub, FiExternalLink, FiHeart, FiShare2, FiPlus, FiUser, FiCalendar, FiTag, FiEdit2, FiTrash2, FiLinkedin, FiTwitter, FiGlobe, FiMessageSquare, FiEye, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import EditProjectModal from '../components/EditProjectModal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import ShareModal from '../components/ShareModal';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';

const ProjectDetails = () => {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(0);
    const [isEditing, setIsEditing] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const { user } = useAuth();

    // Check if user has liked
    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);
    const [likeLoading, setLikeLoading] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);

    // Comment state
    const [commentText, setCommentText] = useState('');
    const [commentLoading, setCommentLoading] = useState(false);

    const hasViewedRef = useRef(false);

    const timerRef = useRef(null);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const { data } = await axios.get(`/api/projects/${id}`);
                setProject(data);
                // document.title set via SEO component
                setLikesCount(data.likes?.length || 0);
                if (user && data.likes?.includes(user._id)) {
                    setLiked(true);
                }
            } catch (error) {
                console.error('Error fetching project:', error);
                toast.error('Failed to load project details');
            } finally {
                setLoading(false);
            }
        };

        // 3-second rule for view counting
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

    const handleLike = async () => {
        if (!user) {
            toast.error('Please login to like projects');
            return;
        }
        if (likeLoading) return;

        try {
            setLikeLoading(true);
            const { data } = await axios.put(`/api/projects/${id}/like`);

            // Toggle local state based on response
            // The API returns the updated likes array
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

    const handleShare = () => {
        setIsShareModalOpen(true);
    };

    const handleDeleteProject = async () => {
        setLoading(true);
        try {
            await axios.delete(`/api/projects/${project._id}`);
            toast.success('Project deleted successfully');
            window.location.href = '/profile';
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete project');
            setLoading(false);
        }
    };

    const handlePostComment = async () => {
        if (!commentText.trim()) return;

        setCommentLoading(true);
        try {
            const { data } = await axios.post(`/api/projects/${id}/comment`, {
                text: commentText
            });
            // data is the updated comments array
            setProject(prev => ({
                ...prev,
                comments: data
            }));
            setCommentText('');
            toast.success('Comment posted!');
        } catch (error) {
            console.error('Error posting comment:', error);
            toast.error('Failed to post comment');
        } finally {
            setCommentLoading(false);
        }
    };

    const formatCommentDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) {
            return 'Just now';
        } else if (diffInSeconds < 3600) {
            const mins = Math.floor(diffInSeconds / 60);
            return `${mins} ${mins === 1 ? 'min' : 'mins'} ago`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
        } else {
            return date.toLocaleDateString();
        }
    };

    if (loading) return <Loader />;
    if (!project) return <div className="text-center py-20 text-gray-500">Project not found</div>;

    const apiUrl = import.meta.env.VITE_API_URL || 'https://show-your-build.onrender.com';

    const getImageUrl = (path) => {
        if (!path) return '';
        if (path.startsWith('http')) return path;
        return `${apiUrl}${path}`;
    };

    const getAvatarUrl = (avatar) => {
        if (!avatar) return null;
        return getImageUrl(avatar);
    };

    const nextImage = () => {
        if (!project.images || project.images.length <= 1) return;
        setActiveImage((prev) => (prev + 1) % project.images.length);
    };

    const prevImage = () => {
        if (!project.images || project.images.length <= 1) return;
        setActiveImage((prev) => (prev - 1 + project.images.length) % project.images.length);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen bg-gray-50"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-30 md:pb-12">
                {/* Header Section */}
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

                {/* Compact Header with Actions */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">{project.title}</h1>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                                <span className="flex items-center gap-1 bg-primary/5 text-primary px-2 py-1 rounded font-semibold">
                                    <FiTag className="w-3 h-3" /> {project.type}
                                </span>
                                <span className="flex items-center gap-1">
                                    <FiCalendar className="w-3 h-3" /> {formatCommentDate(project.createdAt)}
                                </span>

                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-2">

                            <button
                                onClick={handleLike}
                                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium transition-all text-sm ${liked
                                    ? 'bg-rose-50 text-rose-600 border border-rose-200'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                    }`}
                            >
                                <FiHeart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                                <span>{likesCount}</span>
                            </button>
                            <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium bg-white text-gray-700 border border-gray-200 text-sm">
                                <FiEye className="w-4 h-4" />
                                <span>{project.views || 0}</span>
                            </div>
                            <button
                                onClick={handleShare}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition-all text-sm"
                                title="Share"
                            >
                                <FiShare2 className="w-4 h-4" />
                                <span>Share</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Content - Single Column */}
                <div className="space-y-4">
                    {/* Image Gallery */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="aspect-video bg-gray-100 relative group">
                            {project.images && project.images.length > 0 ? (
                                <img
                                    src={getImageUrl(project.images[activeImage])}
                                    alt={project.title}
                                    className="w-full h-full object-cover transition-transform duration-500"
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-400">No images available</div>
                            )}

                            {/* Navigation Arrows */}
                            {project.images && project.images.length > 1 && (
                                <>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            prevImage();
                                        }}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
                                        aria-label="Previous Image"
                                    >
                                        <FiChevronLeft size={24} />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            nextImage();
                                        }}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm"
                                        aria-label="Next Image"
                                    >
                                        <FiChevronRight size={24} />
                                    </button>
                                </>
                            )}
                        </div>
                        {/* Thumbnails */}
                        {project.images && project.images.length > 1 && (
                            <div className="flex gap-2 p-3 overflow-x-auto bg-gray-50">
                                {project.images.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setActiveImage(idx)}
                                        className={`relative w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${activeImage === idx ? 'border-primary ring-2 ring-primary/20' : 'border-transparent opacity-70 hover:opacity-100'
                                            }`}
                                    >
                                        <img
                                            src={getImageUrl(img)}
                                            alt={`View ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Info Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Description & Details */}
                        <div className="md:col-span-2 space-y-4">
                            {/* Description */}
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                                <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-primary rounded-full"></div>
                                    About Project
                                </h3>
                                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">{project.description}</p>
                            </div>

                            {/* Tech Stack & Tags */}
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col gap-4">
                                {project.skills && project.skills.length > 0 && (
                                    <div className="flex-1">
                                        <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                                            <div className="w-1 h-4 bg-primary rounded-full"></div>
                                            Tech Stack
                                        </h3>
                                        <div className="flex flex-wrap gap-1.5">
                                            {project.skills.map((skill, index) => (
                                                <span key={`skill-${index}`} className="px-2.5 py-1 bg-primary text-white rounded-md text-xs font-semibold flex items-center gap-1">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {project.tags && project.tags.length > 0 && (
                                    <div className="flex-1">
                                        <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                                            <div className="w-1 h-4 bg-primary rounded-full"></div>
                                            Tags
                                        </h3>
                                        <div className="flex flex-wrap gap-1.5">
                                            {project.tags.map((tag, index) => (
                                                <span key={`tag-${index}`} className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium border border-gray-200">
                                                    #{tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Comment Section */}
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <div className="w-1 h-6 bg-primary rounded-full"></div>
                                    Comments ({project.comments?.length || 0})
                                </h3>

                                {/* Comment Form */}
                                {user ? (
                                    <div className="mb-4">
                                        <textarea
                                            value={commentText}
                                            onChange={(e) => setCommentText(e.target.value)}
                                            placeholder="Share your thoughts..."
                                            rows="3"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none text-sm"
                                        />
                                        <div className="flex justify-end mt-3">
                                            <button
                                                onClick={handlePostComment}
                                                disabled={commentLoading || !commentText.trim()}
                                                className="px-6 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-all text-sm font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {commentLoading ? 'Posting...' : 'Post Comment'}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
                                        <p className="text-gray-600 text-sm">
                                            <a href="/login" className="text-primary font-semibold hover:underline">Sign in</a> to leave a comment
                                        </p>
                                    </div>
                                )}

                                {/* Comments List */}
                                <div className="space-y-4">
                                    {project.comments && project.comments.length > 0 ? (
                                        [...project.comments].reverse().map((comment) => (
                                            <div key={comment._id} className="border-b border-gray-100 pb-4 last:border-0">
                                                <div className="flex items-start gap-3">
                                                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200">
                                                        {comment.user?.avatar ? (
                                                            <img
                                                                src={getAvatarUrl(comment.user.avatar)}
                                                                alt={comment.user.username}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                                                                {comment.user?.username?.[0]?.toUpperCase() || 'U'}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="font-semibold text-gray-900 text-sm">{comment.user?.username || 'Anonymous'}</span>
                                                            <span className="text-xs text-gray-500">
                                                                {formatCommentDate(comment.createdAt)}
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-600 text-sm font-semibold">{comment.text}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-gray-500 text-center py-8 text-sm">No comments yet. Be the first to comment!</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-4 flex flex-col">
                            {/* Links */}
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                                <h3 className="text-base font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    <div className="w-1 h-4 bg-primary rounded-full"></div>
                                    Links
                                </h3>
                                <div className="flex gap-2">
                                    {project.liveLink ? (
                                        <a
                                            href={project.liveLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-2 w-full bg-primary text-white hover:opacity-90 py-2 rounded-lg font-medium transition-all text-sm shadow-md"
                                        >
                                            <FiExternalLink className="w-4 h-4" /> Live Site
                                        </a>
                                    ) : (
                                        <button
                                            disabled
                                            className="flex items-center justify-center gap-2 w-full bg-gray-100 text-gray-400 py-2 rounded-lg font-medium cursor-not-allowed text-sm"
                                        >
                                            <FiExternalLink className="w-4 h-4" /> Live Site
                                        </button>
                                    )}
                                    {project.githubLink ? (
                                        <a
                                            href={project.githubLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-2 w-full bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 py-2 rounded-lg font-medium transition-all text-sm"
                                        >
                                            <FiGithub className="w-4 h-4" /> Source Code
                                        </a>
                                    ) : (
                                        <button
                                            disabled
                                            className="flex items-center justify-center gap-2 w-full bg-gray-100 text-gray-400 border border-gray-200 py-2 rounded-lg font-medium cursor-not-allowed text-sm"
                                        >
                                            <FiGithub className="w-4 h-4" /> Source Code
                                        </button>
                                    )}
                                </div>
                            </div>


                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow h-[280px] flex flex-col">
                                <div className="h-20 bg-primary relative shrink-0">
                                    <div className="absolute inset-0 bg-white/10" ></div>
                                </div>
                                <div className="px-4 pb-4 -mt-10 flex-1 flex flex-col items-center text-center">
                                    <Link
                                        to={user && project.user._id === user._id ? '/profile' : `/profile/${project.user._id}`}
                                        title={"View Profile" || 'Unknown User'}
                                        className="group flex flex-col items-center w-full rounded-xl p-2 transition-colors relative z-10"
                                    >
                                        <div className="w-20 h-20 rounded-full overflow-hidden bg-white border-4 border-white shadow-sm group-hover:scale-105 transition-transform">
                                            {project.user?.avatar ? (
                                                <img src={getAvatarUrl(project.user.avatar)} alt={project.user.username} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400">
                                                    <FiUser className="w-8 h-8" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-2 w-full flex-1 overflow-hidden">
                                            <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors block truncate px-2">
                                                {project.user?.username || 'Unknown User'}
                                            </h3>
                                            {project.user?.bio ? (
                                                <p className="text-gray-500 text-xs mt-1 line-clamp-3 max-w-[220px] mx-auto group-hover:text-gray-600 transition-colors">{project.user.bio}</p>
                                            ) : (
                                                <p className="text-gray-400 text-xs mt-1 italic">No bio available</p>
                                            )}
                                        </div>
                                    </Link>

                                    <div className="mt-auto w-full pt-3 border-t border-gray-50 shrink-0">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Connect</p>
                                        <div className="flex justify-center gap-2">
                                            {[
                                                { key: 'github', Icon: FiGithub },
                                                { key: 'linkedin', Icon: FiLinkedin },
                                                { key: 'twitter', Icon: FiTwitter },
                                                { key: 'website', Icon: FiGlobe }
                                            ].map(({ key, Icon }) => {
                                                const link = project.user?.socialLinks?.[key];
                                                if (link) {
                                                    return (
                                                        <a
                                                            key={key}
                                                            href={link}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="p-2 text-gray-500 hover:text-white hover:bg-primary rounded-lg transition-all bg-gray-50 hover:shadow-md hover:-translate-y-0.5"
                                                            title={key}
                                                        >
                                                            <Icon className="w-4 h-4" />
                                                        </a>
                                                    );
                                                }
                                                return (
                                                    <div key={key} className="p-2 text-gray-300 bg-gray-50/50 rounded-lg cursor-not-allowed" title={`${key} (Not available)`}>
                                                        <Icon className="w-4 h-4" />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {user && !user.isAdmin && project.user && (project.user._id === user._id || project.user === user._id) && (
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col gap-3">
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium bg-primary text-white hover:opacity-90 transition-all shadow-sm group"
                                    >
                                        <FiEdit2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                        Edit Project
                                    </button>
                                    <button
                                        onClick={() => setIsDeleteModalOpen(true)}
                                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium bg-white text-red-600 border border-red-200 hover:bg-red-50 transition-all shadow-sm group"
                                    >
                                        <FiTrash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                        Delete Project
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {isEditing && (
                    <EditProjectModal
                        project={project}
                        onClose={() => setIsEditing(false)}
                        onUpdate={(updatedProject) => {
                            setProject(updatedProject);
                            window.location.reload();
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
            </div>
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