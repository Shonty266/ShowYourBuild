import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiX, FiUser, FiCalendar, FiShield, FiCheckCircle, FiTrash2, FiGithub, FiLinkedin, FiTwitter, FiInstagram, FiYoutube, FiLink, FiMail, FiBriefcase, FiTarget, FiExternalLink } from 'react-icons/fi';

const UserDetailsModal = ({ isOpen, onClose, user, onDelete }) => {
    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen || !user) return null;

    const formatDate = (dateString) => {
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

    const formattedDate = formatDate(user.createdAt);

    const getSocialIcon = (platform) => {
        switch (platform.toLowerCase()) {
            case 'github': return FiGithub;
            case 'linkedin': return FiLinkedin;
            case 'twitter': return FiTwitter;
            default: return FiLink;
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fade-in"
                onClick={onClose}
            />

            {/* Modal Container */}
            <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-in">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-sm transition-all"
                >
                    <FiX className="w-5 h-5" />
                </button>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto custom-scrollbar relative">
                    {/* Hero Gradient (Moved Inside) */}
                    <div className="relative h-48 bg-primary/90 flex-shrink-0">
                        <div className="absolute inset-0 bg-black/10" />
                        {/* Joined Date Badge */}
                        <div className="absolute top-4 left-4 z-10 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs font-semibold text-white shadow-sm border border-white/20 flex items-center gap-1.5">
                            <FiCalendar className="w-3.5 h-3.5" />
                            <span>Joined {formattedDate}</span>
                        </div>
                    </div>

                    <div className="relative">
                        {/* Avatar - Overlapping */}
                        <div className="absolute -top-12 left-8">
                            <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-white overflow-hidden">
                                {user.avatar ? (
                                    <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
                                        <FiUser className="w-10 h-10" />
                                    </div>
                                )}
                            </div>
                            {user.isVerified && (
                                <div className="absolute bottom-0 right-0 bg-green-100 text-green-600 p-1.5 rounded-full border-2 border-white shadow-sm" title="Verified User">
                                    <FiCheckCircle className="w-4 h-4" />
                                </div>
                            )}
                        </div>

                        <div className="pt-16 px-4 pb-8">
                            {/* Header Info */}
                            <div className="flex flex-col mb-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h1 className="text-3xl font-bold text-gray-900">{user.username}</h1>
                                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-2 text-sm text-gray-500">
                                            <div className="flex items-center gap-2">
                                                <FiMail className="w-4 h-4 opacity-75" />
                                                <span>{user.email}</span>
                                            </div>
                                        </div>
                                    </div>
                                    {user.isAdmin && (
                                        <span className="bg-primary/5 text-primary px-3 py-1 rounded-xl text-xs font-semibold uppercase tracking-wider border border-primary/20 flex items-center gap-1">
                                            <FiShield className="w-3 h-3" /> Admin
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Bio / About */}
                            <div className="prose prose-gray max-w-none mb-4">
                                <p className="text-gray-600 leading-relaxed text-base whitespace-pre-line">
                                    {user.bio || "No bio available for this user."}
                                </p>
                            </div>

                            {/* Stats / Details Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-2 gap-4 mb-4">
                                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 flex flex-col items-center text-center">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
                                        <FiBriefcase className="w-4 h-4" />
                                    </div>
                                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Profession</span>
                                    <span className="font-semibold text-gray-900">{user.profession || "Not Set"}</span>
                                </div>
                                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 flex flex-col items-center text-center">
                                    <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-2">
                                        <FiTarget className="w-4 h-4" />
                                    </div>
                                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Goal</span>
                                    <span className="font-semibold text-gray-900">{user.goal || "Not Set"}</span>
                                </div>
                            </div>

                            {/* Social Buttons */}
                            {user.socialLinks && (
                                <>
                                    <h4 className="text-sm font-bold text-gray-900 mb-3">Social Connections</h4>
                                    <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 mb-4">
                                        {['github', 'linkedin', 'twitter', 'website'].map((platform) => {
                                            const url = user.socialLinks[platform];
                                            const Icon = getSocialIcon(platform);

                                            if (!url) {
                                                return (
                                                    <div
                                                        key={platform}
                                                        className="flex items-center justify-center gap-2 bg-gray-50 border border-gray-100 text-gray-400 px-4 py-3 rounded-xl font-medium cursor-not-allowed opacity-60"
                                                        title="Not connected"
                                                    >
                                                        <Icon className="w-5 h-5" />
                                                        <span className="capitalize">{platform}</span>
                                                    </div>
                                                );
                                            }

                                            return (
                                                <a
                                                    key={platform}
                                                    href={url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center justify-center gap-2 bg-white border border-gray-200 hover:border-primary hover:text-primary text-gray-600 px-4 py-3 rounded-xl font-medium transition-all shadow-sm group"
                                                >
                                                    <Icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                    <span className="capitalize">{platform}</span>
                                                </a>
                                            );
                                        })}
                                    </div>
                                    <div className="border-t border-gray-100 my-6" />
                                </>
                            )}

                            {/* Footer */}
                            <div className="flex flex-col md:flex-row items-center justify-between mt-auto  border-t border-gray-50 gap-4">
                                <div className="flex flex-col gap-1 w-full md:w-auto text-center md:text-left">
                                    <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">User ID: {user._id}</span>
                                    {user.provider && (
                                        <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">Provider: {user.provider}</span>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 w-full md:w-auto">
                                    <Link
                                        to={`/profile/${user.username}`}
                                        target="_blank"
                                        className="flex items-center justify-center gap-2 text-gray-500 hover:text-primary hover:bg-primary/5 px-4 py-2 rounded-xl transition-colors text-sm font-medium flex-1 sm:flex-none"
                                        title="View Public Profile"
                                    >
                                        <FiExternalLink className="w-5 h-5 sm:w-4 sm:h-4" />
                                        <span>View Profile</span>
                                    </Link>

                                    {!user.isAdmin && (
                                        <button
                                            onClick={() => onDelete(user)}
                                            className="group flex items-center justify-center gap-2 text-red-500 hover:text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl transition-colors text-sm font-medium flex-1 sm:flex-none"
                                        >
                                            <FiTrash2 className="w-5 h-5 sm:w-4 sm:h-4 group-hover:scale-110 transition-transform" />
                                            <span>Delete User</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDetailsModal;
