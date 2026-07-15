// Known root/base domains that should NEVER be treated as user subdomains.
// Any hostname that exactly matches one of these is the main app, not a user page.
const ROOT_DOMAINS = [
  'showyourbuild.aryanh.online',
  'show-your-build.vercel.app',
  'localhost',
  '127.0.0.1',
];

/**
 * Detects if the current page load is via a user subdomain.
 * @returns {string|null} The subdomain string if present, or null.
 */
export const getSubdomain = () => {
  const hostname = window.location.hostname;

  // If the hostname exactly matches a known root domain, it is NOT a subdomain.
  if (ROOT_DOMAINS.includes(hostname)) {
    return null;
  }

  // localhost / dev subdomains (e.g. aryan.localhost)
  if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    const parts = hostname.split('.');
    if (parts.length > 1 && parts[parts.length - 2] !== 'localhost') {
      return parts[0];
    }
    return null;
  }

  // Production user subdomains: aryan.showyourbuild.aryanh.online
  if (hostname.endsWith('.showyourbuild.aryanh.online')) {
    return hostname.replace('.showyourbuild.aryanh.online', '');
  }
  // Vercel preview user subdomains: aryan.show-your-build.vercel.app
  if (hostname.endsWith('.show-your-build.vercel.app')) {
    return hostname.replace('.show-your-build.vercel.app', '');
  }

  // Generic fallback: only treat as subdomain if parts > 3 (avoids 3-part base domains being misread)
  const parts = hostname.split('.');
  if (parts.length > 3 && parts[0] !== 'www' && parts[0] !== 'admin') {
    return parts[0];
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
