import { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FiSearch, FiTrash2, FiUser, FiCheckCircle, FiShield, FiUsers, FiFilter, FiCheck, FiX, FiEye, FiChevronDown, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import Loader from '../components/Loader';
import SEO from '../components/SEO';
import PageHeader from '../components/PageHeader';
import ConfirmationModal from '../components/ConfirmationModal';
import UserDetailsModal from '../components/UserDetailsModal';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('all'); // 'all', 'verified', 'admin'
    const [sortBy, setSortBy] = useState('oldest'); // 'newest', 'oldest', 'name'
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Delete Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // Details Modal State
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [userDetails, setUserDetails] = useState(null);

    useEffect(() => {
        fetchUsers();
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

    const fetchUsers = async () => {
        try {
            const { data } = await axios.get('/auth/users');
            setUsers(data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    // Derived Stats
    const stats = useMemo(() => {
        return {
            total: users.length,
            verified: users.filter(u => u.isVerified).length,
            admins: users.filter(u => u.isAdmin).length
        };
    }, [users]);

    // Filtering and Sorting
    const filteredUsers = useMemo(() => {
        let result = [...users];

        // Search
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(user =>
                user.username.toLowerCase().includes(lowerTerm) ||
                user.email.toLowerCase().includes(lowerTerm)
            );
        }

        // Filter Tabs
        if (filter === 'verified') {
            result = result.filter(u => u.isVerified);
        } else if (filter === 'admin') {
            result = result.filter(u => u.isAdmin);
        }

        // Sort
        if (sortBy === 'newest') {
            result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (sortBy === 'oldest') {
            result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        } else if (sortBy === 'name') {
            result.sort((a, b) => a.username.localeCompare(b.username));
        }

        return result;
    }, [users, searchTerm, filter, sortBy]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleDeleteClick = (user) => {
        setUserToDelete(user);
        setIsDeleteModalOpen(true);
    };

    const handleViewDetails = (user) => {
        setUserDetails(user);
        setIsDetailsModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!userToDelete) return;

        setDeleteLoading(true);
        try {
            await axios.delete(`/auth/users/${userToDelete._id}`);

            setUsers(prev => prev.filter(u => u._id !== userToDelete._id));

            toast.success('User deleted successfully');
            setIsDeleteModalOpen(false);
            setUserToDelete(null);
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete user');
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
        <div className="p-6 md:p-8 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
            <SEO title="Manage Users - Admin" description="Admin user management" />

            <PageHeader
                title="Users"
                subtitle="Manage your platform users, roles, and permissions."
            />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <FiUsers className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total Users</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.total}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-green-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                        <FiCheckCircle className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Verified</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.verified}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-purple-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                        <FiShield className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Admins</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.admins}</h3>
                    </div>
                </div>
            </div>

            {/* Controls Bar */}
            <div className="bg-white rounded-t-2xl border border-gray-200 border-b-0 p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                {/* Tabs (Restored) */}
                <div className="flex p-1 bg-gray-100/80 rounded-xl w-full md:w-auto">
                    {['all', 'verified', 'admin'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all flex-1 md:flex-none ${filter === f
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {f === 'admin' ? 'Admins' : f === 'all' ? 'All Users' : f}
                        </button>
                    ))}
                </div>

                {/* Search & Sort (Animated Sort) */}
                <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary w-full md:w-64"
                        />
                    </div>

                    {/* Animated Sort Dropdown */}
                    <div className="relative w-full md:w-auto z-30" ref={dropdownRef}>
                        <button
                            onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                            className="flex items-center justify-between w-full md:w-48 px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 transition-all focus:ring-2 focus:ring-primary/20"
                        >
                            <span className="capitalize">
                                {sortBy === 'newest' ? 'Newest First' : sortBy === 'oldest' ? 'Oldest First' : 'Name (A-Z)'}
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
                                { value: 'oldest', label: 'Oldest First' },
                                { value: 'name', label: 'Name (A-Z)' }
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
            <div className="bg-white border border-gray-200 border-t-0 rounded-b-2xl overflow-hidden shadow-sm min-h-[400px] flex flex-col justify-between">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Role</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Joined</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginatedUsers.length > 0 ? (
                                paginatedUsers.map((u) => (
                                    <tr key={u._id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 rounded-full overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0">
                                                    {u.avatar ? (
                                                        <img src={u.avatar} alt="" className="h-full w-full object-cover" />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center text-gray-400"><FiUser /></div>
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-semibold text-gray-900">{u.username}</div>
                                                    <div className="text-xs text-gray-500">{u.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${u.isAdmin
                                                ? 'bg-primary/5 text-primary border-primary/20'
                                                : 'bg-gray-50 text-gray-600 border-gray-100'
                                                }`}>
                                                {u.isAdmin && <FiShield className="w-3 h-3" />}
                                                {u.isAdmin ? 'Administrator' : 'User'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {u.isVerified ? (
                                                    <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                        Verified
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1.5 text-xs font-medium text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                                        Pending
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                                            {new Date(u.createdAt).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleViewDetails(u)}
                                                    className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                    title="View Details"
                                                >
                                                    <FiEye size={16} />
                                                </button>

                                                {!u.isAdmin && (
                                                    <button
                                                        onClick={() => handleDeleteClick(u)}
                                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                        title="Delete User"
                                                    >
                                                        <FiTrash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="p-4 bg-gray-50 rounded-full">
                                                <FiUsers className="text-gray-300 text-2xl" />
                                            </div>
                                            <p className="font-medium text-gray-900">No users found</p>
                                            <p className="text-sm">Try adjusting your search or filters</p>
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
                        Showing <span className="font-semibold text-gray-900">{filteredUsers.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to <span className="font-semibold text-gray-900">{Math.min(currentPage * itemsPerPage, filteredUsers.length)}</span> of <span className="font-semibold text-gray-900">{filteredUsers.length}</span> results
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
                                // Show first, last, current, and adjacent pages logic (simple version for now)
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
                title="Delete User?"
                message={`Are you sure you want to delete "${userToDelete?.username}"? This action cannot be undone.`}
                isLoading={deleteLoading}
            />

            <UserDetailsModal
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
                user={userDetails}
                onDelete={(user) => {
                    setIsDetailsModalOpen(false);
                    handleDeleteClick(user);
                }}
            />
        </div>
    );
};

export default AdminUsers;
