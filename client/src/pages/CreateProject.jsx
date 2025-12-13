import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUploadCloud, FiX, FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Loader from '../components/Loader';
import CustomSelect from '../components/CustomSelect';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import { motion } from 'framer-motion';

const CreateProject = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: '',
        liveLink: '',
        githubLink: '',
        tags: [],
        skills: [],
        images: []
    });
    const [tagInput, setTagInput] = useState('');
    const [skillInput, setSkillInput] = useState('');
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [loading, setLoading] = useState(false);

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (validateForm()) {
            setLoading(true);

            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('type', formData.type);
            data.append('liveLink', formData.liveLink);
            data.append('githubLink', formData.githubLink);
            data.append('tags', JSON.stringify(formData.tags));
            data.append('skills', JSON.stringify(formData.skills));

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
            toast.error('Please fix the errors in the form.');
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen bg-gray-50 pb-26 md:pb-12"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {loading && <Loader />}
                <PageHeader
                    title="Create Project"
                    subtitle="Share your latest build with the community."
                />

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column - Images */}
                    <div className="lg:col-span-5 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Project Images <span className="text-red-500">*</span>
                            </label>
                            <div
                                {...getRootProps()}
                                className={`border-2 border-dashed rounded-xl p-8 lg:p-12 text-center cursor-pointer transition-colors  aspect-[4/3] flex flex-col items-center justify-center ${errors.images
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
                            <div className="grid grid-cols-3 gap-2">
                                {formData.images.map((file, index) => (
                                    <div key={index} className="relative group aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                        <img
                                            src={URL.createObjectURL(file)}
                                            alt={`Preview ${index}`}
                                            className="w-full h-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute top-1 right-1 p-1 bg-white/90 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                                        >
                                            <FiX size={12} />
                                        </button>
                                    </div>
                                ))}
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
                                    className={`w-full px-4 py-2 rounded-lg border bg-white focus:ring-2 outline-none transition-all ${errors.title && touched.title
                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                                        : 'border-gray-300 focus:border-primary focus:ring-primary/20'
                                        }`}
                                    placeholder="e.g. AI-Powered Task Manager"
                                />
                                {errors.title && touched.title && (
                                    <p className="mt-1 text-sm text-red-500">{errors.title}</p>
                                )}
                            </div>

                            <div className="md:col-span-2">
                                <CustomSelect
                                    label="Project Sector"
                                    name="type"
                                    value={formData.type}
                                    options={['Finance', 'Productivity', 'Education', 'Health', 'Entertainment', 'Social', 'E-commerce', 'Developer Tools', 'Other']}
                                    onChange={(e) => {
                                        handleInputChange(e);
                                        // Also trigger validation immediately or on blur logic if CustomSelect supports it
                                        // Since CustomSelect usually just calls onChange, we can manually set touched here if needed,
                                        // but usually we rely on blur. If CustomSelect doesn't emit blur, we can validate here.
                                        setTouched(prev => ({ ...prev, type: true }));
                                        validateField('type', e.target.value);
                                    }}
                                    error={touched.type && errors.type}
                                />
                                {touched.type && errors.type && (
                                    <p className="mt-1 text-sm text-red-500">{errors.type}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows="3"
                                value={formData.description}
                                onChange={handleInputChange}
                                onBlur={handleBlur}
                                className={`w-full px-4 py-2 rounded-lg border bg-white focus:ring-2 outline-none transition-all resize-none ${errors.description && touched.description
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                                    : 'border-gray-300 focus:border-primary focus:ring-primary/20'
                                    }`}
                                placeholder="Describe your project..."
                            />
                            {errors.description && touched.description && (
                                <p className="mt-1 text-sm text-red-500">{errors.description}</p>
                            )}
                        </div>

                        {/* Links */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="liveLink" className="block text-sm font-medium text-gray-700 mb-1">
                                    Live Demo Link
                                </label>
                                <input
                                    type="url"
                                    id="liveLink"
                                    name="liveLink"
                                    value={formData.liveLink}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    placeholder="https://..."
                                />
                            </div>
                            <div>
                                <label htmlFor="githubLink" className="block text-sm font-medium text-gray-700 mb-1">
                                    GitHub Repository
                                </label>
                                <input
                                    type="url"
                                    id="githubLink"
                                    name="githubLink"
                                    value={formData.githubLink}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    placeholder="https://github.com/..."
                                />
                            </div>
                        </div>

                        {/* Tags & Skills */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Tags <span className="text-red-500">*</span> <span className="text-xs text-gray-400 font-normal">(Min. 2)</span>
                                </label>
                                <div className={`w-full px-3 py-2 rounded-lg border focus-within:ring-2 transition-all bg-white min-h-[42px] flex flex-wrap gap-2 ${errors.tags
                                    ? 'border-red-500 focus-within:border-red-500 focus-within:ring-red-200'
                                    : 'border-gray-300 focus-within:border-primary focus-within:ring-primary/20'
                                    }`}>
                                    {formData.tags.map((tag, index) => (
                                        <span key={index} className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-sm rounded-md">
                                            {tag}
                                            <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500">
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
                                        placeholder={formData.tags.length === 0 ? "Type and Enter..." : ""}
                                    />
                                    <button
                                        type="button"
                                        onClick={addTag}
                                        className="p-1 text-gray-400 hover:text-primary hover:bg-gray-50 rounded-full transition-all"
                                    >
                                        <FiPlus size={18} />
                                    </button>
                                </div>
                                {errors.tags && (
                                    <p className="mt-1 text-sm text-red-500">{errors.tags}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Skills / Tech Stack
                                </label>
                                <div className="w-full px-3 py-2 rounded-lg border border-gray-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all bg-white min-h-[42px] flex flex-wrap gap-2">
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
                                        enterKeyHint="enter"
                                        className="flex-1 bg-transparent outline-none min-w-[80px] text-sm"
                                        placeholder={formData.skills.length === 0 ? "e.g. React..." : ""}
                                    />
                                    <button
                                        type="button"
                                        onClick={addSkill}
                                        className="p-1 text-gray-400 hover:text-primary hover:bg-gray-50 rounded-full transition-all"
                                    >
                                        <FiPlus size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="px-6 py-2.5 rounded-lg font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="bg-primary text-white px-8 py-2.5 rounded-lg font-medium hover:opacity-90 transition-all shadow-lg shadow-gray-200"
                            >
                                Create Project
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </motion.div>
    );
};

export default CreateProject;
