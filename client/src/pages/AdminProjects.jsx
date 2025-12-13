import { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FiSearch, FiTrash2, FiExternalLink, FiEye, FiHeart, FiLayout, FiFilter, FiCheck, FiX, FiChevronDown, FiChevronLeft, FiChevronRight, FiCalendar } from 'react-icons/fi';
import Loader from '../components/Loader';
import SEO from '../components/SEO';
import PageHeader from '../components/PageHeader';
import ConfirmationModal from '../components/ConfirmationModal';
import ProjectDetailsModal from '../components/ProjectDetailsModal';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const AdminProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('all'); // 'all', 'trending', 'recent'
    const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'popular'
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8; // Slightly fewer rows as project rows might be taller
    const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Delete Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // Details Modal State
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [projectDetails, setProjectDetails] = useState(null);

    useEffect(() => {
        fetchProjects();
    }, []);

    // Reset page on filter/search change
    useEffect(() => {
        setCurrentPage(1);
    }, [filter, searchTerm]);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsSortDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchProjects = async () => {
        try {
            const { data } = await axios.get('/api/projects');
            setProjects(data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch projects');
        } finally {
            setLoading(false);
        }
    };

    // Derived Stats
    const stats = useMemo(() => {
        return {
            total: projects.length,
            totalViews: projects.reduce((acc, curr) => acc + (curr.views || 0), 0),
            totalLikes: projects.reduce((acc, curr) => acc + (curr.likes?.length || 0), 0)
        };
    }, [projects]);

    // Filtering and Sorting
    const filteredProjects = useMemo(() => {
        let result = [...projects];

        // Search
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(p =>
                p.title.toLowerCase().includes(lowerTerm) ||
                (p.user?.username || '').toLowerCase().includes(lowerTerm) ||
                (p.tags || []).some(tag => tag.toLowerCase().includes(lowerTerm))
            );
        }

        // Filter Tabs
        // For now, these are pseudo-filters as we don't have a clear STATUS on projects yet
        if (filter === 'trending') {
            // Trending could be projects with > 10 likes or something, lets just keep 'all' logic for now or filter top half
            result = result.sort((a, b) => ((b.views || 0) + (b.likes?.length || 0)) - ((a.views || 0) + (a.likes?.length || 0))).slice(0, Math.ceil(result.length / 2));
        }

        // Sort
        if (sortBy === 'newest') {
            result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (sortBy === 'oldest') {
            result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        } else if (sortBy === 'popular') {
            result.sort((a, b) => ((b.views || 0) + (b.likes?.length || 0)) - ((a.views || 0) + (a.likes?.length || 0)));
        } else if (sortBy === 'name') {
            result.sort((a, b) => a.title.localeCompare(b.title));
        }

        return result;
    }, [projects, searchTerm, filter, sortBy]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
    const paginatedProjects = filteredProjects.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleDeleteClick = (project) => {
        setProjectToDelete(project);
        setIsDeleteModalOpen(true);
    };

    const handleViewDetails = (project) => {
        // Ensure user object is populated if not already (it usually is from /api/projects if populated)
        // If not, the modal might need to handle it or we fetch details.
        // Assuming /api/projects populates user based on previous file content 'p.author' - wait, previous file used p.author, 
        // but often its p.user. Let's check previous file. It used `p.author`.
        // However, standard MERN usually populates `user`. I will check if I need to map `author` to `user` or vice versa.
        // Previous file line 121: `p.author?.username`.
        // Let's assume the data has `author`.
        setProjectDetails(project);
        setIsDetailsModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!projectToDelete) return;

        setDeleteLoading(true);
        try {
            await axios.delete(`/api/projects/${projectToDelete._id}`);
            setProjects(prev => prev.filter(p => p._id !== projectToDelete._id));
            toast.success('Project deleted successfully');
            setIsDeleteModalOpen(false);
            setProjectToDelete(null);
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete project');
        } finally {
            setDeleteLoading(false);
        }
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    if (loading) return <Loader />;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="p-4 md:p-6 w-full min-h-screen bg-gray-50/50"
        >
            <SEO title="Manage Projects - Admin" description="Admin project management" />

            <PageHeader
                title="Projects"
                subtitle="Manage and monitor all projects uploaded to the platform."
            />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-purple-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                        <FiLayout className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total Projects</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.total}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <FiEye className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total Views</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.totalViews}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-red-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-red-50 text-red-600 rounded-xl">
                        <FiHeart className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total Likes</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.totalLikes}</h3>
                    </div>
                </div>
            </div>

            {/* Controls Bar */}
            <div className="bg-white rounded-t-2xl border border-gray-200 border-b-0 p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                {/* Tabs */}
                <div className="flex p-1 bg-gray-100/80 rounded-xl w-full md:w-auto">
                    {['all'].map((f) => ( // Removed 'trending' for simplicity as logic is loose, sticking to 'All' for now to match exactly or add later
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all flex-1 md:flex-none ${filter === f
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            All Projects
                        </button>
                    ))}
                </div>

                {/* Search & Sort */}
                <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary w-full md:w-64"
                        />
                    </div>

                    {/* Sort Dropdown */}
                    <div className="relative w-full md:w-auto z-30" ref={dropdownRef}>
                        <button
                            onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                            className="flex items-center justify-between w-full md:w-48 px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 transition-all focus:ring-2 focus:ring-primary/20"
                        >
                            <span className="capitalize">
                                {sortBy === 'newest' ? 'Newest First' : sortBy === 'popular' ? 'Most Popular' : sortBy === 'oldest' ? 'Oldest First' : 'Title (A-Z)'}
                            </span>
                            <FiChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isSortDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <div
                            className={`absolute top-full right-0 mt-2 w-full md:w-48 bg-white border border-gray-100 rounded-xl shadow-xl p-1.5 transition-all duration-200 origin-top-right ${isSortDropdownOpen
                                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                                : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
                                }`}
                        >
                            {[
                                { value: 'newest', label: 'Newest First' },
                                { value: 'popular', label: 'Most Popular' },
                                { value: 'oldest', label: 'Oldest First' },
                                { value: 'name', label: 'Title (A-Z)' }
                            ].map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => {
                                        setSortBy(option.value);
                                        setIsSortDropdownOpen(false);
                                    }}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${sortBy === option.value ? 'bg-primary/5 text-primary' : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    {option.label}
                                    {sortBy === option.value && <FiCheck className="w-4 h-4" />}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-gray-200 border-t-0 rounded-b-2xl overflow-hidden shadow-sm min-h-[400px] flex flex-col justify-between mb-26 md:mb-6">
                <div className="overflow-x-auto custom-scrollbar-horizontal">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                                <th className="px-6 py-4">Project</th>
                                <th className="px-6 py-4">Author</th>
                                <th className="px-6 py-4">Sector</th>
                                <th className="px-6 py-4">Engagement</th>

                                <th className="px-6 py-4">Created</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginatedProjects.length > 0 ? (
                                paginatedProjects.map((p) => (
                                    <tr key={p._id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-16 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0">
                                                    {p.images && p.images[0] ? (
                                                        <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center text-gray-400"><FiLayout /></div>
                                                    )}
                                                </div>
                                                <div className="min-w-0 max-w-xs">
                                                    <div className="text-sm font-semibold text-gray-900 truncate">{p.title}</div>
                                                    <div className="flex gap-1 mt-0.5">
                                                        {(p.tags || []).slice(0, 2).map((tag, i) => (
                                                            <span key={i} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded border border-gray-200">
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <img
                                                    src={p.user?.avatar || p.author?.avatar || `https://ui-avatars.com/api/?name=${p.user?.username || p.author?.username || 'U'}`}
                                                    alt=""
                                                    className="w-8 h-8 rounded-full object-cover border border-gray-100"
                                                />
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium text-gray-900">{p.user?.username || p.author?.username || 'Unknown'}</span>
                                                    <span className="text-xs text-gray-500">{p.user?.email || 'No email'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-700 capitalize border border-gray-100">
                                                {p.type || 'Other'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
                                                <span className="flex items-center gap-1.5 bg-red-50 text-red-600 px-2 py-1 rounded-md border border-red-100">
                                                    <FiHeart className="w-3 h-3" /> {p.likes?.length || 0}
                                                </span>
                                                <span className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-2 py-1 rounded-md border border-blue-100">
                                                    <FiEye className="w-3 h-3" /> {p.views || 0}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                                            {new Date(p.createdAt).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short'
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleViewDetails(p)}
                                                    className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                                                    title="View Details"
                                                >
                                                    <FiEye size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteClick(p)}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                    title="Delete Project"
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="p-4 bg-gray-50 rounded-full">
                                                <FiLayout className="text-gray-300 text-2xl" />
                                            </div>
                                            <p className="font-medium text-gray-900">No projects found</p>
                                            <p className="text-sm">Try adjusting your search</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
                <div className="bg-gray-50/80 border-t border-gray-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
                    <div className="text-xs sm:text-sm">
                        Showing <span className="font-semibold text-gray-900">{filteredProjects.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to <span className="font-semibold text-gray-900">{Math.min(currentPage * itemsPerPage, filteredProjects.length)}</span> of <span className="font-semibold text-gray-900">{filteredProjects.length}</span> results
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <FiChevronLeft className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => handlePageChange(page)}
                                    className={`w-8 h-8 rounded-lg text-xs font-medium flex items-center justify-center transition-all ${currentPage === page
                                        ? 'bg-primary text-white shadow-sm'
                                        : 'bg-white border border-gray-200 hover:bg-gray-50 text-gray-600'
                                        }`}
                                >
                                    {page}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <FiChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Project?"
                message={`Are you sure you want to delete "${projectToDelete?.title}"? This action cannot be undone.`}
                isLoading={deleteLoading}
            />

            <ProjectDetailsModal
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
                project={projectDetails}
                onDelete={(project) => {
                    setIsDetailsModalOpen(false);
                    handleDeleteClick(project);
                }}
            />
        </motion.div>
    );
};

export default AdminProjects;
