import React, { useRef, useEffect, useState } from 'react';
import { FiX, FiCopy, FiTwitter, FiLinkedin, FiFacebook, FiCheck } from 'react-icons/fi';
import { FaWhatsapp, FaTelegramPlane, FaRedditAlien } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ShareModal = ({ isOpen, onClose, shareUrl, title }) => {
    const modalRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        let timeout;
        if (isOpen) {
            setIsVisible(true);
        } else {
            timeout = setTimeout(() => setIsVisible(false), 300);
        }
        return () => clearTimeout(timeout);
    }, [isOpen]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    const handleCopy = async () => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(shareUrl);
                toast.success('Link copied!');
            } else {
                // Fallback
                const textArea = document.createElement("textarea");
                textArea.value = shareUrl;
                textArea.style.position = "fixed";
                textArea.style.left = "-9999px";
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                    document.execCommand('copy');
                    toast.success('Link copied!');
                } catch (err) {
                    toast.error('Failed to copy');
                }
                document.body.removeChild(textArea);
            }
        } catch (err) {
            toast.error('Failed to copy link');
        }
    };

    const shareOptions = [
        {
            name: 'WhatsApp',
            icon: FaWhatsapp,
            color: 'bg-[#25D366]',
            url: `https://wa.me/?text=${encodeURIComponent(title + ' ' + shareUrl)}`
        },
        {
            name: 'Twitter',
            icon: FiTwitter,
            color: 'bg-[#1DA1F2]',
            url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`
        },
        {
            name: 'LinkedIn',
            icon: FiLinkedin,
            color: 'bg-[#0077B5]',
            url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`
        },
        {
            name: 'Telegram',
            icon: FaTelegramPlane,
            color: 'bg-[#0088cc]',
            url: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}`
        },
        {
            name: 'Reddit',
            icon: FaRedditAlien,
            color: 'bg-[#FF4500]',
            url: `https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(title)}`
        },
        {
            name: 'Facebook',
            icon: FiFacebook,
            color: 'bg-[#1877F2]',
            url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
        },
    ];

    if (!isOpen && !isVisible) return null;

    const backdropAnimation = isOpen ? "animate-in fade-in" : "animate-out fade-out";
    const modalAnimation = isOpen
        ? "animate-in slide-in-from-bottom md:zoom-in-95"
        : "animate-out slide-out-to-bottom md:zoom-out-95";

    return (
        <div className={`fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-end md:items-center justify-center ${backdropAnimation} duration-200`}>
            <div
                ref={modalRef}
                className={`bg-white w-full md:w-[500px] rounded-t-2xl md:rounded-2xl shadow-2xl p-6 ${modalAnimation} duration-300`}
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Share to...</h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FiX size={24} className="text-gray-500" />
                    </button>
                </div>

                {/* Social Grid */}
                <div className="grid grid-cols-4 gap-y-6 gap-x-4 mb-8">
                    {shareOptions.map((option) => (
                        <a
                            key={option.name}
                            href={option.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col items-center gap-2 group"
                        >
                            <div className={`w-14 h-14 ${option.color} rounded-full flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                                <option.icon size={26} />
                            </div>
                            <span className="text-xs font-medium text-gray-600 group-hover:text-gray-900">{option.name}</span>
                        </a>
                    ))}
                </div>

                {/* Copy Link Section */}
                <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-3 border border-gray-100">
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm text-gray-500 truncate">{shareUrl}</p>
                    </div>
                    <button
                        onClick={handleCopy}
                        className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center gap-2 shadow-sm whitespace-nowrap"
                    >
                        <FiCopy /> Copy
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ShareModal;
