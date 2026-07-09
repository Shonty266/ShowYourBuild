import { useEffect } from 'react';

const SEO = ({ title, description, image, url }) => {
    useEffect(() => {
        // Update Title
        const fullTitle = title ? `${title}` : 'ShowYourBuild - Showcase Your Projects';
        document.title = fullTitle;

        // Helper to update meta tag
        const updateMeta = (selector, content) => {
            if (!content) return;
            let element = document.querySelector(selector);
            if (!element) {
                // If it doesn't exist, we could create it, 
                // but checking selectors by property vs name is tricky to genericize.
                // For simplified usage, we assume base tags exist or we create specific ones.
                const newElement = document.createElement('meta');
                if (selector.includes('property')) {
                    const property = selector.match(/property="([^"]+)"/)[1];
                    newElement.setAttribute('property', property);
                } else if (selector.includes('name')) {
                    const name = selector.match(/name="([^"]+)"/)[1];
                    newElement.setAttribute('name', name);
                }
                newElement.setAttribute('content', content);
                document.head.appendChild(newElement);
                return;
            }
            element.setAttribute('content', content);
        };

        const currentUrl = url || window.location.href;
        const defaultImage = 'https://show-your-build-server.vercel.app/uploads/default-og.png'; // Should replace with a real default

        updateMeta('meta[property="og:title"]', fullTitle);
        updateMeta('meta[property="og:description"]', description || 'Showcase your projects and connect with other builders.');
        updateMeta('meta[property="og:image"]', image || defaultImage);
        updateMeta('meta[property="og:url"]', currentUrl);
        updateMeta('meta[property="og:type"]', 'website');

        updateMeta('meta[name="description"]', description || 'Showcase your projects and connect with other builders.');
        updateMeta('meta[name="twitter:card"]', 'summary_large_image');
        updateMeta('meta[name="twitter:title"]', fullTitle);
        updateMeta('meta[name="twitter:description"]', description || 'Showcase your projects and connect with other builders.');
        updateMeta('meta[name="twitter:image"]', image || defaultImage);

    }, [title, description, image, url]);

    return null;
};

export default SEO;
