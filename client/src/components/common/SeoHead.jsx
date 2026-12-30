import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BRAND_INFO,
  SOCIAL_PLATFORMS,
  getToolBySlug,
  normalizeSocialHref,
} from '@alp-tools/shared';
import { getFaqData } from '@/data/faqData';
import { usePublicSettings } from '@/hooks/usePublicSettings';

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

function collectVerifiedHttpUrls(socials) {
  return SOCIAL_PLATFORMS.map((p) => normalizeSocialHref(p.key, socials?.[p.key])).filter((href) =>
    href.startsWith('https://') || href.startsWith('http://')
  );
}

export function SeoHead() {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const settings = usePublicSettings();

  useEffect(() => {
    const appUrl = import.meta.env.VITE_APP_URL || window.location.origin;
    const isNoIndex = NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix));

    setMetaTag('robots', isNoIndex ? 'noindex, nofollow' : 'index, follow');
    setMetaTag('author', BRAND_INFO.founderName);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${appUrl}${pathname}`);

    const officialSameAs =
      settings.socialVisibility?.showOfficialSocials !== false
        ? collectVerifiedHttpUrls(settings.officialSocials)
        : [];
    const founderSameAs =
      settings.socialVisibility?.showFounderSocials !== false
        ? collectVerifiedHttpUrls(settings.founderSocials)
        : [];

    const founderNode = {
      '@type': 'Person',
      name: BRAND_INFO.founderName,
      nationality: BRAND_INFO.countryOfOrigin,
      ...(founderSameAs.length > 0 ? { sameAs: founderSameAs } : {}),
    };

    const toolMatch = pathname.match(/^\/tools\/([^/]+)\/([^/]+)$/);
    let title = `${BRAND_INFO.name} — ${BRAND_INFO.tagline}`;
    let description = BRAND_INFO.defaultFooterDescription;
    let ldJson = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: BRAND_INFO.name,
      url: appUrl,
      datePublished: BRAND_INFO.launchDateIso,
      softwareVersion: settings.appVersion || BRAND_INFO.initialVersion,
      author: founderNode,
      publisher: {
        '@type': 'Organization',
        name: BRAND_INFO.name,
        url: appUrl,
        foundingDate: BRAND_INFO.launchDateIso,
        founder: founderNode,
        ...(officialSameAs.length > 0 ? { sameAs: officialSameAs } : {}),
      },
    };

    if (pathname === '/about') {
      title = `About Us | ${BRAND_INFO.name}`;
      description = `Learn about ${BRAND_INFO.name}, founded and developed by ${BRAND_INFO.founderName} in ${BRAND_INFO.countryOfOrigin} and launched on ${BRAND_INFO.launchDate}.`;
    } else if (pathname === '/changelog') {
      title = `Changelog | ${BRAND_INFO.name}`;
      description = `Release history for ${BRAND_INFO.name}, starting with Version ${BRAND_INFO.initialVersion} (${BRAND_INFO.launchDate}).`;
    } else if (pathname === '/faq') {
      const faqData = getFaqData(i18n.language);
      title = `Frequently Asked Questions | ${BRAND_INFO.name}`;
      description = `Frequently asked questions about ${BRAND_INFO.name}: browser-local vs. server processing, 5 MB upload limits, AI quotas, accounts, and support.`;
      ldJson = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqData.items.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      };
    } else if (toolMatch) {
      const tool = getToolBySlug(toolMatch[1], toolMatch[2]);
      if (tool) {
        title = tool.seoTitle || `${tool.name} | ${BRAND_INFO.name}`;
        description = tool.seoDescription || tool.description;
        ldJson = {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: tool.name,
          applicationCategory: 'UtilityApplication',
          operatingSystem: 'Web',
          softwareVersion: settings.appVersion || BRAND_INFO.initialVersion,
          datePublished: BRAND_INFO.launchDateIso,
          description,
          url: `${appUrl}${pathname}`,
          author: founderNode,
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
  }, [pathname, i18n.language, settings]);

  return null;
}
