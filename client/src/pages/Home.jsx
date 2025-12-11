import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiGithub, FiExternalLink } from 'react-icons/fi';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import ProjectBar from '../components/ProjectBar';
import Footer from '../components/Footer';

const Home = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showScrollTop, setShowScrollTop] = useState(false);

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

    // Scroll to top button visibility
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 400) {
                setShowScrollTop(true);
            } else {
                setShowScrollTop(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const [filter, setFilter] = useState('All');
    const filters = ['All', 'New', 'Trending'];

    const filteredProjects = [...projects].sort((a, b) => {
        if (filter === 'Trending') {
            // Sort by number of likes (descending)
            const likesA = a.likes ? a.likes.length : 0;
            const likesB = b.likes ? b.likes.length : 0;
            return likesB - likesA;
        }

        if (filter === 'New' || filter === 'All') {
            // Sort by creation date (newest first)
            return new Date(b.createdAt) - new Date(a.createdAt);
        }

        return 0;
    });

    if (loading) return <Loader />;

    return (
        <div className="min-h-screen bg-slate-50/50">
            {/* Hero Section */}
            <div className="relative border-b border-gray-200 bg-white overflow-hidden">
                {/* Grid Background */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white"></div>

                {/* Accent Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-3xl"></div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-16 md:pt-16 md:pb-16">
                    <div className="max-w-5xl mx-auto text-center">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 backdrop-blur-sm">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                            </span>
                            <span className="text-sm font-semibold text-primary">🚀 The community for students and developers</span>
                        </div>

                        {/* Main Heading */}
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-gray-900 tracking-tight leading-[1.05] mb-6">
                            Showcase your projects
                            <span className="block mt-2 bg-primary bg-clip-text text-transparent">
                                to the community.
                            </span>
                        </h1>

                        {/* Subheading */}
                        <p className="text-lg md:text-xl text-gray-600 mb-12 leading-relaxed max-w-3xl mx-auto font-medium">
                            Don't let your innovative ideas sit on your hard drive. Share your builds, get constructive reviews from peers, and improve your skills.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-10">
                            <a
                                href="/explore"
                                className="group px-8 py-4 bg-primary text-white rounded-full font-bold text-lg hover:opacity-90 transition-all shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 inline-flex items-center gap-2"
                            >
                                Explore Projects
                                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </a>
                            <a
                                href="/create-project"
                                className="px-8 py-4 bg-white text-gray-900 border-2 border-gray-200 rounded-full font-bold text-lg hover:border-primary/30 hover:bg-gray-50 transition-all shadow-sm hover:shadow-md inline-flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Share Your Work
                            </a>
                        </div>

                        {/* Stats */}

                    </div>
                </div>
            </div>



            {/* Features Grid */}


            <div className="py-10 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">How it works</h2>
                        <p className="text-gray-500 text-lg">Three simple steps to supercharge your development journey.</p>
                    </div>

                    <div className="relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden md:block absolute top-12 left-10 right-10 h-0.5 bg-gray-100 -z-10"></div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            {/* Step 1 */}
                            <div className="relative bg-white pt-4">
                                <div className="w-24 h-24 mx-auto bg-primary text-white rounded-2xl flex items-center justify-center text-3xl font-bold shadow-xl rotate-3 hover:rotate-6 transition-transform duration-300 mb-8">
                                    1
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">Build</h3>
                                <p className="text-gray-600 text-center leading-relaxed">
                                    Work on your class assignments, hackathon projects, or personal experiments. Any code you write counts.
                                </p>
                            </div>

                            {/* Step 2 */}
                            <div className="relative bg-white pt-4">
                                <div className="w-24 h-24 mx-auto bg-white border-2 border-primary text-primary rounded-2xl flex items-center justify-center text-3xl font-bold shadow-xl -rotate-3 hover:-rotate-6 transition-transform duration-300 mb-8">
                                    2
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">Share</h3>
                                <p className="text-gray-600 text-center leading-relaxed">
                                    Post your project with a GitHub link and live demo. Add tags to help others find your work.
                                </p>
                            </div>

                            {/* Step 3 */}
                            <div className="relative bg-white pt-4">
                                <div className="w-24 h-24 mx-auto bg-primary text-white rounded-2xl flex items-center justify-center text-3xl font-bold shadow-xl rotate-3 hover:rotate-6 transition-transform duration-300 mb-8">
                                    3
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">Improve</h3>
                                <p className="text-gray-600 text-center leading-relaxed">
                                    Receive code reviews, debugging tips, and feature suggestions from the global student and developer community.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Decorative Separator */}
            <div className="relative h-10 bg-white">
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary/20"></div>
                        <div className="w-2 h-2 rounded-full bg-primary/40"></div>
                        <div className="w-2 h-2 rounded-full bg-primary"></div>
                        <div className="w-2 h-2 rounded-full bg-primary/40"></div>
                        <div className="w-2 h-2 rounded-full bg-primary/20"></div>
                    </div>
                </div>
            </div>

            {/* How It Works Section */}
            <div className="py-10 bg-gray-50 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Why join the community?</h2>
                        <p className="text-gray-500 text-lg">Connect with students and developers, get feedback, and grow together.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Feature 1 */}
                        <div className="p-8 rounded-3xl bg-white border border-gray-100 hover:shadow-xl hover:shadow-gray-200/50 transition-all hover:-translate-y-1 text-center">
                            <div className="w-14 h-14 bg-gray-50 text-gray-900 rounded-2xl flex items-center justify-center mb-6 text-2xl font-bold mx-auto border border-gray-100">
                                💬
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Get Feedback</h3>
                            <p className="text-base text-gray-600 leading-relaxed">
                                Share your latest build and get honest, constructive feedback from other students and developers to improve your code.
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="p-8 rounded-3xl bg-white border border-gray-100 hover:shadow-xl hover:shadow-gray-200/50 transition-all hover:-translate-y-1 text-center">
                            <div className="w-14 h-14 bg-gray-50 text-gray-900 rounded-2xl flex items-center justify-center mb-6 text-2xl font-bold mx-auto border border-gray-100">
                                🤝
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Find Teammates</h3>
                            <p className="text-base text-gray-600 leading-relaxed">
                                Discover other students building cool things. Find partners for your next hackathon or final year project.
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="p-8 rounded-3xl bg-white border border-gray-100 hover:shadow-xl hover:shadow-gray-200/50 transition-all hover:-translate-y-1 text-center">
                            <div className="w-14 h-14 bg-gray-50 text-gray-900 rounded-2xl flex items-center justify-center mb-6 text-2xl font-bold mx-auto border border-gray-100">
                                💡
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Get Inspiration</h3>
                            <p className="text-base text-gray-600 leading-relaxed">
                                Stuck on an assignment? See how others solved similar problems and learn from their approaches.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom CTA */}
            <div className="py-24 bg-primary text-white text-center">
                <div className="max-w-3xl mx-auto px-6">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to share your work?</h2>
                    <p className="text-blue-100/80 text-lg mb-8">Join thousands of students and developers building, sharing, and learning together. It's free and takes less than a minute.</p>
                    <a href="/sign-up" className="inline-block px-10 py-4 bg-white text-primary rounded-full font-bold text-lg hover:bg-blue-50 transition-all transform hover:-translate-y-1">
                        Sign Up for Free
                    </a>
                </div>
            </div>

            {/* Scroll to Top Button */}
            <button
                onClick={scrollToTop}
                className={`fixed bottom-8 right-8 z-50 p-4 bg-primary text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16 pointer-events-none'
                    }`}
                aria-label="Scroll to top"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
            </button>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default Home;
