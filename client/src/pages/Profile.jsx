import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { getSubdomainUrl } from '../utils/subdomain';
import { FiEdit2, FiTwitter, FiLinkedin, FiGithub, FiGlobe, FiX, FiLayers, FiPlus, FiBriefcase, FiCalendar, FiUploadCloud, FiShare2, FiUser, FiUsers, FiUserPlus, FiYoutube, FiInstagram, FiCheckCircle } from 'react-icons/fi';
import { SiBehance, SiDribbble } from 'react-icons/si';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import ProjectBar from '../components/ProjectBar';
import PageHeader from '../components/PageHeader';
import { useDropzone } from 'react-dropzone';
import CustomSelect from '../components/CustomSelect';
import ConfirmationModal from '../components/ConfirmationModal';
import EditProjectModal from '../components/EditProjectModal';
import ShareModal from '../components/ShareModal';
import { motion } from 'framer-motion';

const ProfileSkeleton = () => (
    <div className="min-h-screen bg-gray-50 pb-26 md:pb-12 animate-pulse">
        {/* Banner Skeleton */}
        <div className="h-48 md:h-64 bg-gray-200 relative mb-4"></div>

        <div className="w-full px-4 md:px-4 -mt-24 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left Column: Profile Card Skeleton */}
                <div className="lg:col-span-4">
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col items-center">
                        <div className="w-32 h-32 rounded-full bg-gray-200 border-4 border-white shadow-md mb-4"></div>
                        <div className="h-8 bg-gray-200 rounded-xl w-2/3 mb-2"></div>
                        <div className="h-4 bg-gray-100 rounded w-1/2 mb-4"></div>
                        <div className="w-full space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-10 bg-gray-50 rounded-xl w-full border border-gray-100"></div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Projects Skeleton */}
                <div className="lg:col-span-8 space-y-4">
                    <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100">
                        <div className="h-6 bg-gray-200 rounded w-32"></div>
                        <div className="h-10 bg-gray-200 rounded-xl w-32"></div>
                    </div>
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-white rounded-xl border border-gray-100 w-full shadow-sm"></div>
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const Profile = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [projects, setProjects] = useState([]);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [avatarFile, setAvatarFile] = useState(null);
    const [touched, setTouched] = useState({});
    const [errors, setErrors] = useState({});
    const [wasValidated, setWasValidated] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState(null);
    const [isEditingProject, setIsEditingProject] = useState(false);
    const [projectToEdit, setProjectToEdit] = useState(null);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [fullUser, setFullUser] = useState(null);
    const [isFollowModalOpen, setIsFollowModalOpen] = useState(false);
    const [followModalType, setFollowModalType] = useState('followers');
    const [isCheckingUsername, setIsCheckingUsername] = useState(false);
    const [isCheckingSubdomain, setIsCheckingSubdomain] = useState(false);

    const getImageUrl = (path) => {
        if (!path) return `https://ui-avatars.com/api/?name=${user?.username || 'User'}&background=random`;
        // Cloudinary URLs are already absolute, just return them
        return path;
    };

    const PROFESSION_OPTIONS = [
        'Full Stack Developer', 'Frontend Developer', 'Backend Developer', 'Mobile Developer',
        'UI/UX Designer', 'Product Manager', 'DevOps Engineer', 'Digital Marketer',
        'Content Creator', 'Photographer', 'Videographer', 'Architect',
        'Interior Designer', 'Fashion Designer', 'Music Producer', 'Chef',
        'Engineer', 'Student', 'Other'
    ];

    const onDrop = React.useCallback(acceptedFiles => {
        const file = acceptedFiles[0];
        if (file) {
            setAvatarFile(file);
            setFormData(prev => ({
                ...prev,
                avatar: URL.createObjectURL(file)
            }));
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        maxSize: 5242880, // 5MB
        multiple: false
    });
    const [formData, setFormData] = useState({
        username: user?.username || '',
        subdomain: user?.subdomain || '',
        bio: user?.bio || '',
        avatar: user?.avatar || '',
        profession: user?.profession || '',
        socialLinks: {
            github: user?.socialLinks?.github || '',
            linkedin: user?.socialLinks?.linkedin || '',
            twitter: user?.socialLinks?.twitter || '',
            website: user?.socialLinks?.website || '',
            instagram: user?.socialLinks?.instagram || '',
            behance: user?.socialLinks?.behance || '',
            dribbble: user?.socialLinks?.dribbble || '',
            youtube: user?.socialLinks?.youtube || ''
        }
    });

    const navigate = useNavigate();

    // Admin check is now handled via conditional rendering
    const [adminUsers, setAdminUsers] = useState([]);

    useEffect(() => {
        const fetchFullUser = async () => {
            try {
                const { data } = await axios.get(`/auth/user/${user._id}`);
                setFullUser(data);
            } catch (error) {
                console.error('Error fetching full user:', error);
            }
        };

        if (user) {
            if (user.isAdmin) {
                fetchAdminUsers();
            } else {
                fetchUserProjects();
            }
            if (user._id) fetchFullUser();
            // Reset form data logic...
            setFormData({
                username: user.username || '',
                subdomain: user.subdomain || '',
                bio: user.bio || '',
                avatar: user.avatar || '',
                profession: user.profession || '',
                socialLinks: {
                    twitter: user.socialLinks?.twitter || '',
                    linkedin: user.socialLinks?.linkedin || '',
                    github: user.socialLinks?.github || '',
                    website: user.socialLinks?.website || '',
                    instagram: user.socialLinks?.instagram || '',
                    behance: user.socialLinks?.behance || '',
                    dribbble: user.socialLinks?.dribbble || '',
                    youtube: user.socialLinks?.youtube || ''
                }
            });
        }
    }, [user, isEditing]);

    useEffect(() => {
        const checkUsername = async () => {
            if (!formData.username || (user && formData.username.toLowerCase() === user.username.toLowerCase())) {
                setErrors(prev => ({ ...prev, username: '' }));
                return;
            }

            if (formData.username.length < 3) {
                setErrors(prev => ({ ...prev, username: 'Username must be at least 3 characters' }));
                return;
            }

            if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
                setErrors(prev => ({ ...prev, username: 'Username can only contain letters, numbers, and underscores' }));
                return;
            }

            setIsCheckingUsername(true);
            try {
                const { data } = await axios.get(`/auth/check-username/${formData.username}`);
                if (!data.available) {
                    setErrors(prev => ({ ...prev, username: 'Username is already taken' }));
                } else {
                    setErrors(prev => ({ ...prev, username: '' }));
                }
            } catch (error) {
                console.error('Error checking username:', error);
            } finally {
                setIsCheckingUsername(false);
            }
        };

        const timeoutId = setTimeout(() => {
            if (isEditing && formData.username) {
                checkUsername();
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [formData.username, isEditing, user]);

    useEffect(() => {
        const checkSubdomain = async () => {
            if (!formData.subdomain || (user && formData.subdomain.toLowerCase() === user.subdomain?.toLowerCase())) {
                setErrors(prev => ({ ...prev, subdomain: '' }));
                return;
            }

            const cleanSub = formData.subdomain
                .toLowerCase()
                .replace(/[^a-z0-9-]/g, '')
                .replace(/-+/g, '-')
                .replace(/^-+|-+$/g, '');

            if (formData.subdomain.length < 3) {
                setErrors(prev => ({ ...prev, subdomain: 'Subdomain must be at least 3 characters' }));
                return;
            }

            if (cleanSub !== formData.subdomain.toLowerCase()) {
                setErrors(prev => ({ ...prev, subdomain: 'Subdomain can only contain lowercase letters, numbers, and hyphens' }));
                return;
            }

            setIsCheckingSubdomain(true);
            try {
                const { data } = await axios.get(`/auth/check-subdomain/${formData.subdomain}`);
                if (!data.available) {
                    setErrors(prev => ({ ...prev, subdomain: data.message || 'Subdomain is already taken' }));
                } else {
                    setErrors(prev => ({ ...prev, subdomain: '' }));
                }
            } catch (error) {
                console.error('Error checking subdomain:', error);
            } finally {
                setIsCheckingSubdomain(false);
            }
        };

        const timeoutId = setTimeout(() => {
            if (isEditing && formData.subdomain) {
                checkSubdomain();
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [formData.subdomain, isEditing, user]);

    const fetchAdminUsers = async () => {
        try {
            const { data } = await axios.get('/auth/users');
            setAdminUsers(data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch users');
        }
    };

    const fetchUserProjects = async () => {
        try {
            const { data } = await axios.get(`/api/projects/user/${user._id}`);
            setProjects(data);
        } catch (error) {
            console.error('Error fetching projects:', error);
            toast.error('Failed to load projects');
        } finally {
            setProjectsLoading(false);
        }
    };

    const network = useMemo(() => {
        const teammatesMap = new Map();
        projects.forEach(project => {
            const projectOwnerId = project.user?._id || project.user;
            const currentUserId = user?._id;
            const isOwnedByCurrentUser = projectOwnerId && currentUserId && projectOwnerId.toString() === currentUserId.toString();

            if (isOwnedByCurrentUser) {
                // Current user owns this project — add accepted teammates
                project.teammates?.forEach(t => {
                    if (t.user && t.user._id && t.status === 'accepted') {
                        const userId = t.user._id;
                        const existing = teammatesMap.get(userId);
                        if (!existing) {
                            teammatesMap.set(userId, {
                                ...t.user,
                                projectCount: 1,
                                roles: [t.role]
                            });
                        } else {
                            existing.projectCount += 1;
                            if (!existing.roles.includes(t.role)) {
                                existing.roles.push(t.role);
                            }
                        }
                    }
                });
            } else {
                // Current user is a collaborator on this project — add the project owner (sender)
                const owner = project.user;
                if (owner && owner._id) {
                    const ownerId = owner._id;
                    // Find our own teammate entry to get the role
                    const myEntry = project.teammates?.find(
                        t => t.user && t.user._id && t.user._id.toString() === currentUserId?.toString() && t.status === 'accepted'
                    );
                    const role = myEntry?.role || 'Collaborator';
                    const existing = teammatesMap.get(ownerId);
                    if (!existing) {
                        teammatesMap.set(ownerId, {
                            ...owner,
                            projectCount: 1,
                            roles: [role]
                        });
                    } else {
                        existing.projectCount += 1;
                        if (!existing.roles.includes(role)) {
                            existing.roles.push(role);
                        }
                    }
                }
            }
        });
        return Array.from(teammatesMap.values());
    }, [projects, user]);

    const isOwnProfile = user && user._id; // Simplified for robustness

    if (loading || projectsLoading) return <ProfileSkeleton />;

    const handleCloseModal = () => {
        setIsClosing(true);
        setTimeout(() => {
            setIsEditing(false);
            setIsClosing(false);
        }, 200); // Match animation duration
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('social-')) {
            const socialKey = name.replace('social-', '');
            setFormData(prev => ({
                ...prev,
                socialLinks: {
                    ...prev.socialLinks,
                    [socialKey]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateField = (name, value) => {
        let error = '';

        switch (name) {
            case 'username':
                if (!value.trim()) error = 'Username is required';
                break;
            case 'subdomain':
                if (!value.trim()) {
                    error = 'Subdomain is required';
                } else if (value.trim().length < 3) {
                    error = 'Subdomain must be at least 3 characters';
                } else if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(value)) {
                    error = 'Subdomain can only contain lowercase letters, numbers, and hyphens (cannot start or end with a hyphen)';
                }
                break;
            case 'profession':
                if (!value) error = 'Profession is required';
                break;
            default:
                break;
        }

        return error;
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));

        const error = validateField(name, value);
        if (error) {
            setErrors(prev => ({ ...prev, [name]: error }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setWasValidated(true);

        // Validation
        const newErrors = {};
        const newTouched = {};

        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
            newTouched.username = true;
        }

        if (!formData.subdomain.trim()) {
            newErrors.subdomain = 'Subdomain is required';
            newTouched.subdomain = true;
        }

        if (!formData.profession) {
            newErrors.profession = 'Profession is required';
            newTouched.profession = true;
        }

        if (formData.username && errors.username) {
            newErrors.username = errors.username;
        }

        if (formData.subdomain && errors.subdomain) {
            newErrors.subdomain = errors.subdomain;
        }

        if (isCheckingUsername) {
            toast.error('Checking username availability...');
            return;
        }

        if (isCheckingSubdomain) {
            toast.error('Checking subdomain availability...');
            return;
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(prev => ({ ...prev, ...newErrors }));
            setTouched(prev => ({ ...prev, ...newTouched }));
            setLoading(false);
            return;
        }

        setLoading(true);

        try {
            const data = new FormData();
            data.append('username', formData.username);
            data.append('subdomain', formData.subdomain);
            data.append('bio', formData.bio);
            data.append('profession', formData.profession);
            data.append('socialLinks', JSON.stringify({
                github: formData.socialLinks.github || '',
                linkedin: formData.socialLinks.linkedin || '',
                twitter: formData.socialLinks.twitter || '',
                website: formData.socialLinks.website || '',
                instagram: formData.socialLinks.instagram || '',
                behance: formData.socialLinks.behance || '',
                dribbble: formData.socialLinks.dribbble || '',
                youtube: formData.socialLinks.youtube || ''
            }));

            // Only append avatar if a new file was selected
            if (avatarFile) {
                data.append('avatar', avatarFile);
            }
            // If no new file, don't send avatar at all - backend will keep existing one

            await axios.put('/auth/profile', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success('Profile updated successfully');
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } catch (error) {
            console.error('Error updating profile:', error);
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
            setIsEditing(false);
        }
    };

    const handleDeleteProject = async () => {
        if (!projectToDelete) return;

        try {
            await axios.delete(`/api/projects/${projectToDelete}`);
            toast.success('Project deleted successfully');
            // Refresh projects list
            setProjects(prev => prev.filter(p => p._id !== projectToDelete));
            setIsDeleteModalOpen(false);
            setProjectToDelete(null);
        } catch (error) {
            console.error('Error deleting project:', error);
            toast.error(error.response?.data?.message || 'Failed to delete project');
        }
    };

    const openDeleteModal = (projectId) => {
        setProjectToDelete(projectId);
        setIsDeleteModalOpen(true);
    };

    const openEditModal = (project) => {
        setProjectToEdit(project);
        setIsEditingProject(true);
    };

    const handleProjectUpdate = (updatedProject) => {
        // Update the project in the list
        setProjects(prev => prev.map(p => p._id === updatedProject._id ? updatedProject : p));
        setIsEditingProject(false);
        setProjectToEdit(null);
    };

    const handleShare = () => {
        setIsShareModalOpen(true);
    };

    const handleUnfollow = async (targetUserId) => {
        try {
            await axios.post(`/auth/user/${targetUserId}/follow`);
            setFullUser(prev => ({
                ...prev,
                following: prev.following.filter(f => f._id !== targetUserId)
            }));
            toast.success("Unfollowed successfully");
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to unfollow');
        }
    };




    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen bg-gray-50 pb-30 md:pb-18"
        >
            {/* Banner Section */}
            <div className="h-48 md:h-64 bg-primary/90 relative mb-4">
                <div className="w-full flex-col px-4 md:px-4 pt-6">
                    <PageHeader
                        title="My Profile"
                        subtitle="Manage your personal information and portfolio."
                        titleClassName="text-white"
                        subtitleClassName="text-gray-100"
                    />
                </div>
            </div>

            <div className="w-full px-4 md:px-4 -mt-24 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Left Column: Profile Card */}
                    <div className="lg:col-span-4">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
                            <div className="p-4 text-center border-b border-gray-100">
                                <div className="relative inline-block mb-4 group">
                                    <img
                                        src={getImageUrl(user.avatar)}
                                        alt={user.username}
                                        className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md mx-auto bg-white"
                                    />

                                </div>

                                <h1 className="text-2xl font-bold text-gray-900">{user.username}</h1>
                                <h4 className="text-gray-400 text-sm mb-4 font-medium">{user.email}</h4>

                                <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-4">
                                    {user.profession && (
                                        <span className="flex items-center gap-1">
                                            <FiBriefcase className="w-3.5 h-3.5" /> {user.profession}
                                        </span>
                                    )}
                                    {user.profession && <span>•</span>}
                                    <span className="flex items-center gap-1">
                                        <FiCalendar className="w-3.5 h-3.5" /> Joined {new Date(user.createdAt || Date.now()).toLocaleDateString([], { month: 'short', year: 'numeric' })}
                                    </span>
                                </div>

                                {user.bio ? (
                                    <p className="text-gray-600 text-sm leading-relaxed mb-4 px-2">
                                        {user.bio}
                                    </p>
                                ) : (
                                    <p className="text-gray-400 text-sm italic mb-4">No bio added yet.</p>
                                )}

                                {/* Social Links — only show platforms with a URL */}
                                {(() => {
                                    const allLinks = [
                                        { key: 'github', icon: <FiGithub className="w-5 h-5" /> },
                                        { key: 'linkedin', icon: <FiLinkedin className="w-5 h-5" /> },
                                        { key: 'twitter', icon: <FiTwitter className="w-5 h-5" /> },
                                        { key: 'instagram', icon: <FiInstagram className="w-5 h-5" /> },
                                        { key: 'behance', icon: <SiBehance className="w-5 h-5" /> },
                                        { key: 'dribbble', icon: <SiDribbble className="w-5 h-5" /> },
                                        { key: 'youtube', icon: <FiYoutube className="w-5 h-5" /> },
                                        { key: 'website', icon: <FiGlobe className="w-5 h-5" /> },
                                    ];
                                    const filledLinks = allLinks.filter(l => user.socialLinks?.[l.key]);
                                    if (filledLinks.length === 0) return null;
                                    return (
                                        <div className="flex justify-center flex-wrap gap-3 mb-4">
                                            {filledLinks.map(({ key, icon }) => (
                                                <a
                                                    key={key}
                                                    href={user.socialLinks[key]}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2.5 rounded-md transition-all border text-gray-600 bg-gray-50 hover:bg-primary hover:text-white border-gray-200 hover:border-transparent"
                                                >
                                                    {icon}
                                                </a>
                                            ))}
                                        </div>
                                    );
                                })()}

                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center gap-3">
                                        <Link
                                            to={`/profile/${user.username}`}
                                            className="flex-1 py-2.5 border border-gray-200 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors flex items-center justify-center gap-2"
                                        >
                                            <FiUser size={16} /> View Public Profile
                                        </Link>
                                        <button
                                            onClick={handleShare}
                                            className="px-4 py-2.5 border border-gray-200 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors flex items-center justify-center gap-2"
                                            title="Share Profile"
                                        >
                                            <FiShare2 size={18} />
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="w-full py-2.5 border border-gray-200 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors flex items-center justify-center gap-2"
                                    >
                                        <FiEdit2 size={16} /> Edit Profile
                                    </button>

                                </div>
                            </div>

                            {/* Profile Stats */}
                            <div className="grid grid-cols-4 divide-x divide-gray-100 bg-gray-50/50">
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
                                    <span className="block text-2xl font-bold text-gray-900">{fullUser?.followers?.length || 0}</span>
                                    <span className="text-xs text-uppercase font-bold tracking-wider text-gray-500">FOLLOWERS</span>
                                </div>
                                <div
                                    className="p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer"
                                    onClick={() => { setFollowModalType('following'); setIsFollowModalOpen(true); }}
                                >
                                    <span className="block text-2xl font-bold text-gray-900">{fullUser?.following?.length || 0}</span>
                                    <span className="text-xs text-uppercase font-bold tracking-wider text-gray-500">FOLLOWING</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Projects */}
                    <div className="lg:col-span-8 space-y-6 pt-0 lg:pt-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold lg:text-white text-gray-900">My Projects</h2>
                                <p className="text-gray-600 lg:text-gray-100 text-sm">Manage and showcase your work.</p>
                            </div>
                            <Link
                                to="/create-project"
                                className="inline-flex items-center gap-2 bg-white text-black px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition-colors border border-gray-200 shadow-sm"
                            >
                                <FiPlus size={18} /> <span className="hidden sm:inline">New Project</span>
                                <span className="sm:hidden">New</span>
                            </Link>
                        </div>

                        {projectsLoading ? (
                            <div className="bg-white rounded-md p-12 text-center border border-gray-100 shadow-sm">
                                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-gray-500">Loading your projects...</p>
                            </div>
                        ) : projects.length > 0 ? (
                            <div className="flex flex-col gap-4">
                                {projects.map((project) => (
                                    <ProjectBar
                                        key={project._id}
                                        project={project}
                                        showAuthor={false}
                                        allowEdit={project.user?._id === (user._id || user)}
                                        onDelete={openDeleteModal}
                                        onEdit={openEditModal}
                                        collaborated={project.user?._id !== (user._id || user)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-md border border-gray-200 p-16 text-center shadow-sm">
                                <div className="w-16 h-16 bg-gray-50 text-gray-400 rounded-md flex items-center justify-center mx-auto mb-4 border border-gray-100">
                                    <FiLayers size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No projects yet</h3>
                                <p className="text-gray-500 max-w-sm mx-auto mb-4">
                                    You haven't posted any projects. Create your first one to start your portfolio!
                                </p>
                                <Link to="/create-project" className="inline-block bg-primary text-white px-4 py-2.5 rounded-md font-medium hover:bg-primary/90 transition-colors">
                                    Create Project
                                </Link>
                            </div>
                        )}

                        {/* Teammate Network Section */}
                        <div className="pt-4 border-t border-gray-200">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                                        Teammate Network
                                    </h2>
                                    <p className="text-gray-500 text-sm">People you've built and collaborated with.</p>
                                </div>
                                <div className="text-xs font-black text-primary bg-primary/5 px-3 py-1.5 rounded-full uppercase tracking-widest border border-primary/10">
                                    {network.length} Connections
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {network.map((teammate) => (
                                    <div key={teammate._id} className="p-4 rounded-md bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={teammate.avatar || `https://ui-avatars.com/api/?name=${teammate.username}&background=random`}
                                                alt={teammate.username}
                                                className="w-12 h-12 rounded-full border-2 border-primary/5 shadow-sm"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm font-black text-gray-900 truncate">{teammate.username}</h4>
                                                <p className="text-[10px] font-bold text-primary uppercase tracking-wider truncate">
                                                    {teammate.roles[0]}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <div className="flex -space-x-1.5 overflow-hidden">
                                                    {[...Array(Math.min(teammate.projectCount, 3))].map((_, i) => (
                                                        <div key={i} className="w-5 h-5 rounded-full bg-gray-100 border border-white flex items-center justify-center">
                                                            <FiBriefcase className="text-[8px] text-gray-400" />
                                                        </div>
                                                    ))}
                                                </div>
                                                <span className="text-[10px] font-medium text-gray-400 italic">
                                                    {teammate.projectCount} Shared Builds
                                                </span>
                                            </div>
                                            <Link
                                                to={`/profile/${teammate.username}`}
                                                className="text-[10px] font-bold text-primary hover:text-white hover:bg-primary border border-primary/20 bg-primary/5 px-2.5 py-1 rounded-md transition-all flex items-center gap-1"
                                            >
                                                <FiUser size={10} /> View Profile
                                            </Link>
                                        </div>
                                    </div>
                                ))}

                                {network.length === 0 && (
                                    <div className="p-4 rounded-md bg-white border border-gray-100 shadow-sm border-dashed flex flex-col items-center justify-center text-center opacity-60 col-span-full">
                                        <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mb-3">
                                            <FiUserPlus className="text-gray-400 text-xl" />
                                        </div>
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">Start Tagging</p>
                                        <p className="text-[10px] text-gray-400 mt-1">Tag teammates in project edits to grow your network.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Profile Modal */}
            {isEditing && (
                <div className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 ${isClosing ? 'animate-out fade-out' : 'animate-in fade-in'}`}>
                    <div className={`bg-white rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl custom-scrollbar ${isClosing ? 'animate-out zoom-out-95' : 'animate-in zoom-in-95'}`}>
                        <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-4 flex justify-between items-center z-10">
                            <h2 className="text-xl font-bold">Edit Profile</h2>
                            <button
                                onClick={handleCloseModal}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className={`p-4 space-y-4 ${wasValidated ? 'was-validated' : ''}`} noValidate>

                            {/* Profile Image Dropzone */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Profile Image</label>
                                <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                                    <img
                                        src={getImageUrl(formData.avatar)}
                                        alt="Preview"
                                        className="w-24 h-24 rounded-full object-cover border-2 border-gray-100 shadow-sm flex-shrink-0 bg-gray-50"
                                    />
                                    <div
                                        {...getRootProps()}
                                        className={`hidden sm:block w-full sm:flex-1 border-2 rounded-md p-4 text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50'
                                            }`}
                                    >
                                        <input {...getInputProps()} />
                                        <div className="flex flex-col items-center gap-2">
                                            <FiUploadCloud className={`text-2xl ${isDragActive ? 'text-primary' : 'text-gray-400'}`} />
                                            <div>
                                                <p className="text-sm font-medium text-gray-700">Click to upload or drag</p>
                                                <p className="text-xs text-gray-500 mt-0.5">SVG, PNG, JPG (max. 5MB)</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Username <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            required
                                            className={`w-full px-4 py-2.5 rounded-md border ${touched.username && errors.username ? 'border-red-500' : touched.username && !errors.username && formData.username.toLowerCase() !== user?.username.toLowerCase() ? 'border-green-500' : 'border-gray-300'} bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all`}
                                            placeholder="Enter your username"
                                        />
                                        {isCheckingUsername && (
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                            </div>
                                        )}
                                        {touched.username && !errors.username && formData.username && user && formData.username.toLowerCase() !== user.username.toLowerCase() && !isCheckingUsername && (
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                                                <FiCheckCircle size={16} />
                                            </div>
                                        )}
                                    </div>
                                    {touched.username && errors.username ? (
                                        <p className="text-red-500 text-xs mt-1">{errors.username}</p>
                                    ) : touched.username && !errors.username && formData.username && user && formData.username.toLowerCase() !== user.username.toLowerCase() && !isCheckingUsername ? (
                                        <p className="text-green-600 text-[10px] font-bold uppercase mt-1">Username is available</p>
                                    ) : null}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email <span className="text-gray-400 text-xs">(cannot be changed)</span>
                                    </label>
                                    <input
                                        type="email"
                                        value={user?.email || ''}
                                        disabled
                                        className="w-full px-4 py-2.5 rounded-md border border-gray-300 bg-gray-50 text-gray-500 cursor-not-allowed outline-none transition-all"
                                    />
                                </div>
                             </div>

                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Custom Subdomain <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="subdomain"
                                        value={formData.subdomain}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        required
                                        className={`w-full px-4 py-2.5 rounded-md border ${touched.subdomain && errors.subdomain ? 'border-red-500' : touched.subdomain && !errors.subdomain && formData.subdomain.toLowerCase() !== user?.subdomain?.toLowerCase() ? 'border-green-500' : 'border-gray-300'} bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all`}
                                        placeholder="Enter custom subdomain"
                                    />
                                    {isCheckingSubdomain && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                        </div>
                                    )}
                                    {touched.subdomain && !errors.subdomain && formData.subdomain && user && formData.subdomain.toLowerCase() !== user.subdomain?.toLowerCase() && !isCheckingSubdomain && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                                            <FiCheckCircle size={16} />
                                        </div>
                                    )}
                                </div>
                                {touched.subdomain && errors.subdomain ? (
                                    <p className="text-red-500 text-xs mt-1">{errors.subdomain}</p>
                                ) : (
                                    <p className="text-gray-500 text-[11px] mt-1">
                                        Your profile will be hosted at:{' '}
                                        <span className="font-semibold text-primary">
                                            {formData.subdomain ? `${formData.subdomain.toLowerCase()}.${window.location.hostname.replace('www.', '')}` : 'yoursubdomain.domain'}
                                        </span>
                                    </p>
                                )}
                             </div>

                             <div>
                                <CustomSelect
                                    label="Profession"
                                    name="profession"
                                    value={formData.profession}
                                    options={PROFESSION_OPTIONS}
                                    onChange={(e) => {
                                        handleChange(e);
                                        setTouched(prev => ({ ...prev, profession: true }));
                                    }}
                                    required
                                    error={touched.profession && errors.profession}
                                />
                                {touched.profession && errors.profession && <p className="text-red-500 text-xs mt-1">{errors.profession}</p>}
                                {touched.profession && !errors.profession}
                             </div>

                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                                <textarea
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    rows="3"
                                    maxLength="160"
                                    className="w-full px-4 py-2.5 rounded-md border border-gray-300 bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none transition-all"
                                    placeholder="Tell us about yourself..."
                                />
                                <p className="text-xs text-gray-400 mt-1 text-right">{formData.bio.length}/160</p>
                             </div>

                             <div>
                                <h3 className="text-sm font-medium text-gray-900 mb-3">Social Links</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        { key: 'github', icon: <FiGithub size={18} />, placeholder: 'GitHub URL' },
                                        { key: 'linkedin', icon: <FiLinkedin size={18} />, placeholder: 'LinkedIn URL' },
                                        { key: 'twitter', icon: <FiTwitter size={18} />, placeholder: 'Twitter / X URL' },
                                        { key: 'instagram', icon: <FiInstagram size={18} />, placeholder: 'Instagram URL' },
                                        { key: 'behance', icon: <SiBehance size={18} />, placeholder: 'Behance URL' },
                                        { key: 'dribbble', icon: <SiDribbble size={18} />, placeholder: 'Dribbble URL' },
                                        { key: 'youtube', icon: <FiYoutube size={18} />, placeholder: 'YouTube URL' },
                                        { key: 'website', icon: <FiGlobe size={18} />, placeholder: 'Personal Website' },
                                    ].map(({ key, icon, placeholder }) => (
                                        <div key={key} className="relative">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 flex justify-center text-gray-400">
                                                {icon}
                                            </div>
                                            <input
                                                type="text"
                                                name={`social-${key}`}
                                                value={formData.socialLinks[key] || ''}
                                                onChange={handleChange}
                                                placeholder={placeholder}
                                                className="w-full pl-10 pr-4 py-2.5 rounded-md border border-gray-300 bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                                            />
                                        </div>
                                    ))}
                                </div>
                             </div>

                             <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-4 py-2.5 rounded-md font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-primary text-white px-4 py-2.5 rounded-md font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                             </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setProjectToDelete(null);
                }}
                onConfirm={handleDeleteProject}
                title="Delete Project?"
                message="Are you sure you want to delete this project? This action cannot be undone."
                isLoading={loading}
            />

            {/* Edit Project Modal */}
            {isEditingProject && projectToEdit && (
                <EditProjectModal
                    project={projectToEdit}
                    onClose={() => {
                        setIsEditingProject(false);
                        setProjectToEdit(null);
                    }}
                    onUpdate={handleProjectUpdate}
                />
            )}

            {/* Share Modal */}
            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                shareUrl={user.subdomain ? getSubdomainUrl(user.subdomain) : `${window.location.origin}/profile/${user.username}`}
                title={`Check out ${user.username}'s profile on ShowYourBuild`}
            />

            {/* Follow/Following Modal */}
            {isFollowModalOpen && fullUser && (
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
                            {fullUser[followModalType]?.length === 0 ? (
                                <div className="p-8 text-center text-gray-400 text-sm italic">
                                    No {followModalType} yet.
                                </div>
                            ) : (
                                <div className="flex flex-col gap-1">
                                    {fullUser[followModalType]?.map(f => (
                                        <div key={f._id} className="flex items-center justify-between gap-3 p-2 hover:bg-gray-50 rounded-md transition-colors group">
                                            <Link
                                                to={`/profile/${f.username}`}
                                                onClick={() => setIsFollowModalOpen(false)}
                                                className="flex flex-1 items-center gap-3 overflow-hidden"
                                            >
                                                <img
                                                    src={f.avatar || `https://ui-avatars.com/api/?name=${f.username}&background=random`}
                                                    alt={f.username}
                                                    className="w-10 h-10 rounded-full flex-shrink-0 object-cover border border-gray-200"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-gray-900 text-sm truncate group-hover:text-primary transition-colors">{f.username}</h4>
                                                    {f.profession && <p className="text-xs text-gray-500 truncate">{f.profession}</p>}
                                                </div>
                                            </Link>
                                            {followModalType === 'following' && (
                                                <button
                                                    onClick={() => handleUnfollow(f._id)}
                                                    className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 text-xs font-bold rounded-md transition-colors flex-shrink-0"
                                                >
                                                    Unfollow
                                                </button>
                                            )}
                                        </div>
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

export default Profile;
