import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiHeart, FiMessageSquare, FiSearch, FiFilter, FiX, FiClock, FiTrendingUp, FiGrid, FiList, FiLayers, FiExternalLink, FiCode, FiEye, FiZap } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import CustomSelect from '../components/CustomSelect';
import PageHeader from '../components/PageHeader';
import ProjectBar from '../components/ProjectBar';

const ExploreSkeleton = () => (
    <div className="w-full px-4 md:px-6 py-8 max-w-7xl mx-auto font-primary animate-pulse">
        {/* Header Skeleton */}
        <div className="h-8 bg-gray-200 rounded-md w-1/3 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded-md w-1/4 mb-8"></div>

        {/* Tabs Skeleton */}
        <div className="flex justify-center mb-6">
            <div className="bg-gray-200/50 p-1 rounded-md border border-gray-200 inline-flex">
                <div className="h-8 bg-gray-200 rounded-md w-32"></div>
                <div className="h-8 bg-gray-150 rounded-md w-32 ml-1"></div>
            </div>
        </div>

        {/* Search Bar Skeleton */}
        <div className="bg-white rounded-md border border-gray-200 p-3 mb-6">
            <div className="flex flex-col lg:flex-row items-center gap-3">
                <div className="h-10 bg-gray-100 rounded-md w-full lg:flex-1"></div>
                <div className="h-10 bg-gray-100 rounded-md w-full lg:w-48"></div>
                <div className="h-10 bg-gray-100 rounded-md w-full lg:w-48"></div>
            </div>
        </div>

        {/* List Skeleton - Horizontal Cards */}
        <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex flex-col md:flex-row gap-4 bg-white p-5 rounded-md border border-gray-200 shadow-sm">
                    <div className="w-full md:w-80 aspect-video md:h-48 bg-gray-200 rounded-md shrink-0"></div>
                    <div className="flex-1 space-y-4 flex flex-col justify-center">
                        <div className="flex justify-between items-start">
                            <div className="h-8 bg-gray-200 rounded-md w-2/3"></div>
                            <div className="h-6 bg-gray-150 rounded-full w-20"></div>
                        </div>
                        <div className="space-y-2">
                            <div className="h-4 bg-gray-100 rounded-md w-full"></div>
                            <div className="h-4 bg-gray-100 rounded-md w-4/5"></div>
                        </div>
                        <div className="pt-4 flex items-center justify-between border-t border-gray-50">
                            <div className="flex gap-2">
                                <div className="h-8 bg-gray-50 rounded-md w-24"></div>
                                <div className="h-8 bg-gray-50 rounded-md w-24"></div>
                            </div>
                            <div className="flex gap-2">
                                <div className="h-9 bg-gray-200 rounded-full w-9"></div>
                                <div className="h-9 bg-gray-200 rounded-full w-9"></div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const Explore = () => {
    const { user } = useAuth();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSector, setSelectedSector] = useState('All');
    const [selectedSort, setSelectedSort] = useState('Latest');
    const [viewMode, setViewMode] = useState('list');
    const [showFilters, setShowFilters] = useState(false);
    const [activeTab, setActiveTab] = useState(() => {
        return sessionStorage.getItem('exploreTab') || 'explore';
    });

    useEffect(() => {
        sessionStorage.setItem('exploreTab', activeTab);
    }, [activeTab]);

    // Advanced search states
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [searchHistory, setSearchHistory] = useState([]);

    const searchInputRef = useRef(null);
    const suggestionsRef = useRef(null);

    const sectors = ['All', 'Finance', 'Productivity', 'Education', 'Health', 'Entertainment', 'Social', 'E-commerce', 'Developer Tools', 'Design', 'Graphic Design', 'UI/UX Design', 'Illustration', 'Animation', 'Game Development', 'Software', 'Hardware', 'AI/ML', 'Robotics', 'IoT', 'Architecture', 'Interior Design', 'Fashion', 'Art', 'Photography', 'Videography', 'Music', 'Writing', 'Marketing', 'Content Creation', 'Branding', 'Culinary', 'Lifestyle', 'Engineering', 'Crafts', 'Other'];
    const sortOptions = ['Latest', 'Trending', 'Most Liked', 'Oldest'];

    // Load search history from localStorage on mount
    useEffect(() => {
        const savedHistory = localStorage.getItem('searchHistory');
        if (savedHistory) {
            setSearchHistory(JSON.parse(savedHistory));
        }
    }, []);

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                searchInputRef.current &&
                !searchInputRef.current.contains(event.target) &&
                suggestionsRef.current &&
                !suggestionsRef.current.contains(event.target)
            ) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Extract all unique tech stack from projects
    const allTechStack = useMemo(() => {
        const techs = new Set();
        projects.forEach(project => {
            project.skills?.forEach(skill => techs.add(skill));
        });
        return Array.from(techs).sort();
    }, [projects]);

    // Extract all unique tags from projects
    const allTags = useMemo(() => {
        const tags = new Set();
        projects.forEach(project => {
            project.tags?.forEach(tag => tags.add(tag));
        });
        return Array.from(tags).sort();
    }, [projects]);

    // Get popular tags/skills based on frequency
    const popularItems = useMemo(() => {
        const frequency = {};
        projects.forEach(project => {
            project.tags?.forEach(tag => {
                frequency[tag] = (frequency[tag] || 0) + 1;
            });
            project.skills?.forEach(skill => {
                frequency[skill] = (frequency[skill] || 0) + 1;
            });
        });
        return Object.entries(frequency)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([item]) => item);
    }, [projects]);

    // Get search suggestions based on query
    const searchSuggestions = useMemo(() => {
        if (!searchQuery.trim()) return [];

        const query = searchQuery.toLowerCase();
        const suggestions = new Set();

        // Add matching tags
        allTags.forEach(tag => {
            if (tag.toLowerCase().includes(query)) {
                suggestions.add({ type: 'tag', value: tag });
            }
        });

        // Add matching tech stack
        allTechStack.forEach(tech => {
            if (tech.toLowerCase().includes(query)) {
                suggestions.add({ type: 'tech', value: tech });
            }
        });

        // Add matching project titles
        projects.forEach(project => {
            if (project.title.toLowerCase().includes(query)) {
                suggestions.add({ type: 'project', value: project.title });
            }
            // Add matching usernames
            if (project.user?.username.toLowerCase().includes(query)) {
                suggestions.add({ type: 'user', value: project.user.username });
            }
        });

        return Array.from(suggestions).slice(0, 8);
    }, [searchQuery, allTags, allTechStack, projects]);

    // Add to search history
    const addToSearchHistory = (query) => {
        if (!query.trim()) return;

        const newHistory = [query, ...searchHistory.filter(q => q !== query)].slice(0, 5);
        setSearchHistory(newHistory);
        localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    };

    // Handle search input change with debouncing
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        setShowSuggestions(true);
    };

    // Handle search submission
    const handleSearchSubmit = (query) => {
        setSearchQuery(query);
        addToSearchHistory(query);
        setShowSuggestions(false);
    };

    // Clear search history
    const clearSearchHistory = () => {
        setSearchHistory([]);
        localStorage.removeItem('searchHistory');
    };



    useEffect(() => {
        fetchProjects();
    }, [activeTab]);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            let endpoint = '/api/projects';
            if (activeTab === 'foryou') {
                if (!user) {
                    setLoading(false);
                    return;
                }
                endpoint = '/api/projects/feed';
            }

            const { data } = await axios.get(endpoint);
            setProjects(data);
        } catch (error) {
            console.error('Error fetching projects:', error);
            toast.error(activeTab === 'foryou' ? 'Failed to load personalized feed' : 'Failed to load projects');
            if (activeTab === 'foryou') {
                setActiveTab('explore');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async (e, projectId) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            toast.error('Please login to like projects');
            return;
        }

        try {
            await axios.put(`/api/projects/${projectId}/like`);
            // Update local state
            setProjects(prev => prev.map(p => {
                if (p._id === projectId) {
                    const isLiked = p.likes.includes(user._id);
                    return {
                        ...p,
                        likes: isLiked
                            ? p.likes.filter(id => id !== user._id)
                            : [...p.likes, user._id]
                    };
                }
                return p;
            }));
        } catch (error) {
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

    // Filter and sort projects
    const filteredProjects = useMemo(() => {
        return projects
            .filter(project => {
                const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    project.user?.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    project.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
                    project.skills?.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));

                const matchesSector = selectedSector === 'All' || project.type === selectedSector;
                return matchesSearch && matchesSector;
            })
            .sort((a, b) => {
                switch (selectedSort) {
                    case 'Trending':
                    case 'Most Liked':
                        return (b.likes?.length || 0) - (a.likes?.length || 0);
                    case 'Oldest':
                        return new Date(a.createdAt) - new Date(b.createdAt);
                    case 'Latest':
                    default:
                        // If For You, the API already sorted by score, so maybe we shouldn't resort unless user asks?
                        // But users might want to sort the recommended feed by date too.
                        // For now, let's keep the client-side sorting as it gives control.
                        return new Date(b.createdAt) - new Date(a.createdAt);
                }
            });
    }, [projects, searchQuery, selectedSector, selectedSort]);

    // Lazy Loading State
    const [visibleCount, setVisibleCount] = useState(12);

    // Reset visible count when filters change
    useEffect(() => {
        setVisibleCount(12);
    }, [searchQuery, selectedSector, selectedSort, activeTab]);

    const displayedProjects = useMemo(() => {
        return filteredProjects.slice(0, visibleCount);
    }, [filteredProjects, visibleCount]);

    const loadMore = () => {
        if (visibleCount < filteredProjects.length) {
            setVisibleCount(prev => prev + 12);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    if (loading) return <ExploreSkeleton />;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen bg-slate-50/50"
        >
            <div className="w-full px-4 md:px-6 py-8 max-w-7xl mx-auto">
                {/* Header */}
                <PageHeader
                    title="Explore Projects"
                    subtitle="Discover amazing builds from the community"
                />

                {/* Unified Search, Tabs and Filters Bar */}
                <div className="bg-white rounded-md border border-gray-200/80 p-3 mb-6">
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                        {/* Tabs */}
                        <div className="bg-gray-100/80 p-1 rounded-md border border-gray-200/50 flex items-center gap-1 shrink-0 self-stretch lg:self-auto">
                            <button
                                onClick={() => setActiveTab('explore')}
                                className={`flex-1 lg:flex-none px-4 h-8 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${activeTab === 'explore' ? 'bg-white text-primary border border-gray-200/50 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                <FiGrid size={13} />
                                Explore
                            </button>
                            <button
                                onClick={() => {
                                    if (!user) {
                                        toast.error('Please login to view personalized feed');
                                        return;
                                    }
                                    setActiveTab('foryou');
                                }}
                                className={`flex-1 lg:flex-none px-4 h-8 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${activeTab === 'foryou' ? 'bg-white text-primary border border-gray-200/50 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                <FiZap size={13} />
                                For You
                            </button>
                        </div>

                        {/* Advanced Search with Autocomplete */}
                        <div className="flex-1 relative" ref={searchInputRef}>
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10" size={16} />
                            <input
                                type="text"
                                placeholder="Search projects, tags, tech stack..."
                                value={searchQuery}
                                onChange={handleSearchChange}
                                onFocus={() => setShowSuggestions(true)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        handleSearchSubmit(searchQuery);
                                    }
                                }}
                                className="w-full pl-9 pr-8 h-10 rounded-md border border-gray-200 bg-gray-50/50 hover:bg-white focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-xs"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => {
                                        setSearchQuery('');
                                        setShowSuggestions(false);
                                    }}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 z-10"
                                >
                                    <FiX size={14} />
                                </button>
                            )}

                            {/* Search Suggestions Dropdown */}
                            {showSuggestions && (searchSuggestions.length > 0 || searchHistory.length > 0 || (!searchQuery && popularItems.length > 0)) && (
                                <div
                                    ref={suggestionsRef}
                                    className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-md shadow-xl border border-gray-200/60 z-50 max-h-80 overflow-y-auto p-1.5 space-y-1"
                                >
                                    {/* Search History */}
                                    {!searchQuery && searchHistory.length > 0 && (
                                        <div className="p-1 border-b border-gray-100 pb-2 mb-1">
                                            <div className="flex items-center justify-between px-2 py-1 mb-1">
                                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Recent Searches</span>
                                                <button
                                                    onClick={clearSearchHistory}
                                                    className="text-[9px] font-bold text-red-500 hover:underline"
                                                >
                                                    Clear
                                                </button>
                                            </div>
                                            {searchHistory.map((query, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => handleSearchSubmit(query)}
                                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-gray-50 rounded-md transition-colors text-left"
                                                >
                                                    <FiClock size={12} className="text-gray-400" />
                                                    <span className="text-xs text-gray-700">{query}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Suggestions */}
                                    {searchSuggestions.length > 0 && (
                                        <div className="p-1 border-b border-gray-100 pb-2 mb-1">
                                            <div className="px-2 py-1 mb-1">
                                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Suggestions</span>
                                            </div>
                                            {searchSuggestions.map((suggestion, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => handleSearchSubmit(suggestion.value)}
                                                    className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-gray-50 rounded-md transition-colors text-left"
                                                >
                                                    {suggestion.type === 'tag' && <span className="text-primary font-bold">#</span>}
                                                    {suggestion.type === 'tech' && <FiCode size={12} className="text-primary" />}
                                                    {suggestion.type === 'project' && <FiSearch size={12} className="text-gray-400" />}
                                                    {suggestion.type === 'user' && <span className="text-gray-400">@</span>}
                                                    <span className="text-xs text-gray-700">{suggestion.value}</span>
                                                    <span className="ml-auto text-[9px] font-bold text-gray-400 uppercase">{suggestion.type}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Popular Tags */}
                                    {!searchQuery && popularItems.length > 0 && (
                                        <div className="p-1">
                                            <div className="px-2 py-1 mb-1.5 flex items-center gap-1.5">
                                                <FiTrendingUp size={12} className="text-gray-400" />
                                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Popular Tags</span>
                                            </div>
                                            <div className="flex flex-wrap gap-1 px-1">
                                                {popularItems.map((item, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() => handleSearchSubmit(item)}
                                                        className="px-2.5 py-1 bg-primary/5 text-primary text-[10px] font-bold rounded-md hover:bg-primary/10 transition-all uppercase tracking-wider border border-primary/5"
                                                    >
                                                        {item}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Category Dropdown */}
                        <div className="lg:w-48 w-full shrink-0">
                            <CustomSelect
                                label=""
                                name="category"
                                value={selectedSector}
                                options={sectors}
                                onChange={(e) => setSelectedSector(e.target.value)}
                            />
                        </div>

                        {/* Sort Dropdown */}
                        <div className="lg:w-48 w-full shrink-0">
                            <CustomSelect
                                label=""
                                name="sort"
                                value={selectedSort}
                                options={sortOptions}
                                onChange={(e) => setSelectedSort(e.target.value)}
                            />
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex gap-1 bg-gray-100/80 p-1 rounded-md border border-gray-200/50 hidden lg:flex h-10 items-center shrink-0">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`h-8 w-8 rounded-md transition-all flex items-center justify-center ${viewMode === 'grid' ? 'bg-white text-primary border border-gray-200/50 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                                title="Grid View"
                            >
                                <FiGrid size={15} />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`h-8 w-8 rounded-md transition-all flex items-center justify-center ${viewMode === 'list' ? 'bg-white text-primary border border-gray-200/50 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                                title="List View"
                            >
                                <FiList size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Active Filters Summary */}
                    {(searchQuery || selectedSector !== 'All') && (
                        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active:</span>
                            <div className="flex flex-wrap gap-1.5">
                                {searchQuery && (
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/5 text-primary border border-primary/10 rounded-md text-[10px] font-bold uppercase tracking-wider">
                                        <FiSearch size={10} />
                                        <span>"{searchQuery}"</span>
                                        <button
                                            onClick={() => setSearchQuery('')}
                                            className="hover:text-primary/80 transition-colors ml-0.5"
                                        >
                                            <FiX size={12} />
                                        </button>
                                    </div>
                                )}
                                {selectedSector !== 'All' && (
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/5 text-primary border border-primary/10 rounded-md text-[10px] font-bold uppercase tracking-wider">
                                        <FiFilter size={10} />
                                        <span>{selectedSector}</span>
                                        <button
                                            onClick={() => setSelectedSector('All')}
                                            className="hover:text-primary/80 transition-colors ml-0.5"
                                        >
                                            <FiX size={12} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Unified Results Container */}
                <div className="bg-white rounded-md border border-gray-200/80 p-4 mb-26 md:mb-0 shadow-sm">
                    {/* Results Count Heading */}
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-gray-900 tracking-tight flex items-center gap-2">
                            Projects <span className="text-gray-400 font-medium text-sm">({filteredProjects.length})</span>
                        </h2>

                        {(searchQuery || selectedSector !== 'All') && (
                            <button
                                onClick={() => {
                                    setSearchQuery('');
                                    setSelectedSector('All');
                                }}
                                className="text-xs text-primary hover:underline font-bold transition-all"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>

                    {/* Projects Grid/List */}
                    {
                        filteredProjects.length > 0 ? (
                            <AnimatePresence mode="wait">
                                {viewMode === 'list' ? (
                                    <motion.div
                                        key="list-view"
                                        className="flex flex-col gap-4 w-full"
                                        variants={containerVariants}
                                        initial="hidden"
                                        animate="show"
                                        exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
                                    >
                                        <AnimatePresence mode="popLayout">
                                            {displayedProjects.map((project) => (
                                                <motion.div
                                                    key={project._id}
                                                    layout
                                                    variants={itemVariants}
                                                >
                                                    <ProjectBar
                                                        project={project}
                                                        showAuthor={true}
                                                        allowEdit={false}
                                                        collaborated={user && project.teammates?.some(t => {
                                                            const teammateId = t.user?._id || t.user;
                                                            return teammateId?.toString() === user._id?.toString() && t.status === 'accepted';
                                                        })}
                                                    />
                                                </motion.div>
                                            ))}
                                            {visibleCount < filteredProjects.length && (
                                                <motion.div
                                                    initial={{ opacity: 0 }}
                                                    whileInView={{ opacity: 1 }}
                                                    viewport={{ once: false, amount: 0.1 }}
                                                    onViewportEnter={loadMore}
                                                    className="w-full py-4 flex justify-center"
                                                >
                                                    <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="grid-view"
                                        layout
                                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                                        variants={containerVariants}
                                        initial="hidden"
                                        animate="show"
                                        exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
                                    >
                                        <AnimatePresence mode="popLayout">
                                            {displayedProjects.map((project) => {
                                                const isLiked = user && project.likes?.includes(user._id);

                                                return (
                                                    <motion.div
                                                        layout
                                                        key={project._id}
                                                        variants={itemVariants}
                                                    >
                                                        <Link
                                                            to={`/explore/${project._id}`}
                                                            className="group bg-white rounded-md overflow-hidden shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300 flex flex-col h-full"
                                                        >
                                                            {/* Image */}
                                                            <div className="relative overflow-hidden bg-gray-100 w-full aspect-video">
                                                                {project.images && project.images.length > 0 ? (
                                                                    <img
                                                                        src={project.images[0]}
                                                                        alt={project.title}
                                                                        loading="lazy"
                                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                                    />
                                                                ) : (
                                                                    <div className="w-full h-full bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex items-center justify-center">
                                                                        <span className="text-4xl font-bold text-gray-300">
                                                                            {project.title.charAt(0).toUpperCase()}
                                                                        </span>
                                                                    </div>
                                                                )}

                                                                {/* Type Badge */}
                                                                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                                                                    {project.type && (
                                                                        <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-gray-900 shadow-sm w-fit">
                                                                            {project.type}
                                                                        </div>
                                                                    )}
                                                                    {user && project.teammates?.some(t => ((t.user?._id || t.user)?.toString() === user._id?.toString()) && t.status === 'accepted') && (
                                                                        <div className="bg-primary/90 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-white shadow-sm w-fit flex items-center gap-1">
                                                                            Collaborated
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {/* Content */}
                                                            <div className="p-4 flex-1 flex flex-col">
                                                                {/* Author and Time */}
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <img
                                                                        src={project.user?.avatar}
                                                                        alt={project.user?.username}
                                                                        className="w-6 h-6 rounded-full object-cover ring-1 ring-gray-100"
                                                                    />
                                                                    <span className="font-medium text-sm text-gray-900">{project.user?.username}</span>
                                                                    <span className="text-xs text-gray-400">•</span>
                                                                    <span className="text-xs text-gray-400 flex items-center gap-1">
                                                                        <FiClock size={12} />
                                                                        {formatTimeAgo(project.createdAt)}
                                                                    </span>
                                                                </div>

                                                                {/* Title */}
                                                                <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                                                                    {project.title}
                                                                </h3>

                                                                {/* Description */}
                                                                <p className="text-sm text-gray-600 line-clamp-2 mb-4 flex-1">
                                                                    {project.description}
                                                                </p>

                                                                {/* Tech Stack & Tags - Compact */}                                                                 <div className="mt-auto mb-5 space-y-2.5">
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
                                                                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-medium rounded-md">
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
                                                                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-medium rounded-md">
                                                                                        +{project.tags.length - 4}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {/* Footer Stats */}
                                                                <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
                                                                    {/* Links */}
                                                                    <div className="flex items-center gap-2">
                                                                        {project.githubLink && (
                                                                            <a
                                                                                href={project.githubLink}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                onClick={(e) => e.stopPropagation()}
                                                                                className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-all"
                                                                                title="Project Assets"
                                                                            >
                                                                                <FiLayers size={16} />
                                                                            </a>
                                                                        )}
                                                                        {project.liveLink && (
                                                                            <a
                                                                                href={project.liveLink}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                onClick={(e) => e.stopPropagation()}
                                                                                className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-all"
                                                                                title="Live Demo"
                                                                            >
                                                                                <FiExternalLink size={16} />
                                                                            </a>
                                                                        )}
                                                                    </div>

                                                                    {/* Stats */}
                                                                    <div className="flex items-center gap-4 ml-auto">
                                                                        <button
                                                                            onClick={(e) => handleLike(e, project._id)}
                                                                            title={isLiked ? "Unlike Project" : "Like Project"}
                                                                            className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                                                                        >
                                                                            <FiHeart size={16} className={isLiked ? 'fill-current' : ''} />
                                                                            <span className="text-sm font-medium">{project.likes?.length || 0}</span>
                                                                        </button>
                                                                        <Link
                                                                            to={`/explore/${project._id}`}
                                                                            onClick={(e) => e.stopPropagation()}
                                                                            className="flex items-center gap-1.5 text-gray-400 hover:text-primary transition-colors"
                                                                            title="View Comments"
                                                                        >
                                                                            <FiMessageSquare size={16} />
                                                                            <span className="text-sm font-medium">0</span>
                                                                        </Link>
                                                                        <div className="flex items-center gap-1.5 text-gray-400" title="Total Views">
                                                                            <FiEye size={16} />
                                                                            <span className="text-sm font-medium">{project.views || 0}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </Link>
                                                    </motion.div>
                                                );
                                            })}
                                            {visibleCount < filteredProjects.length && (
                                                <motion.div
                                                    initial={{ opacity: 0 }}
                                                    whileInView={{ opacity: 1 }}
                                                    viewport={{ once: false, amount: 0.1 }}
                                                    onViewportEnter={loadMore}
                                                    key="loader"
                                                    className="col-span-full w-full py-4 flex justify-center"
                                                >
                                                    <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        ) : (
                            <div className="text-center py-20">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FiSearch size={32} className="text-gray-400" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">
                                    {searchQuery || selectedSector !== 'All' ? 'No matching projects' : 'No projects yet'}
                                </h3>
                                <p className="text-gray-500 mb-4 max-w-sm mx-auto">
                                    {searchQuery || selectedSector !== 'All'
                                        ? 'Try adjusting your filters or search query to find more projects'
                                        : 'Be the first to share your amazing project with the community'}
                                </p>
                                {(searchQuery || selectedSector !== 'All') && (
                                    <button
                                        onClick={() => {
                                            setSearchQuery('');
                                            setSelectedSector('All');
                                        }}
                                        className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-md font-medium hover:opacity-90 transition-all"
                                    >
                                        Clear all filters
                                    </button>
                                )}
                            </div>
                        )
                    }
                </div>
            </div>
        </motion.div>
    );
};

export default Explore;
