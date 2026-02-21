import React, { useEffect, useState } from 'react';
import { FiX, FiCalendar, FiHeart, FiEye, FiExternalLink, FiUser, FiTag, FiGithub, FiTrash2, FiLayers, FiHash, FiGrid, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const ProjectDetailsModal = ({ isOpen, onClose, project, onDelete }) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [direction, setDirection] = useState(0);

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

    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            setCurrentImageIndex(0); // Reset image index when modal opens
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, project]); // Reset when project changes

    const nextImage = (e) => {
        e.stopPropagation();
        if (project.images && project.images.length > 1) {
            setDirection(1);
            setCurrentImageIndex((prev) => (prev + 1) % project.images.length);
        }
    };

    const prevImage = (e) => {
        e.stopPropagation();
        if (project.images && project.images.length > 1) {
            setDirection(-1);
            setCurrentImageIndex((prev) => (prev - 1 + project.images.length) % project.images.length);
        }
    };

    if (!isOpen || !project) return null;

    const user = project.user || project.author || {};
    const formatProjectDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) return 'Just now';

        const diffInMinutes = Math.floor(diffInSeconds / 60);
        if (diffInMinutes < 60) return `${diffInMinutes} min ago`;

        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;

        return date.toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    };

    const formattedDate = formatProjectDate(project.createdAt);

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fade-in"
                onClick={onClose}
            />

            {/* Modal Container */}
            <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-in overflow-y-auto custom-scrollbar">

                {/* Close Button (Absolute) */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm transition-all"
                >
                    <FiX className="w-5 h-5" />
                </button>

                {/* Meta Badges */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                    {/* Type Badge */}
                    <div className="bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-800 shadow-sm border border-white/50 flex items-center gap-1.5">
                        {project.type || 'Other'}
                    </div>
                    {/* Date Badge */}
                    <div className="bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-800 shadow-sm border border-white/50 flex items-center gap-1.5">
                        <FiCalendar className="w-3.5 h-3.5" />
                        Created {formattedDate}
                    </div>
                </div>

                {/* Hero Image Section */}
                <div className="relative h-64 bg-gray-100 flex-shrink-0 group overflow-hidden">
                    {project.images && project.images.length > 0 ? (
                        <>
                            <AnimatePresence initial={false} custom={direction}>
                                <motion.img
                                    key={currentImageIndex}
                                    src={project.images[currentImageIndex]}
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
                            </AnimatePresence>

                            {/* Navigation Arrows */}
                            {project.images.length > 1 && (
                                <>
                                    <button
                                        onClick={prevImage}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                    >
                                        <FiChevronLeft className="w-6 h-6" />
                                    </button>
                                    <button
                                        onClick={nextImage}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                    >
                                        <FiChevronRight className="w-6 h-6" />
                                    </button>

                                    {/* Image Counter */}
                                    <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-xl text-xs font-medium text-white">
                                        {currentImageIndex + 1} / {project.images.length}
                                    </div>
                                </>
                            )}
                        </>
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-300">
                            <FiLayers className="w-16 h-16 opacity-50" />
                        </div>
                    )}
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 pointer-events-none" />
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 ">
                    <div className="p-4">
                        {/* Header: Title & Stats */}
                        <div className="mb-4">
                            <div className="flex items-start justify-between gap-4 mb-3">
                                <h2 className="text-3xl font-bold text-gray-900 leading-tight">
                                    {project.title}
                                </h2>
                                <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100 flex-shrink-0">
                                    <div className="flex items-center gap-1.5 text-gray-500 font-medium text-sm">
                                        <FiHeart className="" />
                                        <span>{project.likes?.length || 0}</span>
                                    </div>
                                    <div className="w-px h-4 bg-gray-200" />
                                    <div className="flex items-center gap-1.5 text-gray-500 font-medium text-sm">
                                        <FiEye />
                                        <span>{project.views || 0}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Meta & Tags */}
                            <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-gray-500">
                                {/* Author */}
                                <div className="flex items-center gap-2">
                                    <img
                                        src={user.avatar || `https://ui-avatars.com/api/?name=${user.username || '?'}`}
                                        alt="Author"
                                        className="w-6 h-6 rounded-full border border-gray-200 object-cover"
                                    />
                                    <div className="flex flex-col">
                                        <span className="font-medium text-gray-800">{user.username || 'Unknown'}</span>
                                        <span className="text-xs text-gray-500">{user.email || 'Unknown'}</span>
                                    </div>
                                </div>

                                {/* Tags - minimal inline */}
                                {/* Tags */}
                                {project.tags && project.tags.length > 0 && (
                                    <div className="flex items-center gap-2">
                                        <FiHash className="w-4 h-4 text-gray-400" />
                                        <div className="flex gap-2 flex-wrap">
                                            {project.tags.map(tag => (
                                                <span key={tag} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-xl text-xs font-medium  tracking-wide">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Skills */}
                                {project.skills && project.skills.length > 0 && (
                                    <div className="flex items-center gap-2">
                                        <FiLayers className="w-4 h-4 text-gray-400" />
                                        <div className="flex gap-2 flex-wrap">
                                            {project.skills.map(skill => (
                                                <span key={skill} className="bg-primary text-white px-2 py-0.5 rounded-xl text-xs font-semibold">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        <div className="prose prose-gray max-w-none mb-4">
                            <p className="text-gray-600 leading-relaxed text-base whitespace-pre-line">
                                {project.description || "No description provided for this project."}
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            {project.liveLink && (
                                <a
                                    href={project.liveLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-3.5 rounded-xl font-semibold transition-all shadow-sm hover:shadow-primary/30 hover:-translate-y-0.5"
                                >
                                    <FiExternalLink /> Live Demo
                                </a>
                            )}
                            {(project.githubLink || project.sourceLink) && (
                                <a
                                    href={project.githubLink || project.sourceLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-4 py-3.5 rounded-xl font-semibold transition-all shadow-sm hover:shadow-gray-200 hover:-translate-y-0.5"
                                >
                                    <FiGithub /> Source Code
                                </a>
                            )}
                        </div>

                        {/* Divider */}
                        <div className="border-t border-gray-100 my-6" />

                        {/* Footer: System Info & Delete */}
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="flex flex-col gap-1 w-full md:w-auto text-center md:text-left">
                                <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">Project ID: {project._id}</span>
                                {user._id && (
                                    <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">User ID: {user._id}</span>
                                )}
                            </div>

                            <div className="flex items-center gap-2 w-full md:w-auto">
                                <Link
                                    to={`/explore/${project._id}`}
                                    target="_blank"
                                    className="flex items-center justify-center gap-2 text-gray-500 hover:text-primary hover:bg-primary/5 px-4 py-2 rounded-xl transition-colors text-sm font-medium w-full sm:w-auto"
                                    title="View Project Details Page"
                                >
                                    <FiExternalLink className="w-4 h-4" />
                                    <span>View Page</span>
                                </Link>

                                <button
                                    onClick={() => onDelete(project)}
                                    className="group flex items-center justify-center gap-2 text-red-500 hover:text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl transition-colors text-sm font-medium w-full sm:w-auto"
                                >
                                    <FiTrash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                    Delete Project
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectDetailsModal;
