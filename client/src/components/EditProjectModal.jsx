import React, { useState, useEffect } from 'react';
import { FiX, FiUpload, FiTrash2, FiPlus, FiCpu, FiLoader, FiArrowLeft, FiArrowRight, FiUsers, FiSearch, FiBriefcase, FiCheck, FiRefreshCw } from 'react-icons/fi';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';
import CustomSelect from './CustomSelect';
import { motion, AnimatePresence, Reorder } from 'framer-motion';

const EditProjectModal = ({ project, onClose, onUpdate }) => {
    const [loading, setLoading] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [formData, setFormData] = useState({
        title: project.title || '',
        description: project.description || '',
        summary: project.summary || '',
        tags: project.tags || [],
        skills: project.skills || [],
        liveLink: project.liveLink || '',
        githubLink: project.githubLink || '',
        type: project.type || 'Other',
        stage: project.stage || 'MVP',
        teammates: project.teammates || []
    });
    const [teammateSearch, setTeammateSearch] = useState('');
    const [teammateSearchResults, setTeammateSearchResults] = useState([]);
    const [isSearchingTeammates, setIsSearchingTeammates] = useState(false);
    const [files, setFiles] = useState([]);
    const [existingImages, setExistingImages] = useState(project.images || []);
    const [tagInput, setTagInput] = useState('');
    const [skillInput, setSkillInput] = useState('');
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [wasValidated, setWasValidated] = useState(false);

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
            toast.error('Please enter a description first');
            return;
        }
        setSummaryLoading(true);
        try {
            const res = await axios.post('/api/projects/generate-summary', { prompt: formData.description }, {
                withCredentials: true
            });
            setFormData(prev => ({ ...prev, summary: res.data.summary }));
            toast.success('2-sentence summary generated!');
        } catch (error) {
            console.error('AI Summary Error:', error);
            toast.error(error.response?.data?.message || 'Failed to generate summary');
        } finally {
            setSummaryLoading(false);
        }
    };

    const SUGGESTED_TAGS = [
        'Web App', 'Mobile App', 'AI/ML', 'SaaS', 'E-commerce',
        'UI/UX Design', 'Logo Design', 'Illustration', 'Motion Graphics', 'Photography', 'Videography', 'Cinematography',
        'Home Decor', 'Renovation', 'Commercial Space', 'Sustainable Design', 'Landscape',
        'Digital Marketing', 'Content Strategy', 'Growth Hacking', 'Campaign',
        'Hardware Build', 'IoT', 'DIY', 'Robotics', 'Crafts', 'Recipes', 'Culinary',
        'Short Story', 'Technical Writing', 'Poetry', 'Research'
    ];
    const SUGGESTED_SKILLS = [
        'React', 'Node.js', 'Python', 'TypeScript', 'MongoDB', 'PostgreSQL', 'Tailwind',
        'Photoshop', 'Illustrator', 'Figma', 'Lightroom', 'Premiere Pro', 'After Effects', 'DaVinci Resolve',
        'AutoCAD', 'SketchUp', 'Revit', 'V-Ray', '3ds Max', 'Blender', 'Rhino',
        'SEO', 'Google Ads', 'Meta Ads', 'Copywriting', 'Social Media',
        'Arduino', 'Raspberry Pi', 'Soldering', 'PCB Design',
        'Creative Writing', 'Blogging', 'Photography', 'Videography', 'Portraiture', 'Color Grading', 'Cooking', 'Baking'
    ];

    const handleAiGenerate = async (e) => {
        if (e) e.preventDefault();
        if (!aiPrompt.trim()) return;

        setAiLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('/api/ai/generate-description', { prompt: aiPrompt }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setFormData(prev => ({ ...prev, description: res.data.description }));
            setShowAiPrompt(false);
            setAiPrompt('');
            toast.success('Description generated!');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to generate description');
        } finally {
            setAiLoading(false);
        }
    };

    const onDrop = (acceptedFiles) => {
        setFiles(prev => [...prev, ...acceptedFiles]);
    };

    const { getRootProps, getInputProps } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.png', '.jpg', '.webp']
        },
        maxFiles: 5
    });

    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const removeExistingImage = (index) => {
        setExistingImages(prev => prev.filter((_, i) => i !== index));
    };

    const moveExistingImage = (index, direction) => {
        const newImages = [...existingImages];
        const newIndex = direction === 'left' ? index - 1 : index + 1;
        if (newIndex >= 0 && newIndex < newImages.length) {
            [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
            setExistingImages(newImages);
        }
    };

    const moveNewFile = (index, direction) => {
        const newFiles = [...files];
        const newIndex = direction === 'left' ? index - 1 : index + 1;
        if (newIndex >= 0 && newIndex < newFiles.length) {
            [newFiles[index], newFiles[newIndex]] = [newFiles[newIndex], newFiles[index]];
            setFiles(newFiles);
        }
    };

    const handleCloseModal = () => {
        setIsClosing(true);
        setTimeout(() => {
            onClose();
        }, 200); // Match animation duration
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateField = (name, value) => {
        let error = '';

        switch (name) {
            case 'title':
                if (!value.trim()) error = 'Title is required';
                break;
            case 'description':
                if (!value.trim()) error = 'Description is required';
                break;
            case 'type':
                if (!value) error = 'Project sector is required';
                break;
            default:
                break;
        }

        return error;
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));

        const error = validateField(name, value);
        if (error) {
            setErrors(prev => ({ ...prev, [name]: error }));
        }
    };

    const addTag = () => {
        const tag = tagInput.trim();
        if (tag && !formData.tags.includes(tag)) {
            setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
            setTagInput('');
        }
    };

    const handleTagKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addTag();
        }
    };

    const removeTag = (tagToRemove) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(tag => tag !== tagToRemove)
        }));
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
            skills: prev.skills.filter(skill => skill !== skillToRemove)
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
        // Safely get the ID regardless of whether existing teammates have user as object or string
        const alreadyAdded = formData.teammates.find(t => {
            const existingId = t.user?._id || t.user;
            return existingId?.toString() === user._id?.toString();
        });
        if (alreadyAdded) {
            toast.error('User already added');
            return;
        }
        setFormData(prev => ({
            ...prev,
            teammates: [...prev.teammates, { user, role: 'Collaborator', status: 'pending' }]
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setWasValidated(true);

        // Validation
        const newErrors = {};
        const newTouched = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Title is required';
            newTouched.title = true;
        }

        if (!formData.description.trim()) {
            newErrors.description = 'Description is required';
            newTouched.description = true;
        }

        if (formData.tags.length === 0) {
            newErrors.tags = 'At least one tag is required';
            newTouched.tags = true;
        }

        if (!formData.type || formData.type === '') {
            newErrors.type = 'Project sector is required';
            newTouched.type = true;
        }

        // Check if at least one image exists (either existing or new)
        if (existingImages.length === 0 && files.length === 0) {
            newErrors.images = 'At least one image is required';
            toast.error('Please upload at least one image');
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setTouched(newTouched);
            return;
        }

        setErrors({});
        setLoading(true);

        const data = new FormData();
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('summary', formData.summary || '');
        data.append('tags', JSON.stringify(formData.tags));
        data.append('skills', JSON.stringify(formData.skills));
        data.append('liveLink', formData.liveLink);
        data.append('githubLink', formData.githubLink);
        data.append('type', formData.type);
        data.append('stage', formData.stage || 'MVP');
        data.append('teammates', JSON.stringify(formData.teammates.map(t => ({
            user: t.user?._id || t.user,
            role: t.role
        }))));

        // Append kept existing images
        data.append('existingImages', JSON.stringify(existingImages));

        // Append new files
        files.forEach(file => {
            data.append('images', file);
        });

        try {
            const res = await axios.put(`/api/projects/${project._id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            toast.success('Project updated successfully!');
            onUpdate(res.data);
            onClose();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to update project');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 ${isClosing ? 'animate-out fade-out' : 'animate-in fade-in'}`}>
            <div className={`bg-white rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl custom-scrollbar ${isClosing ? 'animate-out zoom-out-95' : 'animate-in zoom-in-95'}`}>
                <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-4 flex justify-between items-center z-10">
                    <h2 className="text-xl font-bold">Edit Project</h2>
                    <button
                        onClick={handleCloseModal}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={`p-4 space-y-4 ${wasValidated ? 'was-validated' : ''}`} noValidate>
                    {/* ... Basic Info & Sector remain unchanged ... */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Project Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                                className={`w-full px-4 py-2 rounded-md border bg-white focus:ring-2 outline-none transition-all ${touched.title && errors.title ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : touched.title && !errors.title ? 'border-green-500 focus:border-green-500 focus:ring-green-200' : 'border-gray-300 focus:border-primary focus:ring-primary/20'}`}
                                placeholder="Enter project title"
                            />
                            {touched.title && errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="block text-sm font-medium text-gray-700">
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
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                                rows="4"
                                className={`w-full px-4 py-2 rounded-md border bg-white focus:ring-2 outline-none transition-all custom-scrollbar resize-none ${touched.description && errors.description ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : touched.description && !errors.description ? 'border-green-500 focus:border-green-500 focus:ring-green-200' : 'border-gray-300 focus:border-primary focus:ring-primary/20'}`}
                                placeholder="Enter description..."
                            />
                            {touched.description && errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}

                            {/* AI Summary Preview & Generate */}
                            <div className="mt-3 p-3 bg-gray-50 rounded-md border border-gray-200">
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-800">
                                        <div className="w-1 h-3 bg-primary rounded-full"></div>
                                        <span>AI Build Summary</span>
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
                                    name="summary"
                                    rows="2"
                                    value={formData.summary}
                                    onChange={handleChange}
                                    placeholder="2-sentence summary..."
                                    className="w-full text-xs px-3 py-1.5 rounded border border-gray-200 bg-white focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all resize-none text-gray-700 placeholder:text-gray-400"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <CustomSelect
                                label="Project Sector"
                                name="type"
                                value={formData.type}
                                options={['Finance', 'Productivity', 'Education', 'Health', 'Entertainment', 'Social', 'E-commerce', 'Developer Tools', 'Design', 'Graphic Design', 'UI/UX Design', 'Illustration', 'Animation', 'Game Development', 'Software', 'Hardware', 'AI/ML', 'Robotics', 'IoT', 'Architecture', 'Interior Design', 'Fashion', 'Art', 'Photography', 'Videography', 'Music', 'Writing', 'Marketing', 'Content Creation', 'Branding', 'Culinary', 'Lifestyle', 'Engineering', 'Crafts', 'Other']}
                                onChange={(e) => {
                                    handleChange(e);
                                    setTouched(prev => ({ ...prev, type: true }));
                                }}
                                required
                                error={touched.type && errors.type}
                            />
                            {touched.type && errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
                        </div>
                        <div>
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

                    {/* Tags & Skills Header with Auto-Detect */}
                    <div className="flex items-center justify-between pb-1 border-b border-gray-100 mt-2">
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
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tags <span className="text-red-500">*</span>
                            </label>
                            <div className={`w-full px-3 py-2 pr-10 rounded-md border focus-within:ring-2 transition-all bg-white min-h-[42px] flex flex-wrap gap-2 relative ${touched.tags && errors.tags ? 'border-red-500 focus-within:border-red-500 focus-within:ring-red-200' : touched.tags && formData.tags.length > 0 ? 'border-green-500 focus-within:border-green-500 focus-within:ring-green-200' : 'border-gray-300 focus-within:border-primary focus-within:ring-primary/20'}`}>
                                {formData.tags.map((tag, index) => (
                                    <span key={index} className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded-md">
                                        {tag}
                                        <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500 transition-colors">
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                ))}
                                <input
                                    type="text"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={handleTagKeyDown}
                                    onBlur={() => setTouched(prev => ({ ...prev, tags: true }))}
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
                                                    setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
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
                            {touched.tags && errors.tags && <p className="text-red-500 text-xs mt-1">{errors.tags}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Skills & Tools Used</label>
                            <div className="w-full px-3 py-2 pr-10 rounded-md border border-gray-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all bg-white min-h-[42px] flex flex-wrap gap-2 relative">
                                {formData.skills.map((skill, index) => (
                                    <span key={index} className="inline-flex items-center gap-1 px-2 py-1 bg-primary text-white text-sm rounded-md">
                                        {skill}
                                        <button type="button" onClick={() => removeSkill(skill)} className="text-white hover:text-white/80 transition-colors">
                                            <FiX size={14} />
                                        </button>
                                    </span>
                                ))}
                                <input
                                    type="text"
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyDown={handleSkillKeyDown}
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
                                <p className="mb-1">Suggestions:</p>
                                <div className="flex flex-wrap gap-2">
                                    {SUGGESTED_SKILLS.filter(s => !formData.skills.includes(s)).slice(0, 12).map(skill => (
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
                                            className="px-2 py-1 bg-primary hover:bg-primary/90  text-white rounded-md transition-colors"
                                        >
                                            + {skill}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Links */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Live Demo / Portfolio URL</label>
                            <input
                                type="url"
                                name="liveLink"
                                value={formData.liveLink}
                                onChange={handleChange}
                                placeholder="Enter live or portfolio link"
                                className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Project Assets / Source</label>
                            <input
                                type="url"
                                name="githubLink"
                                value={formData.githubLink}
                                onChange={handleChange}
                                placeholder="Enter project or source link"
                                className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Project Images (New uploads replace existing)</label>

                        {/* Existing Images Preview */}
                        {existingImages.length > 0 && (
                            <div className="space-y-2 mb-4">
                                <p className="text-[10px] text-gray-500 italic">Drag existing images to reorder</p>
                                <Reorder.Group
                                    axis="x"
                                    values={existingImages}
                                    onReorder={setExistingImages}
                                    className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar"
                                >
                                    {existingImages.map((img, i) => (
                                        <Reorder.Item
                                            key={img}
                                            value={img}
                                            className="relative w-20 h-20 shrink-0 group rounded-md overflow-hidden border border-gray-200 cursor-grab active:cursor-grabbing"
                                        >
                                            <img
                                                src={img}
                                                alt="Existing"
                                                className="w-full h-full object-cover pointer-events-none"
                                            />
                                            <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 p-0.5 rounded-full backdrop-blur-sm">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeExistingImage(i);
                                                    }}
                                                    className="text-white hover:text-red-400 p-1"
                                                    title="Remove"
                                                >
                                                    <FiTrash2 size={10} />
                                                </button>
                                            </div>
                                            {i === 0 && (
                                                <div className="absolute bottom-0 left-0 right-0 bg-primary/80 text-white text-[8px] py-0.5 text-center font-bold">
                                                    Main
                                                </div>
                                            )}
                                        </Reorder.Item>
                                    ))}
                                </Reorder.Group>
                            </div>
                        )}

                        <div
                            {...getRootProps()}
                            className={`border-2 border-dashed rounded-md p-4 text-center cursor-pointer transition-colors ${files.length > 0 ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-primary'
                                }`}
                        >
                            <input {...getInputProps()} />
                            <FiUpload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                            <p className="text-sm text-gray-600">
                                Drag & drop new images here, or click to select
                            </p>
                        </div>

                        {/* New Files Preview */}
                        {files.length > 0 && (
                            <div className="mt-4 space-y-2">
                                <p className="text-[10px] text-gray-500 italic">Drag new images to reorder</p>
                                <Reorder.Group
                                    axis="x"
                                    values={files}
                                    onReorder={setFiles}
                                    className="grid grid-cols-4 gap-4"
                                >
                                    {files.map((file, index) => (
                                        <Reorder.Item
                                            key={file.name + file.size + index}
                                            value={file}
                                            className="relative group rounded-md overflow-hidden border border-gray-200 cursor-grab active:cursor-grabbing"
                                        >
                                            <img
                                                src={URL.createObjectURL(file)}
                                                alt="Preview"
                                                className="w-full h-20 object-cover pointer-events-none"
                                            />
                                            <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 p-0.5 rounded-full backdrop-blur-sm">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeFile(index);
                                                    }}
                                                    className="text-white hover:text-red-400 p-1"
                                                    title="Remove"
                                                >
                                                    <FiTrash2 size={10} />
                                                </button>
                                            </div>
                                        </Reorder.Item>
                                    ))}
                                </Reorder.Group>
                            </div>
                        )}
                    </div>                    {/* Teammates Management */}
                    <div className="pt-6 border-t border-gray-100">
                        <label className="block text-sm font-medium text-gray-700">
                            Teammate Management
                        </label>
                        <p className="text-xs text-gray-500 mb-3">Add or remove collaborators for this project.</p>

                        <div className="space-y-4">
                            <div className="relative">
                                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                <input
                                    type="text"
                                    value={teammateSearch}
                                    onChange={(e) => handleTeammateSearch(e.target.value)}
                                    placeholder="Search collaborators..."
                                    className="w-full pl-9 pr-4 py-2 rounded-md border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                                />
                                {isSearchingTeammates && (
                                    <FiLoader className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-primary" size={14} />
                                )}

                                <AnimatePresence>
                                    {teammateSearchResults.length > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -5 }}
                                            className="absolute z-50 left-0 right-0 mt-1 bg-white rounded-md shadow-xl border border-gray-100 overflow-hidden"
                                        >
                                            {teammateSearchResults.map(u => (
                                                <button
                                                    key={u._id}
                                                    type="button"
                                                    onClick={() => addTeammate(u)}
                                                    className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b last:border-0 border-gray-50 text-left"
                                                >
                                                    <img
                                                        src={u.avatar || `https://ui-avatars.com/api/?name=${u.username}&background=random`}
                                                        alt={u.username}
                                                        className="w-7 h-7 rounded-full border border-gray-100"
                                                    />
                                                    <div className="flex-1">
                                                        <div className="text-sm font-bold text-gray-900">{u.username}</div>
                                                        <div className="text-[10px] text-gray-500 uppercase">{u.profession || 'Creator'}</div>
                                                    </div>
                                                    <FiPlus className="text-primary" size={14} />
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {formData.teammates.map((teammate) => (
                                    <div key={teammate.user._id || teammate.user} className="p-3 rounded-md bg-gray-50 border border-gray-100 flex items-center gap-3 group">
                                        <img
                                            src={teammate.user.avatar || `https://ui-avatars.com/api/?name=${teammate.user.username || 'User'}&background=random`}
                                            alt="Teammate"
                                            className="w-9 h-9 rounded-full border border-white shadow-sm"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-0.5">
                                                <span className="text-xs font-bold text-gray-900 truncate">
                                                    {teammate.user.username || 'Collaborator'}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeTeammate(teammate.user._id || teammate.user)}
                                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                                >
                                                    <FiX size={12} />
                                                </button>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <FiBriefcase className="text-primary" size={8} />
                                                <span className="text-[9px] font-black text-primary uppercase tracking-widest">
                                                    Collaborator
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {formData.teammates.length === 0 && (
                                    <div className="sm:col-span-2 py-3 px-4 rounded-md border border-dashed border-gray-200 text-center">
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Solo Project</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>


                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={handleCloseModal}
                            disabled={loading}
                            className="px-4 py-2 rounded-md font-medium text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-primary text-white px-4 py-2 rounded-md font-medium hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {loading && <FiLoader className="animate-spin text-sm" />}
                            {loading ? 'Editing...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div >
        </div >
    );
};

export default EditProjectModal;
