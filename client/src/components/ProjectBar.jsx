import React, { useState, useEffect } from 'react';
import { FiHeart, FiMessageSquare, FiLayers, FiExternalLink, FiClock, FiArrowRight, FiEye } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import EditProjectModal from './EditProjectModal';

const ProjectBar = ({ project, showAuthor = true, allowEdit = false, onDelete, onEdit, collaborated = false }) => {
    const { user } = useAuth();
    const [likes, setLikes] = useState(project.likes || []);
    const [isLiked, setIsLiked] = useState(false);

    useEffect(() => {
        if (user && project.likes) {
            setIsLiked(project.likes.includes(user._id));
        }
    }, [user, project.likes]);

    const handleLike = async (e) => {
        e.preventDefault();
        if (!user) {
            toast.error('Please login to like projects');
            return;
        }

        const previousLikes = [...likes];
        const previousIsLiked = isLiked;

        if (isLiked) {
            setLikes(likes.filter(id => id !== user._id));
            setIsLiked(false);
        } else {
            setLikes([...likes, user._id]);
            setIsLiked(true);
        }

        try {
            const { data } = await axios.put(`/api/projects/${project._id}/like`);
            setLikes(data);
            const likedNow = data.includes(user._id);
            setIsLiked(likedNow);
            if (likedNow) {
                toast.success('Project liked!');
            }
        } catch (error) {
            setLikes(previousLikes);
            setIsLiked(previousIsLiked);
            console.error('Error liking project:', error);
            toast.error(error.response?.data?.message || 'Failed to like project');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 flex flex-col sm:flex-row h-auto relative">
            <Link to={`/explore/${project._id}`} className="absolute inset-0 z-0" aria-label={`View details for ${project.title}`}></Link>

            {/* Image Section */}
            <div className="relative w-full sm:w-80 h-56 sm:h-64 shrink-0 bg-gray-200 overflow-hidden">
                <img
                    src={project.images[0]}
                    alt={project.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 group-hover:bg-transparent transition-colors pointer-events-none" />

                {/* Type & Role Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                    {project.type && (
                        <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider text-gray-900 shadow-sm w-fit">
                            {project.type}
                        </div>
                    )}
                    {collaborated && (
                        <div className="bg-primary/90 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider text-white shadow-sm w-fit flex items-center gap-1">
                            Collaborated
                        </div>
                    )}
                </div>
            </div>

            {/* Content Section */}
            <div className="flex-1 p-4 flex flex-col min-w-0 relative z-10 pointer-events-none">
                {/* Header */}
                <div className="flex justify-between items-start mb-3">
                    <div className="min-w-0 flex-1 mr-4">
                        <div className="flex items-center gap-2 mb-2 text-xs text-gray-500">
                            {showAuthor && project.user && (
                                <div className="flex items-center gap-1.5">
                                    <img
                                        src={project.user.avatar}
                                        alt={project.user.username}
                                        className="w-5 h-5 rounded-full object-cover ring-1 ring-gray-100"
                                    />
                                    <span className="font-medium text-gray-900">{project.user.username}</span>
                                </div>
                            )}
                            {showAuthor && <span>•</span>}
                            <span className="flex items-center gap-1">
                                <FiClock size={10} />
                                {formatDate(project.createdAt)}
                            </span>
                        </div>

                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-gray-600 transition-colors truncate">
                            {project.title}
                        </h3>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 shrink-0 pointer-events-auto">
                        {project.githubLink && (
                            <a
                                href={project.githubLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-full transition-all border border-transparent hover:border-gray-200"
                                title="Project Assets"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <FiLayers size={18} />
                            </a>
                        )}
                        {project.liveLink && (
                            <a
                                href={project.liveLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-full transition-all border border-transparent hover:border-gray-200"
                                title="Live Demo"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <FiExternalLink size={18} />
                            </a>
                        )}
                    </div>
                </div>

                <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-2">
                    {project.description}
                </p>

                {/* Tech Stack & Tags - Compact */}
                <div className="mt-auto mb-5 space-y-2.5">
                    {/* Tech Stack / Skills */}
                    {project.skills && project.skills.length > 0 && (
                        <div className="flex items-start gap-2">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pt-1 shrink-0">Skills & Tools</span>
                            <div className="flex flex-wrap gap-1.5">
                                {project.skills.slice(0, 4).map((skill, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-primary text-white text-xs font-medium rounded-xl">
                                        {skill}
                                    </span>
                                ))}
                                {project.skills.length > 4 && (
                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-medium rounded-full">
                                        +{project.skills.length - 4}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Tags */}
                    {project.tags && project.tags.length > 0 && (
                        <div className="flex items-start gap-2">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pt-1 shrink-0">Tags</span>
                            <div className="flex flex-wrap gap-1.5">
                                {project.tags.slice(0, 4).map((tag, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-xl">
                                        #{tag}
                                    </span>
                                ))}
                                {project.tags.length > 4 && (
                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-medium rounded-full">
                                        +{project.tags.length - 4}
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between pointer-events-auto">
                    <div className="flex gap-3">
                        {allowEdit && user && (
                            (() => {
                                const projectUserId = project.user?._id || project.user;
                                return projectUserId && user._id && projectUserId.toString() === user._id.toString();
                            })()
                        ) && (
                                <>
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (onEdit) {
                                                onEdit(project);
                                            }
                                        }}
                                        className="text-xs font-medium text-gray-500 hover:text-black transition-colors underline"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (onDelete) {
                                                onDelete(project._id);
                                            }
                                        }}
                                        className="text-xs font-medium text-red-400 hover:text-red-600 transition-colors"
                                    >
                                        Delete
                                    </button>
                                </>
                            )}
                    </div>

                    <div className="flex items-center gap-5">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleLike(e);
                            }}
                            title={isLiked ? "Unlike Project" : "Like Project"}
                            className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                        >
                            <FiHeart size={18} className={isLiked ? 'fill-current' : ''} />
                            <span className="text-sm font-medium">{likes.length}</span>
                        </button>

                        <Link
                            to={`/explore/${project._id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1.5 text-gray-400 hover:text-primary transition-colors"
                            title="View Comments"
                        >
                            <FiMessageSquare size={18} />
                            <span className="text-sm font-medium">{project.comments?.length || 0}</span>
                        </Link>

                        <div className="flex items-center gap-1.5 text-gray-400" title="Total Views">
                            <FiEye size={18} />
                            <span className="text-sm font-medium">{project.views || 0}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectBar;
