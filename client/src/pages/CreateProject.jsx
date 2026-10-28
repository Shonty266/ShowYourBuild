import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUploadCloud, FiX, FiPlus, FiCpu, FiLoader, FiArrowLeft, FiArrowRight, FiUsers, FiSearch, FiBriefcase, FiCheck, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Loader from '../components/Loader';
import CustomSelect from '../components/CustomSelect';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import { motion, AnimatePresence, Reorder } from 'framer-motion';

const CreateProjectSkeleton = () => (
    <div className="w-full px-4 md:px-4 py-6 animate-pulse">
        {/* Header Skeleton */}
        <div className="h-10 bg-gray-200 rounded-md w-1/3 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-10"></div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Column Skeleton */}
            <div className="lg:col-span-5 space-y-4">
                <div className="h-64 bg-gray-200 rounded-md border-2 border-dashed border-gray-100"></div>
                <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-20 bg-gray-100 rounded-md"></div>
                    ))}
                </div>
            </div>

            {/* Right Column Skeleton */}
            <div className="lg:col-span-7 space-y-4">
                <div className="bg-white p-4 rounded-md border border-gray-100 space-y-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                            <div className="h-10 bg-gray-50 rounded-md w-full"></div>
                        </div>
                    ))}
                    <div className="flex gap-4 pt-4">
                        <div className="h-12 bg-gray-200 rounded-md w-32"></div>
                        <div className="h-12 bg-gray-200 rounded-md w-32 ml-auto"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const CreateProject = () => {

    const [projects, setProjects] = useState([]);

    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const { data } = await axios.get('/api/projects');
                setProjects(data);
            } catch (error) {
                console.error('Error fetching projects:', error);
            } finally {
                setInitialLoading(false);
            }
        };
        fetchProjects();
    }, []);

    // Extract all unique tech stack from projects
    const SUGGESTED_SKILLS = useMemo(() => {
        const techs = new Set();
        const defaultSkills = [
            'React', 'Node.js', 'Python', 'TypeScript', 'MongoDB', 'PostgreSQL', 'Tailwind',
            'Photoshop', 'Illustrator', 'Figma', 'Lightroom', 'Premiere Pro', 'After Effects', 'DaVinci Resolve',
            'AutoCAD', 'SketchUp', 'Revit', 'V-Ray', '3ds Max', 'Blender', 'Rhino',
            'SEO', 'Google Ads', 'Meta Ads', 'Copywriting', 'Social Media',
            'Arduino', 'Raspberry Pi', 'Soldering', 'PCB Design',
            'Creative Writing', 'Blogging', 'Photography', 'Videography', 'Portraiture', 'Color Grading', 'Cooking', 'Baking'
        ];

        projects.forEach(project => {
            project.skills?.forEach(skill => techs.add(skill));
        });

        // Merge defaults with project skills
        const combined = new Set([...defaultSkills, ...Array.from(techs)]);
        return Array.from(combined).sort();
    }, [projects]);

    // Extract all unique tags from projects
    const SUGGESTED_TAGS = useMemo(() => {
        const tags = new Set();
        const defaultTags = [
            'Web App', 'Mobile App', 'AI/ML', 'SaaS', 'E-commerce',
            'UI/UX Design', 'Logo Design', 'Illustration', 'Motion Graphics', 'Photography', 'Videography', 'Cinematography',
            'Home Decor', 'Renovation', 'Commercial Space', 'Sustainable Design', 'Landscape',
            'Digital Marketing', 'Content Strategy', 'Growth Hacking', 'Campaign',
            'Hardware Build', 'IoT', 'DIY', 'Robotics', 'Crafts', 'Recipes', 'Culinary',
            'Short Story', 'Technical Writing', 'Poetry', 'Research'
        ];

        projects.forEach(project => {
            project.tags?.forEach(tag => tags.add(tag));
        });

        // Merge defaults with project tags
        const combined = new Set([...defaultTags, ...Array.from(tags)]);
        return Array.from(combined).sort();
    }, [projects]);

    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        summary: '',
        type: '',
        stage: 'MVP',
        liveLink: '',
        githubLink: '',
        tags: [],
        skills: [],
        images: [],
        teammates: []
    });
    const [teammateSearch, setTeammateSearch] = useState('');
    const [teammateSearchResults, setTeammateSearchResults] = useState([]);
    const [isSearchingTeammates, setIsSearchingTeammates] = useState(false);
    const [tagInput, setTagInput] = useState('');
    const [skillInput, setSkillInput] = useState('');
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [loading, setLoading] = useState(false);
    const [isTagInputFocused, setIsTagInputFocused] = useState(false);
    const [isSkillInputFocused, setIsSkillInputFocused] = useState(false);

    // AI Generation State
    const [showAiPrompt, setShowAiPrompt] = useState(false);
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const [summaryLoading, setSummaryLoading] = useState(false);
    const [detectLoading, setDetectLoading] = useState(false);

    const handleAutoDetect = async () => {
        if (!formData.description.trim() && !formData.title.trim()) {
            toast.error('Please enter a project title or description first');
            return;
        }
        setDetectLoading(true);
        try {
            const { data } = await axios.post('/api/ai/extract-metadata', {
                title: formData.title,
                description: formData.description
            }, { withCredentials: true });

            setFormData(prev => {
                const existingSkills = new Set(prev.skills.map(s => s.toLowerCase()));
                const mergedSkills = [...prev.skills];
                (data.skills || []).forEach(s => {
                    if (!existingSkills.has(s.toLowerCase())) {
                        existingSkills.add(s.toLowerCase());
                        mergedSkills.push(s);
                    }
                });

                const existingTags = new Set(prev.tags.map(t => t.toLowerCase()));
                const mergedTags = [...prev.tags];
                (data.tags || []).forEach(t => {
                    if (!existingTags.has(t.toLowerCase())) {
                        existingTags.add(t.toLowerCase());
                        mergedTags.push(t);
                    }
                });

                return {
                    ...prev,
                    skills: mergedSkills,
                    tags: mergedTags,
                    type: data.type || prev.type || 'Other',
                    stage: data.stage || prev.stage || 'MVP'
                };
            });

            setErrors(prev => ({
                ...prev,
                skills: null,
                tags: null,
                type: null
            }));

            toast.success('Tech stack, category & tags auto-detected!');
        } catch (error) {
            console.error('Auto-detection error:', error);
            toast.error(error.response?.data?.message || 'Failed to auto-detect metadata');
        } finally {
            setDetectLoading(false);
        }
    };

    const handleGenerateSummary = async () => {
        if (!formData.description.trim()) {
            toast.error('Please enter a description first to generate a summary');
            return;
        }
        setSummaryLoading(true);
        try {
            const { data } = await axios.post('/api/projects/generate-summary', {
                prompt: formData.description
            }, { withCredentials: true });

            setFormData(prev => ({ ...prev, summary: data.summary }));
            toast.success('2-sentence summary generated!');
        } catch (error) {
            console.error('Failed to generate summary:', error);
            toast.error(error.response?.data?.message || 'Failed to generate summary');
        } finally {
            setSummaryLoading(false);
        }
    };

    const onDrop = useCallback(acceptedFiles => {
        setFormData(prev => ({
            ...prev,
            images: [...prev.images, ...acceptedFiles]
        }));
        // Clear error if images are added
        if (acceptedFiles.length > 0) {
            setErrors(prev => ({ ...prev, images: null }));
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.png', '.jpg', '.webp']
        },
        maxSize: 5242880 // 5MB
    });

    const removeImage = (index) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error on change
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
        validateField(name, formData[name]);
    };

    const isFormValid = () => {
        return formData.title.trim() !== '' &&
            formData.description.trim() !== '' &&
            formData.type !== '' &&
            formData.images.length > 0;
    };

    const addTag = () => {
        const tag = tagInput.trim();
        if (tag && !formData.tags.includes(tag)) {
            const newTags = [...formData.tags, tag];
            setFormData(prev => ({ ...prev, tags: newTags }));
            setTagInput('');
            if (newTags.length >= 2) {
                setErrors(prev => ({ ...prev, tags: null }));
            }
        }
    };

    const handleTagKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addTag();
        }
    };

    const moveImage = (index, direction) => {
        const newImages = [...formData.images];
        const newIndex = direction === 'left' ? index - 1 : index + 1;
        if (newIndex >= 0 && newIndex < newImages.length) {
            [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
            setFormData(prev => ({ ...prev, images: newImages }));
        }
    };

    const handleReorderImages = (newOrder) => {
        setFormData(prev => ({ ...prev, images: newOrder }));
    };

    const removeTag = (tagToRemove) => {
        const newTags = formData.tags.filter(tag => tag !== tagToRemove);
        setFormData(prev => ({ ...prev, tags: newTags }));
        if (newTags.length < 2 && touched.tags) {
            setErrors(prev => ({ ...prev, tags: 'At least two tags are required.' }));
        }
    };

    const addSkill = () => {
        const skill = skillInput.trim();
        if (skill && !formData.skills.includes(skill)) {
            setFormData(prev => ({ ...prev, skills: [...prev.skills, skill] }));
            setSkillInput('');
        }
    };

    const handleSkillKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addSkill();
        }
    };

    const removeSkill = (skillToRemove) => {
        setFormData(prev => ({
            ...prev,
            skills: formData.skills.filter(skill => skill !== skillToRemove)
        }));
    };

    const handleTeammateSearch = async (query) => {
        setTeammateSearch(query);
        if (query.length < 2) {
            setTeammateSearchResults([]);
            return;
        }

        setIsSearchingTeammates(true);
        try {
            const { data } = await axios.get(`/auth/search?q=${query}`);
            setTeammateSearchResults(data);
        } catch (error) {
            console.error('Teammate search error:', error);
        } finally {
            setIsSearchingTeammates(false);
        }
    };

    const addTeammate = (user) => {
        if (formData.teammates.find(t => t.user._id === user._id)) {
            toast.error('User already added as teammate');
            return;
        }
        setFormData(prev => ({
            ...prev,
            teammates: [...prev.teammates, { user, role: 'Collaborator' }]
        }));
        setTeammateSearch('');
        setTeammateSearchResults([]);
    };

    const removeTeammate = (userId) => {
        setFormData(prev => ({
            ...prev,
            teammates: prev.teammates.filter(t => t.user._id !== userId)
        }));
    };

    const validateField = (name, value) => {
        let error = null;
        switch (name) {
            case 'title':
                if (!value.trim()) error = 'Project title is required.';
                break;
            case 'description':
                if (!value.trim()) error = 'Description is required.';
                break;
            case 'type':
                if (!value || value === 'Select Sector') error = 'Please select a project sector.';
                break;
            default:
                break;
        }
        setErrors(prev => ({ ...prev, [name]: error }));
        return error;
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.title.trim()) newErrors.title = 'Project title is required.';
        if (!formData.description.trim()) newErrors.description = 'Description is required.';
        if (!formData.type) newErrors.type = 'Please select a project sector.';
        if (formData.tags.length < 2) newErrors.tags = 'At least two tags are required.';
        if (formData.images.length === 0) newErrors.images = 'At least one project image is required.';

        setErrors(newErrors);
        setTouched({
            title: true,
            description: true,
            type: true,
            tags: true,
            images: true
        });

        return Object.keys(newErrors).length === 0;
    };

    const handleAiGenerate = async (e) => {
        if (e) e.preventDefault();
        if (!aiPrompt.trim()) return;

        setAiLoading(true);
        try {
            // Using withCredentials true if needed, though usually axios defaults are set globally
            const response = await axios.post('/api/ai/generate-description',
                { prompt: aiPrompt },
                { withCredentials: true }
            );

            setFormData(prev => ({
                ...prev,
                description: response.data.description
            }));

            // Should also clear error for description if it exists
            setErrors(prev => ({ ...prev, description: null }));

            setShowAiPrompt(false);
            setAiPrompt('');
            toast.success('Description generated successfully!');
        } catch (error) {
            console.error('AI Generation Error:', error);
            const msg = error.response?.data?.message || 'Failed to generate description';
            toast.error(msg);
        } finally {
            setAiLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (validateForm()) {
            setLoading(true);

            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            if (formData.summary) {
                data.append('summary', formData.summary);
            }
            data.append('type', formData.type);
            data.append('stage', formData.stage || 'MVP');
            data.append('liveLink', formData.liveLink);
            data.append('githubLink', formData.githubLink);
            data.append('tags', JSON.stringify(formData.tags));
            data.append('skills', JSON.stringify(formData.skills));
            data.append('teammates', JSON.stringify(formData.teammates.map(t => ({
                user: t.user._id,
                role: t.role
            }))));

            // Append images
            formData.images.forEach((image) => {
                data.append('images', image);
            });

            try {
                const response = await axios.post('/api/projects', data, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });

                toast.success('Project created successfully!');
                navigate('/profile');
            } catch (error) {
                console.error('Error creating project:', error);
                toast.error(error.response?.data?.message || 'Failed to create project');
            } finally {
                setLoading(false);
            }
        } else {
            toast.error('Please fill all the required fields in the form.');
        }
    };

    if (initialLoading) return <CreateProjectSkeleton />;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen bg-gray-50 pb-26 md:pb-12"
        >
            <div className="w-full px-4 md:px-4 py-6">
                <PageHeader
                    title="Create Project"
                    subtitle="Share your latest build with the community."
                    action={
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                disabled={loading}
                                className="px-4 py-2 rounded-md text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors h-10 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="create-project-form"
                                disabled={loading}
                                className="bg-primary text-white px-4 py-2 rounded-md text-xs font-semibold hover:opacity-90 transition-all h-10 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading && <FiLoader className="animate-spin text-sm" />}
                                {loading ? 'Creating...' : 'Create Project'}
                            </button>
                        </div>
                    }
                />

                <form id="create-project-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Left Column - Images */}
                    <div className="lg:col-span-5 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Project Images <span className="text-red-500">*</span>
                            </label>
                            <div
                                {...getRootProps()}
                                className={`border-2 border-dashed rounded-md p-4 lg:p-12 text-center cursor-pointer transition-colors  aspect-[4/3] flex flex-col items-center justify-center ${errors.images
                                    ? 'border-red-300 bg-red-50'
                                    : isDragActive ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                    }`}
                            >
                                <input {...getInputProps()} />
                                <div className="flex flex-col items-center gap-3">
                                    <div className={`p-3 rounded-full ${errors.images ? 'bg-red-100 text-red-500' : 'bg-gray-100 text-gray-500'}`}>
                                        <FiUploadCloud size={24} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Click to upload or drag</p>
                                        <p className="text-xs text-gray-500 mt-1">SVG, PNG, JPG (max. 5MB)</p>
                                    </div>
                                </div>
                            </div>
                            {errors.images && (
                                <p className="mt-1 text-sm text-red-500">{errors.images}</p>
                            )}
                        </div>

                        {/* Image Previews */}
                        {formData.images.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-xs text-gray-500 italic">Drag images to reorder</p>
                                <Reorder.Group
                                    axis="x"
                                    values={formData.images}
                                    onReorder={handleReorderImages}
                                    className="flex flex-wrap gap-2"
                                >
                                    {formData.images.map((file, index) => (
                                        <Reorder.Item
                                            key={file.name + file.size + index}
                                            value={file}
                                            className="relative group aspect-video w-[calc(33.333%-0.5rem)] bg-gray-100 rounded-md overflow-hidden border border-gray-200 cursor-grab active:cursor-grabbing"
                                        >
                                            <img
                                                src={URL.createObjectURL(file)}
                                                alt={`Preview ${index}`}
                                                className="w-full h-full object-cover pointer-events-none"
                                            />
                                            <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 p-0.5 rounded-full backdrop-blur-sm">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeImage(index);
                                                    }}
                                                    className="p-1 text-white hover:text-red-400"
                                                    title="Remove Image"
                                                >
                                                    <FiX size={12} />
                                                </button>
                                            </div>
                                            {index === 0 && (
                                                <div className="absolute bottom-0 left-0 right-0 bg-primary/80 text-white text-[10px] py-0.5 text-center font-bold">
                                                    Main Preview
                                                </div>
                                            )}
                                        </Reorder.Item>
                                    ))}
                                </Reorder.Group>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Form Fields */}
                    <div className="lg:col-span-7 space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                                    Project Title <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    onBlur={handleBlur}
                                    className={`w-full px-4 py-2 rounded-md border bg-white focus:ring-2 outline-none transition-all ${errors.title && touched.title
                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                                        : 'border-gray-300 focus:border-primary focus:ring-primary/20'
                                        }`}
                                    placeholder="Enter project title"
                                />
                                {errors.title && touched.title && (
                                    <p className="mt-1 text-sm text-red-500">{errors.title}</p>
                                )}
                            </div>

                            <div className="md:col-span-1">
                                <CustomSelect
                                    label="Project Sector"
                                    required
                                    name="type"
                                    value={formData.type}
                                    options={['Finance', 'Productivity', 'Education', 'Health', 'Entertainment', 'Social', 'E-commerce', 'Developer Tools', 'Design', 'Graphic Design', 'UI/UX Design', 'Illustration', 'Animation', 'Game Development', 'Software', 'Hardware', 'AI/ML', 'Robotics', 'IoT', 'Architecture', 'Interior Design', 'Fashion', 'Art', 'Photography', 'Videography', 'Music', 'Writing', 'Marketing', 'Content Creation', 'Branding', 'Culinary', 'Lifestyle', 'Engineering', 'Crafts', 'Other']}
                                    onChange={(e) => {
                                        handleInputChange(e);
                                        setTouched(prev => ({ ...prev, type: true }));
                                        validateField('type', e.target.value);
                                    }}
                                    error={touched.type && errors.type}
                                />
                                {touched.type && errors.type && (
                                    <p className="mt-1 text-sm text-red-500">{errors.type}</p>
                                )}
                            </div>

                            <div className="md:col-span-1">
                                <CustomSelect
                                    label="Project Stage"
                                    name="stage"
                                    value={formData.stage || 'MVP'}
                                    options={['Prototype', 'MVP', 'Beta', 'Production']}
                                    onChange={(e) => {
                                        setFormData(prev => ({ ...prev, stage: e.target.value }));
                                    }}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                                    Description <span className="text-red-500">*</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowAiPrompt(!showAiPrompt)}
                                    className="text-xs flex items-center gap-1 text-primary/90 hover:text-primary font-medium transition-colors"
                                >
                                    <FiCpu /> {showAiPrompt ? 'Cancel AI' : 'Generate with AI'}
                                </button>
                            </div>

                            <AnimatePresence>
                                {showAiPrompt && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                                        animate={{ opacity: 1, height: 'auto', marginBottom: 12 }}
                                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                                        style={{ overflow: 'hidden' }}
                                        transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                                        className="bg-gray-50 rounded-md border border-gray-200"
                                    >
                                        <div className="p-4">
                                            <label className="block text-xs font-semibold text-gray-700 mb-2">
                                                What is this project about? <span className="font-normal text-gray-500">(e.g. "A fitness tracker for gym junkies")</span>
                                            </label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={aiPrompt}
                                                    onChange={(e) => setAiPrompt(e.target.value)}
                                                    placeholder="Enter summary..."
                                                    className="flex-1 text-sm px-3 py-2 rounded-md border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                                    onKeyDown={(e) => e.key === 'Enter' && handleAiGenerate(e)}
                                                    autoFocus
                                                 />
                                                <button
                                                    type="button"
                                                    onClick={handleAiGenerate}
                                                    disabled={aiLoading || !aiPrompt.trim()}
                                                    className="bg-primary/80 hover:bg-primary/90 text-white text-xs px-4 py-2 rounded-md font-medium hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
                                                >
                                                    {aiLoading ? <FiLoader className="animate-spin text-base" /> : <><FiCpu className="text-base" /> Generate</>}
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            <textarea
                                id="description"
                                name="description"
                                rows="4"
                                value={formData.description}
                                onChange={handleInputChange}
                                onBlur={handleBlur}
                                className={`w-full px-4 py-2 rounded-md border bg-white focus:ring-2 outline-none transition-all custom-scrollbar resize-none ${errors.description && touched.description
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                                    : 'border-gray-300 focus:border-primary focus:ring-primary/20'
                                    }`}
                                placeholder="Enter description..."
                            />
                            {errors.description && touched.description && (
                                <p className="mt-1 text-sm text-red-500">{errors.description}</p>
                            )}

                            {/* AI Summary Preview & Generate */}
                            <div className="mt-3 p-3 bg-gray-50 rounded-md border border-gray-200">
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-800">
                                        <div className="w-1 h-3 bg-primary rounded-full"></div>
                                        <span>AI Build Summary</span>
                                        <span className="text-[10px] font-normal text-gray-400">(Shown on feed cards)</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleGenerateSummary}
                                        disabled={summaryLoading || !formData.description.trim()}
                                        className="text-[11px] font-medium px-2 py-1 rounded bg-white border border-gray-200 text-gray-700 hover:text-black hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 transition-all"
                                    >
                                        <FiRefreshCw size={11} className={summaryLoading ? "animate-spin text-primary" : "text-primary"} />
                                        {summaryLoading ? 'Summarizing...' : formData.summary ? 'Regenerate Summary' : 'Auto-Summarize'}
                                    </button>
                                </div>
                                <textarea
                                    id="summary"
                                    name="summary"
                                    rows="2"
                                    value={formData.summary}
                                    onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                                    placeholder="2-sentence summary (auto-generated or click Auto-Summarize above)..."
                                    className="w-full text-xs px-3 py-1.5 rounded border border-gray-200 bg-white focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all resize-none text-gray-700 placeholder:text-gray-400"
                                />
                            </div>
                        </div>

                        {/* Links */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="liveLink" className="block text-sm font-medium text-gray-700 mb-1">
                                    Live Demo / Portfolio Link
                                </label>
                                <input
                                    type="url"
                                    id="liveLink"
                                    name="liveLink"
                                    value={formData.liveLink}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    placeholder="Enter live or portfolio link"
                                />
                            </div>
                            <div>
                                <label htmlFor="githubLink" className="block text-sm font-medium text-gray-700 mb-1">
                                    Project Assets / Source
                                </label>
                                <input
                                    type="url"
                                    id="githubLink"
                                    name="githubLink"
                                    value={formData.githubLink}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    placeholder="Enter project or source link"
                                />
                            </div>
                        </div>

                        {/* Tags & Skills Header with Auto-Detect */}
                        <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <div className="w-1 h-3.5 bg-primary rounded-full"></div>
                                <span className="text-sm font-semibold text-gray-900">Tech Stack & Tags</span>
                            </div>
                            <button
                                type="button"
                                onClick={handleAutoDetect}
                                disabled={detectLoading || (!formData.description.trim() && !formData.title.trim())}
                                className="text-xs font-semibold px-2.5 py-1 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-all shadow-xs"
                                title="AI automatically detects your tech stack, tags, category, and stage from description"
                            >
                                <FiRefreshCw size={11} className={detectLoading ? "animate-spin text-primary" : "text-primary"} />
                                {detectLoading ? 'Detecting Stack...' : 'Auto-Detect Stack & Tags'}
                            </button>
                        </div>

                        {/* Tags & Skills */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="relative">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Tags <span className="text-red-500">*</span> <span className="text-xs text-gray-400 font-normal">(Min. 2)</span>
                                </label>
                                <div className={`w-full px-3 py-2 pr-10 rounded-md border focus-within:ring-2 transition-all bg-white min-h-[42px] flex flex-wrap gap-2 relative ${errors.tags
                                    ? 'border-red-500 focus-within:border-red-500 focus-within:ring-red-200'
                                    : 'border-gray-300 focus-within:border-primary focus-within:ring-primary/20'
                                    }`}>
                                    {formData.tags.map((tag, index) => (
                                        <span key={index} className="inline-flex items-center gap-1 px-2 bg-gray-100 text-gray-600 text-sm rounded-md">
                                            {tag}
                                            <button type="button" onClick={() => removeTag(tag)} className="hover:text-gray-600 text-gray-500">
                                                <FiX size={14} />
                                            </button>
                                        </span>
                                    ))}
                                    <input
                                        type="text"
                                        value={tagInput}
                                        onChange={(e) => setTagInput(e.target.value)}
                                        onKeyDown={handleTagKeyDown}
                                        onFocus={() => setIsTagInputFocused(true)}
                                        onBlur={() => setIsTagInputFocused(false)}
                                        enterKeyHint="enter"
                                        className="flex-1 bg-transparent outline-none min-w-[80px] text-sm"
                                        placeholder={formData.tags.length === 0 ? "Enter tag..." : ""}
                                    />

                                    <button
                                        type="button"
                                        onClick={addTag}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-primary hover:bg-gray-50 rounded-full transition-all"
                                    >
                                        <FiPlus size={18} />
                                    </button>
                                </div>
                                {errors.tags && (
                                    <p className="mt-1 text-sm text-red-500">{errors.tags}</p>
                                )}
                                <div className="mt-2 text-xs text-gray-500 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <p className="mb-1">Suggestions:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {SUGGESTED_TAGS.filter(t => !formData.tags.includes(t)).slice(0, 12).map(tag => (
                                            <button
                                                key={tag}
                                                type="button"
                                                onMouseDown={(e) => e.preventDefault()}
                                                onClick={() => {
                                                    if (!formData.tags.includes(tag)) {
                                                        const newTags = [...formData.tags, tag];
                                                        setFormData(prev => ({ ...prev, tags: newTags }));
                                                        if (newTags.length >= 2) setErrors(prev => ({ ...prev, tags: null }));
                                                        setTagInput('');
                                                    }
                                                }}
                                                className="px-2 py-1 bg-gray-100 hover:bg-gray-200 hover:text-gray-900 text-gray-700 rounded-md transition-colors"
                                            >
                                                + {tag}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                            </div>

                            <div className="relative">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Skills & Tools Used
                                </label>
                                <div className="w-full px-3 py-2 pr-10 rounded-md border border-gray-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all bg-white min-h-[42px] flex flex-wrap gap-2 relative">
                                    {formData.skills.map((skill, index) => (
                                        <span key={index} className="inline-flex items-center gap-1 px-2 py-1 bg-primary text-white text-sm rounded-md">
                                            {skill}
                                            <button type="button" onClick={() => removeSkill(skill)} className="hover:text-white/80">
                                                <FiX size={14} />
                                            </button>
                                        </span>
                                    ))}
                                    <input
                                        type="text"
                                        value={skillInput}
                                        onChange={(e) => setSkillInput(e.target.value)}
                                        onKeyDown={handleSkillKeyDown}
                                        onFocus={() => setIsSkillInputFocused(true)}
                                        onBlur={() => setIsSkillInputFocused(false)}
                                        enterKeyHint="enter"
                                        className="flex-1 bg-transparent outline-none min-w-[80px] text-sm"
                                        placeholder={formData.skills.length === 0 ? "Enter skill or tool..." : ""}
                                    />
                                    <button
                                        type="button"
                                        onClick={addSkill}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-primary hover:bg-gray-50 rounded-full transition-all"
                                    >
                                        <FiPlus size={18} />
                                    </button>
                                </div>
                                <div className="mt-2 text-xs text-gray-500 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <p className="mb-1">Popular Skills & Tools:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {SUGGESTED_SKILLS.filter(s => !formData.skills.includes(s)).slice(0, 10).map(skill => (
                                            <button
                                                key={skill}
                                                type="button"
                                                onMouseDown={(e) => e.preventDefault()}
                                                onClick={() => {
                                                    if (!formData.skills.includes(skill)) {
                                                        setFormData(prev => ({ ...prev, skills: [...prev.skills, skill] }));
                                                        setSkillInput('');
                                                    }
                                                }}
                                                className="px-2 py-1 bg-primary text-white hover:bg-primary/90 rounded-md transition-colors"
                                            >
                                                + {skill}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Teammates Section */}
                        <div className="pt-4 border-t border-gray-100">
                            <label className="block text-sm font-medium text-gray-700">
                                Collaboration
                            </label>
                            <p className="text-xs text-gray-500 mb-3">Tag teammates who built this with you.</p>

                            <div className="space-y-4">
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                        <FiSearch size={16} />
                                    </div>
                                    <input
                                        type="text"
                                        value={teammateSearch}
                                        onChange={(e) => handleTeammateSearch(e.target.value)}
                                        placeholder="Search by username or email..."
                                        className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                                    />
                                    {isSearchingTeammates && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            <FiLoader className="animate-spin text-primary" size={16} />
                                        </div>
                                    )}

                                    {/* Search Results Dropdown */}
                                    <AnimatePresence>
                                        {teammateSearchResults.length > 0 && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-md border border-gray-200 overflow-hidden"
                                            >
                                                {teammateSearchResults.map(u => (
                                                    <button
                                                        key={u._id}
                                                        type="button"
                                                        onClick={() => addTeammate(u)}
                                                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b last:border-0 border-gray-50"
                                                    >
                                                        <img
                                                            src={u.avatar || `https://ui-avatars.com/api/?name=${u.username}&background=random`}
                                                            alt={u.username}
                                                            className="w-8 h-8 rounded-full border border-gray-100"
                                                        />
                                                        <div className="text-left">
                                                            <div className="text-sm font-bold text-gray-900">{u.username}</div>
                                                            <div className="text-[10px] text-gray-500">{u.profession || 'Creator'}</div>
                                                        </div>
                                                        <FiPlus className="ml-auto text-primary" size={16} />
                                                    </button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {/* Active Teammates List */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {formData.teammates.map((teammate) => (
                                        <div key={teammate.user._id} className="p-3 rounded-md bg-white border border-gray-200 flex items-center gap-3 group animate-in zoom-in-95 duration-200">
                                            <img
                                                src={teammate.user.avatar || `https://ui-avatars.com/api/?name=${teammate.user.username}&background=random`}
                                                alt={teammate.user.username}
                                                className="w-10 h-10 rounded-full border-2 border-primary/10"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm font-bold text-gray-900 truncate">{teammate.user.username}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeTeammate(teammate.user._id)}
                                                        className="text-gray-400 hover:text-red-500 transition-colors"
                                                    >
                                                        <FiX size={14} />
                                                    </button>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <FiBriefcase className="text-primary" size={10} />
                                                    <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                                                        Collaborator
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {formData.teammates.length === 0 && !teammateSearch && (
                                        <div className="md:col-span-2 p-4 rounded-md border border-dashed border-gray-200 text-center">
                                            <p className="text-xs text-gray-400">No teammates added yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>
                </form>
            </div>
        </motion.div>
    );
};

export default CreateProject;
