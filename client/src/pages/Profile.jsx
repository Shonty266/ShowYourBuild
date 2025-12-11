import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTwitter, FiLinkedin, FiGithub, FiGlobe, FiX, FiLayers, FiPlus, FiBriefcase, FiCalendar, FiUploadCloud } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import ProjectBar from '../components/ProjectBar';
import PageHeader from '../components/PageHeader';
import { useDropzone } from 'react-dropzone';
import CustomSelect from '../components/CustomSelect';

const Profile = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [projects, setProjects] = useState([]);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [avatarFile, setAvatarFile] = useState(null);

    const getImageUrl = (path) => {
        if (!path) return `https://ui-avatars.com/api/?name=${user?.username || 'User'}&background=random`;
        if (path.startsWith('http') || path.startsWith('blob:')) return path;
        return `http://localhost:5000${path}`;
    };

    const PROFESSION_OPTIONS = ['Full Stack Developer', 'Frontend Developer', 'Backend Developer', 'Mobile Developer', 'UI/UX Designer', 'Product Manager', 'DevOps Engineer', 'Student', 'Other'];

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
        bio: user?.bio || '',
        avatar: user?.avatar || '',
        profession: user?.profession || '',
        socialLinks: {
            twitter: user?.socialLinks?.twitter || '',
            linkedin: user?.socialLinks?.linkedin || '',
            github: user?.socialLinks?.github || '',
            website: user?.socialLinks?.website || ''
        }
    });

    useEffect(() => {
        if (user) {
            fetchUserProjects();
            setFormData({
                username: user.username || '',
                bio: user.bio || '',
                avatar: user.avatar || '',
                profession: user.profession || '',
                socialLinks: {
                    twitter: user.socialLinks?.twitter || '',
                    linkedin: user.socialLinks?.linkedin || '',
                    github: user.socialLinks?.github || '',
                    website: user.socialLinks?.website || ''
                }
            });
        }
    }, [user]);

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

    if (!user) {
        return <Loader />;
    }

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
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = new FormData();
            data.append('username', formData.username);
            data.append('bio', formData.bio);
            data.append('profession', formData.profession);
            data.append('socialLinks', JSON.stringify(formData.socialLinks));

            if (avatarFile) {
                data.append('avatar', avatarFile);
            } else {
                data.append('avatar', formData.avatar);
            }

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

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Banner Section */}
            <div className="h-48 md:h-64 bg-primary/90 relative mb-4">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                    <PageHeader
                        title="My Profile"
                        subtitle="Manage your personal information and portfolio."
                        titleClassName="text-white"
                        subtitleClassName="text-gray-100"
                    />
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Profile Card */}
                    <div className="lg:col-span-4">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
                            <div className="p-6 text-center border-b border-gray-100">
                                <div className="relative inline-block mb-4 group">
                                    <img
                                        src={getImageUrl(user.avatar)}
                                        alt={user.username}
                                        className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md mx-auto bg-white"
                                    />

                                </div>

                                <h1 className="text-2xl font-bold text-gray-900 mb-1">{user.username}</h1>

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
                                    <p className="text-gray-600 text-sm leading-relaxed mb-6 px-2">
                                        {user.bio}
                                    </p>
                                ) : (
                                    <p className="text-gray-400 text-sm italic mb-6">No bio added yet.</p>
                                )}

                                <div className="flex justify-center flex-wrap gap-3 mb-6">
                                    {user.socialLinks?.github && (
                                        <a href={user.socialLinks.github} target="_blank" rel="noopener noreferrer" className="p-2.5 text-gray-600 bg-gray-50 hover:bg-primary hover:text-white rounded-xl transition-all border border-gray-200 hover:border-transparent">
                                            <FiGithub className="w-5 h-5" />
                                        </a>
                                    )}
                                    {user.socialLinks?.twitter && (
                                        <a href={user.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="p-2.5 text-gray-600 bg-gray-50 hover:bg-primary hover:text-white rounded-xl transition-all border border-gray-200 hover:border-transparent">
                                            <FiTwitter className="w-5 h-5" />
                                        </a>
                                    )}
                                    {user.socialLinks?.linkedin && (
                                        <a href={user.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="p-2.5 text-gray-600 bg-gray-50 hover:bg-primary hover:text-white rounded-xl transition-all border border-gray-200 hover:border-transparent">
                                            <FiLinkedin className="w-5 h-5" />
                                        </a>
                                    )}
                                    {user.socialLinks?.website && (
                                        <a href={user.socialLinks.website} target="_blank" rel="noopener noreferrer" className="p-2.5 text-gray-600 bg-gray-50 hover:bg-primary hover:text-white rounded-xl transition-all border border-gray-200 hover:border-transparent">
                                            <FiGlobe className="w-5 h-5" />
                                        </a>
                                    )}
                                </div>

                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="w-full py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-black transition-colors flex items-center justify-center gap-2"
                                >
                                    <FiEdit2 size={16} /> Edit Profile
                                </button>
                            </div>

                            {/* Profile Stats */}
                            <div className="grid grid-cols-2 divide-x divide-gray-100 bg-gray-50/50">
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
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Projects */}
                    <div className="lg:col-span-8 space-y-6 pt-0 lg:pt-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-white">My Projects</h2>
                                <p className="text-gray-100 text-sm mt-1">Manage and showcase your work.</p>
                            </div>
                            <Link
                                to="/create-project"
                                className="inline-flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors shadow-sm"
                            >
                                <FiPlus size={18} /> <span className="hidden sm:inline">New Project</span>
                            </Link>
                        </div>

                        {projectsLoading ? (
                            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-gray-500">Loading your projects...</p>
                            </div>
                        ) : projects.length > 0 ? (
                            <div className="flex flex-col gap-4">
                                {projects.map((project) => (
                                    <ProjectBar key={project._id} project={project} showAuthor={false} allowEdit={true} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-gray-200 border-dashed p-16 text-center shadow-sm">
                                <div className="w-16 h-16 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                                    <FiLayers size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No projects yet</h3>
                                <p className="text-gray-500 max-w-sm mx-auto mb-6">
                                    You haven't posted any projects. Create your first one to start your portfolio!
                                </p>
                                <Link to="/create-project" className="inline-block bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
                                    Create Project
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Edit Profile Modal */}
            {isEditing && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200 custom-scrollbar">
                        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center z-10">
                            <h2 className="text-xl font-bold">Edit Profile</h2>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">

                            {/* Profile Image Dropzone */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Profile Image</label>
                                <div className="flex gap-6 items-start">
                                    <img
                                        src={getImageUrl(formData.avatar)}
                                        alt="Preview"
                                        className="w-24 h-24 rounded-full object-cover border-2 border-gray-100 shadow-sm flex-shrink-0 bg-gray-50"
                                    />
                                    <div
                                        {...getRootProps()}
                                        className={`flex-1 border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50'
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
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <CustomSelect
                                        label="Profession"
                                        name="profession"
                                        value={formData.profession}
                                        options={PROFESSION_OPTIONS}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                                <textarea
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    rows="3"
                                    maxLength="160"
                                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none transition-all"
                                    placeholder="Tell us about yourself..."
                                />
                                <p className="text-xs text-gray-400 mt-1 text-right">{formData.bio.length}/160</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-medium text-gray-900 mb-3">Social Links</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 flex justify-center text-gray-400">
                                            <FiTwitter size={18} />
                                        </div>
                                        <input
                                            type="text"
                                            name="social-twitter"
                                            value={formData.socialLinks.twitter}
                                            onChange={handleChange}
                                            placeholder="Twitter URL"
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                                        />
                                    </div>
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 flex justify-center text-gray-400">
                                            <FiLinkedin size={18} />
                                        </div>
                                        <input
                                            type="text"
                                            name="social-linkedin"
                                            value={formData.socialLinks.linkedin}
                                            onChange={handleChange}
                                            placeholder="LinkedIn URL"
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                                        />
                                    </div>
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 flex justify-center text-gray-400">
                                            <FiGithub size={18} />
                                        </div>
                                        <input
                                            type="text"
                                            name="social-github"
                                            value={formData.socialLinks.github}
                                            onChange={handleChange}
                                            placeholder="GitHub URL"
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                                        />
                                    </div>
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 flex justify-center text-gray-400">
                                            <FiGlobe size={18} />
                                        </div>
                                        <input
                                            type="text"
                                            name="social-website"
                                            value={formData.socialLinks.website}
                                            onChange={handleChange}
                                            placeholder="Personal Website"
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(false)}
                                    className="px-6 py-2.5 rounded-lg font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 shadow-lg shadow-primary/20"
                                >
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
