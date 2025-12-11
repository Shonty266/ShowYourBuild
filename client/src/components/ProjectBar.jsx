import React, { useState, useEffect } from 'react';
import { FiHeart, FiMessageSquare, FiGithub, FiExternalLink, FiClock, FiArrowRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import EditProjectModal from './EditProjectModal';

const ProjectBar = ({ project, showAuthor = true, allowEdit = false }) => {
    const { user } = useAuth();
    const [likes, setLikes] = useState(project.likes || []);
    const [isLiked, setIsLiked] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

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
        <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 flex flex-col sm:flex-row h-auto relative">
            <Link to={`/explore/${project._id}`} className="absolute inset-0 z-0" aria-label={`View details for ${project.title}`}></Link>

            {/* Image Section */}
            <div className="relative w-full sm:w-80 h-56 sm:h-64 shrink-0 bg-gray-200 overflow-hidden">
                <img
                    src={`http://localhost:5000${project.images[0]}`}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 group-hover:bg-transparent transition-colors pointer-events-none" />

                {/* Type Badge */}
                {project.type && (
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-gray-900 shadow-sm z-10">
                        {project.type}
                    </div>
                )}
            </div>

            {/* Content Section */}
            <div className="flex-1 p-6 flex flex-col min-w-0 relative z-10 pointer-events-none">
                {/* Header */}
                <div className="flex justify-between items-start mb-3">
                    <div className="min-w-0 flex-1 mr-4">
                        <div className="flex items-center gap-2 mb-2 text-xs text-gray-500">
                            {showAuthor && project.user && (
                                <div className="flex items-center gap-1.5">
                                    <img
                                        src={project.user.avatar?.startsWith('http') ? project.user.avatar : `http://localhost:5000${project.user.avatar}`}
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
                                title="View Code"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <FiGithub size={18} />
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

                <p className="text-gray-600 text-sm leading-relaxed mb-5 line-clamp-2">
                    {project.description}
                </p>

                {/* Tags & Skills */}
                <div className="mt-auto mb-6 space-y-3">
                    {/* Skills */}
                    {project.skills && project.skills.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {project.skills.slice(0, 3).map((skill, i) => (
                                <span key={i} className="px-2.5 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full border border-blue-100 flex items-center gap-1">
                                    <div className="w-1 h-1 rounded-full bg-blue-500"></div>
                                    {skill}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Tags */}
                    {project.tags && project.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {project.tags.slice(0, 3).map((tag, i) => (
                                <span key={i} className="px-2.5 py-1 bg-gray-50 text-gray-500 text-xs font-medium rounded-lg border border-gray-100">
                                    #{tag}
                                </span>
                            ))}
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
                                            setIsEditing(true);
                                        }}
                                        className="text-xs font-medium text-gray-500 hover:text-black transition-colors underline"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={async (e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (window.confirm('Are you sure you want to delete this project?')) {
                                                try {
                                                    await axios.delete(`/api/projects/${project._id}`);
                                                    toast.success('Project deleted');
                                                    window.location.reload();
                                                } catch (error) {
                                                    console.error(error);
                                                    toast.error('Failed to delete project');
                                                }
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
                            className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                        >
                            <FiHeart size={18} className={isLiked ? 'fill-current' : ''} />
                            <span className="text-sm font-medium">{likes.length}</span>
                        </button>

                        <div className="flex items-center gap-1.5 text-gray-400">
                            <FiMessageSquare size={18} />
                            <span className="text-sm font-medium">0</span>
                        </div>
                    </div>
                </div>
            </div>

            {isEditing && (
                <EditProjectModal
                    project={project}
                    onClose={() => setIsEditing(false)}
                    onUpdate={(updatedProject) => {
                        window.location.reload();
                    }}
                />
            )}
        </div>
    );
};

export default ProjectBar;
