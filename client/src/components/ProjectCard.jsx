import React, { useState } from 'react';
import { FiHeart, FiMessageSquare, FiLayers, FiExternalLink, FiCpu, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProjectCard = ({ project, showAuthor = true }) => {
    const { user } = useAuth();
    const [likes, setLikes] = useState(project.likes || []);
    const [isLiked, setIsLiked] = useState(user && project.likes?.includes(user._id));
    const [isExpanded, setIsExpanded] = useState(false);

    const handleLike = async (e) => {
        e.preventDefault(); // Prevent navigation if clicked on card link
        if (!user) {
            toast.error('Please login to like projects');
            return;
        }

        // Optimistic update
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
            setIsLiked(data.includes(user._id));
        } catch (error) {
            // Revert on error
            setLikes(previousLikes);
            setIsLiked(previousIsLiked);
            console.error('Error liking project:', error);
            toast.error('Failed to like project');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) {
            return 'Just now';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes} min ago`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours} hr ago`;
        } else {
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        }
    };

    return (
        <div className="group bg-white rounded-md border border-gray-200 overflow-hidden shadow-sm transition-all duration-300 flex flex-col h-full">
            {/* Image Section */}
            <div className="relative aspect-[4/3] bg-gray-50 overflow-hidden border-b border-gray-100">
                <img
                    src={`${import.meta.env.VITE_API_URL || 'https://show-your-build-server.vercel.app'}${project.images[0]}`}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-60" />

                {/* Floating Badges (Project Type & Stage) */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                    {project.type && (
                        <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-gray-900 shadow-sm">
                            {project.type}
                        </div>
                    )}
                    {project.stage && (
                        <div className="bg-primary/95 text-white backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm">
                            {project.stage}
                        </div>
                    )}
                </div>
            </div>

            {/* Content Section */}
            <div className="p-4 flex flex-col flex-1">
                {/* Header: Title & Links */}
                <div className="flex justify-between items-start mb-3">
                    <Link to={`/project/${project._id}`} className="block flex-1 mr-4">
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-gray-600 transition-colors line-clamp-1">
                            {project.title}
                        </h3>
                    </Link>

                    <div className="flex gap-2 shrink-0">
                        {project.githubLink && (
                            <a
                                href={project.githubLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 text-gray-400 hover:text-black hover:bg-gray-50 rounded-full transition-all"
                                title="Project Assets"
                            >
                                <FiLayers size={18} />
                            </a>
                        )}
                        {project.liveLink && (
                            <a
                                href={project.liveLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 text-gray-400 hover:text-black hover:bg-gray-50 rounded-full transition-all"
                                title="Live Demo"
                            >
                                <FiExternalLink size={18} />
                            </a>
                        )}
                    </div>
                </div>

                {project.summary ? (
                    <div className="mb-4">
                        <div className="flex items-center gap-1.5 mb-1.5">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20">
                                AI Summary
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">
                                {isExpanded ? 'Full Build Log' : 'Summary'}
                            </span>
                        </div>
                        <p className={`text-gray-600 text-sm leading-relaxed ${isExpanded ? 'whitespace-pre-wrap' : 'line-clamp-2'}`}>
                            {isExpanded ? project.description : project.summary}
                        </p>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsExpanded(!isExpanded);
                            }}
                            className="mt-1 text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 transition-colors"
                        >
                            {isExpanded ? (
                                <>Show summary <FiChevronUp size={12} /></>
                            ) : (
                                <>Read full log <FiChevronDown size={12} /></>
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="mb-4">
                        <p className={`text-gray-500 text-sm leading-relaxed ${isExpanded ? 'whitespace-pre-wrap' : 'line-clamp-2'}`}>
                            {project.description}
                        </p>
                        {project.description && project.description.length > 120 && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setIsExpanded(!isExpanded);
                                }}
                                className="mt-1 text-xs font-semibold text-gray-500 hover:text-black inline-flex items-center gap-1 transition-colors"
                            >
                                {isExpanded ? (
                                    <>Show less <FiChevronUp size={12} /></>
                                ) : (
                                    <>Read more <FiChevronDown size={12} /></>
                                )}
                            </button>
                        )}
                    </div>
                )}

                {/* Tags & Skills */}
                <div className="mt-auto mb-5 space-y-2.5">
                    {/* Tech Stack / Skills */}
                    {project.skills && project.skills.length > 0 && (
                        <div className="flex items-start gap-2">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pt-1 shrink-0">Skills & Tools</span>
                            <div className="flex flex-wrap gap-1.5">
                                {project.skills.slice(0, 4).map((skill, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-primary text-white text-xs font-medium rounded-md">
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
                                    <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-md">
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
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    {/* Author Info */}
                    <div className="flex items-center gap-3">
                        {showAuthor && project.user ? (
                            <div className="flex items-center gap-2.5">
                                <img
                                    src={project.user.avatar}
                                    alt={project.user.username}
                                    className="w-8 h-8 rounded-full object-cover border border-gray-100"
                                />
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium text-gray-700 leading-none">
                                        {project.user.username}
                                    </span>
                                    <span className="text-xs text-gray-400 mt-1">
                                        {formatDate(project.createdAt)}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <span className="text-xs text-gray-400">{formatDate(project.createdAt)}</span>
                        )}
                    </div>

                    {/* Actions: Like & Comment */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleLike}
                            title={isLiked ? "Unlike Project" : "Like Project"}
                            className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                        >
                            <FiHeart size={18} className={isLiked ? 'fill-current' : ''} />
                            <span className="text-sm font-medium">{likes.length}</span>
                        </button>

                        <Link
                            to={`/project/${project._id}`}
                            title="View Comments"
                            className="flex items-center gap-1.5 text-gray-400 hover:text-black transition-colors"
                        >
                            <FiMessageSquare size={18} />
                            <span className="text-sm font-medium">0</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectCard;
