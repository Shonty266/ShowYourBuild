/**
 * Detects if the current page load is via a user subdomain.
 * @returns {string|null} The subdomain string if present, or null.
 */
export const getSubdomain = () => {
  const hostname = window.location.hostname;
  const parts = hostname.split('.');
  
  if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    if (parts.length > 1 && parts[parts.length - 2] !== 'localhost') {
      return parts[0];
    }
    return null;
  }
  
  // Production: assuming a base domain like showyourbuild.online (2 parts)
  // For domains with 3 parts (like showyourbuild.aryanh.online), parts.length > 3 would be a subdomain.
  // Let's support both showyourbuild.online and showyourbuild.aryanh.online.
  if (hostname.endsWith('.showyourbuild.aryanh.online')) {
    return hostname.replace('.showyourbuild.aryanh.online', '');
  }
  if (hostname.endsWith('.show-your-build.vercel.app')) {
    return hostname.replace('.show-your-build.vercel.app', '');
  }
  
  if (parts.length > 2) {
    if (parts[0] !== 'www' && parts[0] !== 'admin') {
      return parts[0];
    }
  }
  return null;
};

/**
 * Formats a full URL with the user's custom subdomain.
 * @param {string} subdomain 
 * @returns {string} The fully qualified subdomain URL
 */
export const getSubdomainUrl = (subdomain) => {
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  const port = window.location.port ? `:${window.location.port}` : '';
  
  if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    const parts = hostname.split('.');
    const domainBase = parts[parts.length - 1] === 'localhost' ? 'localhost' : parts.slice(-2).join('.');
    return `${protocol}//${subdomain}.${domainBase}${port}`;
  }
  
  // Check if we are on a known deployment base
  if (hostname.includes('showyourbuild.aryanh.online')) {
    return `${protocol}//${subdomain}.showyourbuild.aryanh.online`;
  }
  if (hostname.includes('show-your-build.vercel.app')) {
    return `${protocol}//${subdomain}.show-your-build.vercel.app`;
  }
  
  const parts = hostname.split('.');
  let domainBase;
  if (parts.length > 2) {
    // If currently on a subdomain, slice off the first part
    if (parts[0] !== 'www') {
      domainBase = parts.slice(1).join('.');
    } else {
      domainBase = parts.slice(1).join('.');
    }
  } else {
    domainBase = hostname;
  }
  return `${protocol}//${subdomain}.${domainBase}`;
};
