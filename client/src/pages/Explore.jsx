import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FiHeart, FiMessageSquare } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';

// ProjectCard component with like functionality
const ProjectCard = ({ project, apiUrl }) => {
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
        e.stopPropagation();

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
            toast.success('Project liked!');
        }

        try {
            await axios.put(`/api/projects/${project._id}/like`);
        } catch (error) {
            setLikes(previousLikes);
            setIsLiked(previousIsLiked);
            toast.error('Failed to like project');
        }
    };

    const formatTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="block break-inside-avoid mb-4 group relative">
            <Link to={`/explore/${project._id}`} className="block">
                <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    {/* Project Image */}
                    <div className="relative overflow-hidden">
                        {project.images && project.images.length > 0 ? (
                            <>
                                <img
                                    src={`${apiUrl}${project.images[0]}`}
                                    alt={project.title}
                                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                {/* Type Badge */}
                                {project.type && (
                                    <div className="absolute top-3 left-3 bg-white backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-gray-900 shadow-lg z-10">
                                        {project.type}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="w-full aspect-[4/3] bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex items-center justify-center">
                                <span className="text-4xl font-bold text-gray-300">
                                    {project.title.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}
                        {/* Overlay on hover */}


                    </div>

                    {/* Content */}
                    <div className="p-4">
                        {/* User and Time */}
                        <div className="flex items-center gap-2 mb-2">
                            <div className="flex items-center gap-1.5">
                                <img
                                    src={project.user.avatar}
                                    alt={project.user.username}
                                    className="w-5 h-5 rounded-full object-cover ring-1 ring-gray-100"
                                />
                                <span className="font-medium text-xs text-gray-900">{project.user.username}</span>
                            </div>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-xs text-gray-400">
                                {formatTimeAgo(project.createdAt)}
                            </span>
                        </div>

                        <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                            {project.title}
                        </h3>
                        <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                            {project.description}
                        </p>

                        {/* Tags */}
                        {project.tags && project.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-3">
                                {project.tags.slice(0, 3).map((tags, index) => (
                                    <span
                                        key={index}
                                        className="px-2 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-semibold"
                                    >
                                        {tags}
                                    </span>
                                ))}
                                {project.tags.length > 3 && (
                                    <span className="px-2 py-0.5 text-gray-400 text-[10px] font-medium">
                                        +{project.tags.length - 3}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Stats */}
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                            <button
                                onClick={handleLike}
                                className={`flex items-center gap-1 transition-colors ${isLiked ? 'text-red-500' : 'hover:text-red-500'
                                    }`}
                            >
                                <FiHeart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                                {likes.length}
                            </button>
                            <span className="flex items-center gap-1">
                                <FiMessageSquare className="w-3.5 h-3.5" />
                                {project.comments?.length || 0}
                            </span>
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    );
};

const Explore = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const { data } = await axios.get('/api/projects');
                setProjects(data);
            } catch (error) {
                console.error('Error fetching projects:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    const [filter, setFilter] = useState('All');
    const filters = ['All', 'New', 'Trending'];

    const filteredProjects = [...projects].sort((a, b) => {
        if (filter === 'Trending') {
            const likesA = a.likes ? a.likes.length : 0;
            const likesB = b.likes ? b.likes.length : 0;
            return likesB - likesA;
        }

        if (filter === 'New' || filter === 'All') {
            return new Date(b.createdAt) - new Date(a.createdAt);
        }

        return 0;
    });

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    // Debug: Log the first project to see image path structure
    if (filteredProjects.length > 0) {
        console.log('First project:', filteredProjects[0]);
        console.log('API URL:', apiUrl);
        if (filteredProjects[0].image) {
            console.log('Full image URL:', `${apiUrl}${filteredProjects[0].image}`);
        }
    }

    if (loading) return <Loader />;

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <PageHeader
                    title="Explore Projects"
                    subtitle="Discover amazing builds from the community."
                    action={
                        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto no-scrollbar">
                            {filters.map(option => (
                                <button
                                    key={option}
                                    onClick={() => setFilter(option)}
                                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${filter === option
                                        ? 'bg-primary text-white shadow-md'
                                        : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                                        }`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    }
                />

                {/* Masonry Grid Layout */}
                {filteredProjects.length > 0 ? (
                    <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
                        {filteredProjects.map((project) => (
                            <ProjectCard key={project._id} project={project} apiUrl={apiUrl} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <p className="text-gray-500 text-lg">No projects found in this category.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Explore;
