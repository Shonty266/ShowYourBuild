import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import ProjectBar from '../components/ProjectBar';
import { FiPlus, FiLayers } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import ConfirmationModal from '../components/ConfirmationModal';
import EditProjectModal from '../components/EditProjectModal';
import { motion } from 'framer-motion';

const MyProjectsSkeleton = () => (
    <div className="min-h-screen bg-gray-50 pb-26 md:pb-4 animate-pulse">
        <div className="w-full px-4 md:px-4 py-6 font-primary">
            {/* Header Skeleton */}
            <div className="flex justify-between items-center mb-10">
                <div className="space-y-3">
                    <div className="h-10 bg-gray-200 rounded-xl w-48"></div>
                    <div className="h-4 bg-gray-100 rounded w-64"></div>
                </div>
                <div className="h-10 bg-gray-200 rounded-xl w-32 hidden sm:block"></div>
            </div>

            {/* Project List Skeleton - Matching ProjectBar */}
            <div className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex flex-col sm:flex-row gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm overflow-hidden h-auto">
                        <div className="w-full sm:w-80 h-56 sm:h-64 bg-gray-200 rounded-xl shrink-0"></div>
                        <div className="flex-1 space-y-4 flex flex-col justify-center py-2">
                            <div className="flex justify-between items-start">
                                <div className="space-y-2 w-full">
                                    <div className="h-4 bg-gray-100 rounded w-32 mb-2"></div>
                                    <div className="h-8 bg-gray-200 rounded-xl w-2/3"></div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="h-4 bg-gray-100 rounded w-full"></div>
                                <div className="h-4 bg-gray-100 rounded w-4/5"></div>
                            </div>
                            <div className="mt-auto pt-6 flex items-center justify-between border-t border-gray-50">
                                <div className="flex gap-4">
                                    <div className="h-4 bg-gray-50 rounded w-12"></div>
                                    <div className="h-4 bg-gray-50 rounded w-16"></div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="h-6 bg-gray-200 rounded-full w-14"></div>
                                    <div className="h-6 bg-gray-200 rounded-full w-14"></div>
                                    <div className="h-6 bg-gray-200 rounded-full w-14"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const MyProjects = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState(null);
    const [isEditingProject, setIsEditingProject] = useState(false);
    const [projectToEdit, setProjectToEdit] = useState(null);

    useEffect(() => {
        if (user) {
            if (user.isAdmin) {
                navigate('/admin');
            } else {
                fetchUserProjects();
            }
        }
    }, [user, navigate]);

    const fetchUserProjects = async () => {
        try {
            const { data } = await axios.get(`/api/projects/user/${user._id}`);
            setProjects(data);
        } catch (error) {
            console.error('Error fetching projects:', error);
            toast.error('Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteProject = async () => {
        if (!projectToDelete) return;

        try {
            await axios.delete(`/api/projects/${projectToDelete}`);
            toast.success('Project deleted successfully');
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
        setProjects(prev => prev.map(p => p._id === updatedProject._id ? updatedProject : p));
        setIsEditingProject(false);
        setProjectToEdit(null);
    };

    if (loading) return <MyProjectsSkeleton />;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen bg-gray-50 pb-26 md:pb-4"
        >
            <div className="w-full px-4 md:px-4 py-6">
                <PageHeader
                    title="My Projects"
                    subtitle="Manage and update your shared projects."
                    action={
                        <Link
                            to="/create-project"
                            className="hidden sm:flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-all shadow-md hover:shadow-lg"
                        >
                            <FiPlus size={16} />
                            <span>New Project</span>
                        </Link>
                    }
                />

                {projects.length > 0 ? (
                    <div className="flex flex-col gap-4">
                        {projects.map((project) => {
                            const ownerId = project.user?._id || project.user;
                            const isCollaborated = ownerId && user._id && ownerId.toString() !== user._id.toString();
                            const canEdit = ownerId && user._id && ownerId.toString() === user._id.toString();

                            return (
                                <ProjectBar
                                    key={project._id}
                                    project={project}
                                    showAuthor={false}
                                    allowEdit={canEdit}
                                    onDelete={openDeleteModal}
                                    onEdit={openEditModal}
                                    collaborated={isCollaborated}
                                />
                            );
                        })}
                    </div>

                ) : (
                    <div className="text-center py-20 bg-gray-50 rounded-xl border border-gray-100 border-dashed">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                            <FiLayers size={32} className="text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No projects yet</h3>
                        <p className="text-gray-500 mb-4 max-w-sm mx-auto">
                            You haven't shared any projects with the community yet. Start building your portfolio today!
                        </p>
                        <Link
                            to="/create-project"
                            className="inline-flex items-center gap-2 bg-primary text-white px-4 py-3 rounded-xl font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/20 hover:-translate-y-0.5"
                        >
                            <FiPlus size={20} />
                            <span>Create Your First Project</span>
                        </Link>
                    </div>
                )
                }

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
            </div>
        </motion.div>
    );
};

export default MyProjects;
