import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import ProjectBar from '../components/ProjectBar';
import { FiPlus, FiLayers } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

const MyProjects = () => {
    const { user } = useAuth();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchUserProjects();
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
            setLoading(false);
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <PageHeader
                title="My Projects"
                subtitle="Manage and update your shared projects."
                action={
                    <Link
                        to="/create-project"
                        className="hidden sm:flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-all shadow-md hover:shadow-lg"
                    >
                        <FiPlus size={16} />
                        <span>New Project</span>
                    </Link>
                }
            />

            {projects.length > 0 ? (
                <div className="flex flex-col gap-4">
                    {projects.map((project) => (
                        <ProjectBar
                            key={project._id}
                            project={project}
                            showAuthor={false}
                            allowEdit={true}
                        />
                    ))}
                </div>

            ) : (
                <div className="text-center py-20 bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <FiLayers size={32} className="text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No projects yet</h3>
                    <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                        You haven't shared any projects with the community yet. Start building your portfolio today!
                    </p>
                    <Link
                        to="/create-project"
                        className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-all shadow-lg shadow-primary/20 hover:-translate-y-0.5"
                    >
                        <FiPlus size={20} />
                        <span>Create Your First Project</span>
                    </Link>
                </div>
            )
            }
        </div >
    );
};

export default MyProjects;
