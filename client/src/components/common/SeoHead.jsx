import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getToolBySlug } from '@alp-tools/shared';

const NOINDEX_PREFIXES = [
  '/dashboard',
  '/business',
  '/admin',
  '/login',
  '/register',
  '/verify-email',
  '/forgot-password',
  '/reset-password',
  '/auth',
  '/search',
  '/403',
  '/500',
];

function setMetaTag(name, content) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const appUrl = import.meta.env.VITE_APP_URL || window.location.origin;
    const isNoIndex = NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix));

    setMetaTag('robots', isNoIndex ? 'noindex, nofollow' : 'index, follow');

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${appUrl}${pathname}`);

    // Tool-specific SEO metadata & SoftwareApplication JSON-LD
    const toolMatch = pathname.match(/^\/tools\/([^/]+)\/([^/]+)$/);
    let title = 'ALP Tools — One Platform. Every Digital Need.';
    let description =
      'Access powerful online tools for PDFs, images, documents, calculations, development, business, and AI — all in one place.';
    let ldJson = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'ALP Tools',
      url: appUrl,
    };

    if (toolMatch) {
      const tool = getToolBySlug(toolMatch[1], toolMatch[2]);
      if (tool) {
        title = tool.seoTitle || `${tool.name} | ALP Tools`;
        description = tool.seoDescription || tool.description;
        ldJson = {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: tool.name,
          applicationCategory: 'UtilityApplication',
          operatingSystem: 'Web',
          description,
          url: `${appUrl}${pathname}`,
        };
      }
    }

    document.title = title;
    setMetaTag('description', description);

    let script = document.getElementById('alp-ld-json');
    if (!script) {
      script = document.createElement('script');
      script.id = 'alp-ld-json';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(ldJson);
  }, [pathname]);

  return null;
}
