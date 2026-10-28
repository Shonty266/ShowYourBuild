import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, PieChart, Pie, Cell, Legend,
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    LineChart, Line
} from 'recharts';
import { FiUsers, FiLayout, FiTrendingUp, FiActivity, FiExternalLink, FiArrowRight, FiEye } from 'react-icons/fi';
import Loader from '../components/Loader';
import SEO from '../components/SEO';
import PageHeader from '../components/PageHeader';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

// --- Color Palettes ---

// Palette 1: Cool Pastels (Teal, Blue, Indigo, Violet) - Used for Professions
const COLORS_PROFESSION = ['#99F6E4', '#7DD3FC', '#A5B4FC', '#C4B5FD', '#F0ABFC', '#FDA4AF'];

// Palette 2: Warm Pastels (Orange, Amber, Yellow, Lime) - Used for Goals
const COLORS_GOALS = ['#FCA5A5', '#FDBA74', '#FDE047', '#BEF264', '#6EE7B7', '#67E8F9'];

// Consistent Tooltip Style
const TOOLTIP_STYLE = {
    backgroundColor: '#fff',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    padding: '8px 12px',
    fontWeight: '500',
    fontSize: '12px',
};

const AdminDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalProjects: 0,
        userGrowth: [],
        activeUsers: 0,
        recentUsers: [],
        topProjects: [],
        professionDistribution: [],
        goalDistribution: [],
        verifiedCount: 0,
        adminCount: 0,
        typeDistribution: [],
        sourceDistribution: [],
        growthRate: 0
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const processChartData = (users, projects) => {
        const days = 7;
        const data = [];
        const now = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(now.getDate() - i);
            const shortDay = d.toLocaleDateString('en-US', { weekday: 'short' });
            const dateString = d.toLocaleDateString();

            const userCount = users.filter(u => new Date(u.createdAt).toLocaleDateString() === dateString).length;
            const projectCount = projects.filter(p => new Date(p.createdAt).toLocaleDateString() === dateString).length;

            data.push({
                name: shortDay,
                users: userCount,
                projects: projectCount
            });
        }
        return data;
    };

    const getDistribution = (data, field) => {
        const counts = {};
        data.forEach(item => {
            const value = item[field] || 'Unspecified';
            counts[value] = (counts[value] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    };

    const fetchStats = async () => {
        try {
            const [usersRes, projectsRes] = await Promise.all([
                axios.get('/auth/users'),
                axios.get('/api/projects')
            ]);

            const users = usersRes.data;
            const projects = projectsRes.data;
            const chartData = processChartData(users, projects);

            const recentUsers = [...users].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
            const topProjects = [...projects].sort((a, b) => ((b.views || 0) + (b.likes?.length || 0)) - ((a.views || 0) + (a.likes?.length || 0))).slice(0, 5);

            setStats({
                totalUsers: users.length,
                totalProjects: projects.length,
                userGrowth: chartData,
                activeUsers: users.length,
                recentUsers,
                topProjects,
                professionDistribution: getDistribution(users, 'profession'),
                goalDistribution: getDistribution(users, 'goal'),
                typeDistribution: getDistribution(projects, 'type'),
                sourceDistribution: getDistribution(users, 'provider').map(item => ({
                    ...item,
                    value: parseFloat(((item.value / users.length) * 100).toFixed(1)),
                    count: item.value
                })),
                verifiedCount: users.filter(u => u.isVerified).length,
                adminCount: users.filter(u => u.isAdmin).length,
                growthRate: (() => {
                    const now = new Date();
                    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    const newUsersCount = users.filter(u => new Date(u.createdAt) > oneWeekAgo).length;
                    const existingUsersCount = users.length - newUsersCount;
                    return existingUsersCount === 0
                        ? (newUsersCount > 0 ? 100 : 0)
                        : ((newUsersCount / existingUsersCount) * 100).toFixed(1);
                })()
            });
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch dashboard stats');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Loader />;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="p-4 md:p-4 w-full min-h-screen bg-gray-50/50"
        >
            <SEO title="Admin Dashboard" description="Overview of platform performance" />

            <PageHeader
                title="Dashboard"
                subtitle="Welcome back! Here's an overview of your platform's performance."
            />

            {/* Stats Cards Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Total Users */}
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <FiUsers size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total Users</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.totalUsers}</h3>
                    </div>
                </div>

                {/* Total Projects */}
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-purple-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                        <FiLayout size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Total Projects</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.totalProjects}</h3>
                    </div>
                </div>

                {/* Active Users */}
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-emerald-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                        <FiActivity size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Active Now</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.activeUsers}</h3>
                    </div>
                </div>

                {/* Growth Rate */}
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:-translate-y-1 hover:border-orange-200 transition-all duration-300 cursor-pointer">
                    <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                        <FiTrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Growth Rate</p>
                        <h3 className="text-2xl font-bold text-gray-900">
                            {Number(stats.growthRate) > 0 ? '+' : ''}{stats.growthRate}%
                        </h3>
                    </div>
                </div>
            </div>

            {/* Row 1: Main Charts (Growth & Demographics) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">

                {/* User Growth (Area Chart) - Spans 2 Columns */}
                <div className="lg:col-span-2 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">User Growth</h3>
                            <p className="text-sm text-gray-500">New signups over the last 7 days</p>
                        </div>
                        <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-3 py-1 rounded-full border border-blue-100">
                            +5% Increase
                        </span>
                    </div>
                    <div className="h-64 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={300}>
                            <BarChart data={stats.userGrowth}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12, dy: 10 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <Tooltip cursor={{ fill: '#f9fafb' }} contentStyle={TOOLTIP_STYLE} />
                                <Bar dataKey="users" fill="#93C5FD" radius={[6, 6, 0, 0]} barSize={32} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Signup Source</h3>
                            <p className="text-sm text-gray-500">How users joined</p>
                        </div>
                    </div>
                    <div className="h-64 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={300}>
                            <BarChart data={stats.sourceDistribution} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f3f4f6" />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#4b5563', fontSize: 12, fontWeight: 500 }} width={80} />
                                <Tooltip cursor={{ fill: '#f9fafb' }} contentStyle={TOOLTIP_STYLE} formatter={(value) => `${value}%`} />
                                <Bar dataKey="value" fill="#6EE7B7" radius={[0, 4, 4, 0]} barSize={28} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>


            </div>

            {/* Row 2: Secondary Charts (Activity & Goals) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">

                {/* Project Uploads (Bar Chart) */}
                <div className="bg-white lg:col-span-2 p-4 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Projects</h3>
                            <p className="text-sm text-gray-500">Uploads this week</p>
                        </div>
                    </div>
                    <div className="h-64 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={300}>
                            <AreaChart data={stats.userGrowth}>
                                <defs>
                                    <linearGradient id="colorProjects" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#C4B5FD" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#C4B5FD" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12, dy: 10 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <Tooltip cursor={{ stroke: '#f3f4f6', strokeWidth: 2 }} contentStyle={TOOLTIP_STYLE} />
                                <Area
                                    type="monotone"
                                    dataKey="projects"
                                    stroke="#8B5CF6"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorProjects)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white lg:col-span-1 p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col">
                    <div className=" mb-4">
                        <h3 className="text-lg font-bold text-gray-900">Project Types</h3>
                        <p className="text-sm text-gray-500">Distribution of project categories</p>
                    </div>
                    <div className="flex-1 h-64 w-full min-w-0 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={300}>
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={stats.typeDistribution}>
                                <PolarGrid stroke="#e5e7eb" />
                                <PolarAngleAxis
                                    dataKey="name"
                                    tick={{ fill: '#6b7280', fontSize: 11 }}
                                />
                                <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                                <Radar
                                    name="Projects"
                                    dataKey="value"
                                    stroke="#F9A8D4"
                                    strokeWidth={2}
                                    fill="#F9A8D4"
                                    fillOpacity={0.5}
                                />
                                <Tooltip contentStyle={TOOLTIP_STYLE} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Signup Source (Bar Chart) */}

            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">

                {/* User Goals (Donut Chart) - Spans 2 Columns */}
                <div className="lg:col-span-1 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">User Goals</h3>
                            <p className="text-sm text-gray-500">What drives your users?</p>
                        </div>
                    </div>
                    <div className="h-64 w-full min-w-0 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={300}>
                            <PieChart>
                                <Pie
                                    data={stats.goalDistribution}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    stroke="none"
                                >
                                    {stats.goalDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS_GOALS[index % COLORS_GOALS.length]} strokeWidth={0} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={false} />
                                <Legend
                                    verticalAlign="bottom"
                                    height={36}
                                    iconType="circle"
                                    wrapperStyle={{ fontSize: '12px', color: '#6b7280' }}
                                    formatter={(value) => <span className="text-gray-600 font-medium ml-1">{value}</span>}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Project Types (Radar Chart) - Spans 1 Column */}



                {/* Professions (Pie Chart) - Spans 1 Column */}
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                    <div className="mb-4">
                        <h3 className="text-lg font-bold text-gray-900">Professions</h3>
                        <p className="text-sm text-gray-500">User roles distribution</p>
                    </div>
                    <div className="h-64 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={300}>
                            <PieChart>
                                <Pie
                                    data={stats.professionDistribution}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={4}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {stats.professionDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS_PROFESSION[index % COLORS_PROFESSION.length]} strokeWidth={0} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={false} />
                                <Legend
                                    verticalAlign="bottom"
                                    height={36}
                                    iconType="circle"
                                    wrapperStyle={{ fontSize: '12px', color: '#6b7280' }}
                                    formatter={(value) => <span className="text-gray-600 font-medium ml-1">{value}</span>}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
            {/* Row 3: Data Lists */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-26 lg:mb-4">

                {/* Recent Signups List */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Recent Signups</h3>
                            <p className="text-sm text-gray-500">Newest community members</p>
                        </div>
                        <Link
                            to="/admin/users"
                            className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors px-4 py-2 bg-primary/5 rounded-xl"
                        >
                            View All <FiArrowRight />
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {stats.recentUsers?.map((user) => (
                            <div key={user._id} className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm border border-indigo-100 overflow-hidden">
                                        {user.avatar ? (
                                            <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                                        ) : (
                                            user.username?.charAt(0) || 'U'
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{user.username}</p>
                                        <p className="text-xs text-gray-500">{user.email}</p>
                                    </div>
                                </div>
                                <span className="text-xs font-semibold bg-green-50 text-green-700 px-2.5 py-1 rounded-xl border border-green-100">
                                    New
                                </span>
                            </div>
                        ))}
                        {stats.recentUsers?.length === 0 && (
                            <div className="p-4 text-center text-gray-500 text-sm">No recent users found.</div>
                        )}
                    </div>
                </div>

                {/* Top Projects List */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Top Projects</h3>
                            <p className="text-sm text-gray-500">Most popular builds</p>
                        </div>
                        <Link
                            to="/admin/projects"
                            className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors px-4 py-2 bg-primary/5 rounded-xl"
                        >
                            View All <FiArrowRight />
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {stats.topProjects?.map((project, index) => (
                            <div key={project._id} className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-lg shadow-sm border ${index === 0 ? 'bg-yellow-100 border-yellow-200 text-yellow-600' :
                                        index === 1 ? 'bg-gray-100 border-gray-200 text-gray-600' :
                                            index === 2 ? 'bg-orange-100 border-orange-200 text-orange-600' :
                                                'bg-blue-50 border-blue-100 text-blue-500 text-sm font-semibold'
                                        }`}>
                                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-gray-900 truncate max-w-[180px]">{project.title}</p>
                                        <p className="text-xs text-gray-500 truncate">by {project.user?.username || 'Unknown'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 text-right">
                                    <div>
                                        <p className="text-xs font-bold text-gray-900">{project.views || 0} views</p>
                                        <p className="text-xs text-gray-500">{project.likes?.length || 0} likes</p>
                                    </div>
                                    {project._id && (
                                        <Link
                                            to={`/explore/${project._id}`}
                                            className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                                        >
                                            <FiEye size={16} />
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ))}
                        {stats.topProjects?.length === 0 && (
                            <div className="p-4 text-center text-gray-500 text-sm">No projects yet.</div>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default AdminDashboard;