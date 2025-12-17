import React, { useState, useEffect } from 'react';
import { FiX, FiUpload, FiTrash2, FiPlus, FiCpu, FiLoader } from 'react-icons/fi';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';
import CustomSelect from './CustomSelect';
import { motion, AnimatePresence } from 'framer-motion';

const EditProjectModal = ({ project, onClose, onUpdate }) => {
    const [loading, setLoading] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [formData, setFormData] = useState({
        title: project.title || '',
        description: project.description || '',
        tags: project.tags || [],
        skills: project.skills || [],
        liveLink: project.liveLink || '',
        githubLink: project.githubLink || '',
        type: project.type || 'Other'
    });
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

    const SUGGESTED_TAGS = ['Web App', 'Mobile App', 'AI/ML', 'Full Stack', 'Frontend', 'Backend', 'SaaS', 'E-commerce', 'Open Source', 'DevOps', 'Game Dev', 'Blockchain', 'UI/UX', 'Data Science', 'Education'];
    const SUGGESTED_SKILLS = ['React', 'Node.js', 'Python', 'TypeScript', 'MongoDB', 'PostgreSQL', 'Tailwind', 'Next.js', 'Docker', 'AWS', 'Firebase', 'Flutter', 'Redux', 'GraphQL', 'Vue', 'Angular', 'Java', 'C++', 'Go', 'Rust'];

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
        data.append('tags', JSON.stringify(formData.tags));
        data.append('skills', JSON.stringify(formData.skills));
        data.append('liveLink', formData.liveLink);
        data.append('githubLink', formData.githubLink);
        data.append('type', formData.type);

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
            <div className={`bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl custom-scrollbar ${isClosing ? 'animate-out zoom-out-95' : 'animate-in zoom-in-95'}`}>
                <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center z-10">
                    <h2 className="text-xl font-bold">Edit Project</h2>
                    <button
                        onClick={handleCloseModal}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={`p-6 space-y-6 ${wasValidated ? 'was-validated' : ''}`} noValidate>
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
                                className={`w-full px-4 py-2 rounded-lg border bg-white focus:ring-2 outline-none transition-all ${touched.title && errors.title ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : touched.title && !errors.title ? 'border-green-500 focus:border-green-500 focus:ring-green-200' : 'border-gray-300 focus:border-primary focus:ring-primary/20'}`}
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
                                        className="bg-gray-50 rounded-lg border border-gray-200"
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
                                                    placeholder="Type a short summary..."
                                                    className="flex-1 text-sm px-3 py-2 rounded-md border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                                    onKeyDown={(e) => e.key === 'Enter' && handleAiGenerate(e)}
                                                    autoFocus
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleAiGenerate}
                                                    disabled={aiLoading || !aiPrompt.trim()}
                                                    className="bg-primary/80 hover:bg-primary/90 text-white text-xs px-4 py-2 rounded-md font-medium hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm transition-all"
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
                                className={`w-full px-4 py-2 rounded-lg border bg-white focus:ring-2 outline-none transition-all custom-scrollbar resize-none ${touched.description && errors.description ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : touched.description && !errors.description ? 'border-green-500 focus:border-green-500 focus:ring-green-200' : 'border-gray-300 focus:border-primary focus:ring-primary/20'}`}
                                placeholder="Describe your project..."
                            />
                            {touched.description && errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                        </div>
                    </div>

                    <div>
                        <CustomSelect
                            label="Project Sector"
                            name="type"
                            value={formData.type}
                            options={['Finance', 'Productivity', 'Education', 'Health', 'Entertainment', 'Social', 'E-commerce', 'Developer Tools', 'Other']}
                            onChange={(e) => {
                                handleChange(e);
                                setTouched(prev => ({ ...prev, type: true }));
                            }}
                            required
                            error={touched.type && errors.type}
                        />
                        {touched.type && errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
                    </div>

                    {/* Tags & Skills */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tags <span className="text-red-500">*</span>
                            </label>
                            <div className={`w-full px-3 py-2 pr-10 rounded-lg border focus-within:ring-2 transition-all bg-white min-h-[42px] flex flex-wrap gap-2 relative ${touched.tags && errors.tags ? 'border-red-500 focus-within:border-red-500 focus-within:ring-red-200' : touched.tags && formData.tags.length > 0 ? 'border-green-500 focus-within:border-green-500 focus-within:ring-green-200' : 'border-gray-300 focus-within:border-primary focus-within:ring-primary/20'}`}>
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
                                    placeholder={formData.tags.length === 0 ? "Type and press Enter..." : ""}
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
                            <label className="block text-sm font-medium text-gray-700 mb-1">Skills / Tech Stack</label>
                            <div className="w-full px-3 py-2 pr-10 rounded-lg border border-gray-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all bg-white min-h-[42px] flex flex-wrap gap-2 relative">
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
                                    placeholder={formData.skills.length === 0 ? "e.g. React..." : ""}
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
                            <label className="block text-sm font-medium text-gray-700 mb-1">Live Demo URL</label>
                            <input
                                type="url"
                                name="liveLink"
                                value={formData.liveLink}
                                onChange={handleChange}
                                placeholder="https://..."
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">GitHub URL</label>
                            <input
                                type="url"
                                name="githubLink"
                                value={formData.githubLink}
                                onChange={handleChange}
                                placeholder="https://github.com/..."
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Project Images (New uploads replace existing)</label>

                        {/* Existing Images Preview */}
                        {existingImages.length > 0 && (
                            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                                {existingImages.map((img, i) => (
                                    <div key={i} className="relative w-20 h-20 shrink-0 group">
                                        <img
                                            src={img}
                                            alt="Existing"
                                            className="w-full h-full object-cover rounded-lg border border-gray-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeExistingImage(i)}
                                            className="absolute top-1 right-1 bg-white/90 text-red-500 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-white"
                                        >
                                            <FiTrash2 size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div
                            {...getRootProps()}
                            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${files.length > 0 ? 'border-black bg-gray-50' : 'border-gray-300 hover:border-black'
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
                            <div className="mt-4 grid grid-cols-4 gap-4">
                                {files.map((file, index) => (
                                    <div key={index} className="relative group">
                                        <img
                                            src={URL.createObjectURL(file)}
                                            alt="Preview"
                                            className="w-full h-20 object-cover rounded-lg"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeFile(index)}
                                            className="absolute top-1 right-1 bg-white/90 text-red-500 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-white"
                                        >
                                            <FiTrash2 size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>



                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={handleCloseModal}
                            className="px-6 py-2 rounded-lg font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-all disabled:opacity-50 shadow-sm hover:shadow"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div >
        </div >
    );
};

export default EditProjectModal;
