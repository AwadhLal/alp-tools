import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, Layers } from 'lucide-react';
import { BRAND_INFO, TOOL_CATEGORIES, normalizeSocialHref } from '@alp-tools/shared';
import { usePublicSettings } from '@/hooks/usePublicSettings';
import { SocialLinksList } from '@/components/common/SocialLinksList';

function hasAnySocial(socials) {
  return Object.entries(socials || {}).some(([k, v]) => Boolean(normalizeSocialHref(k, v)));
}

export function Footer() {
  const { t } = useTranslation();
  const settings = usePublicSettings();

  const showOfficial =
    settings.socialVisibility?.showOfficialSocials !== false &&
    hasAnySocial(settings.officialSocials);
  const showFounder =
    settings.socialVisibility?.showFounderSocials !== false &&
    hasAnySocial(settings.founderSocials);

  return (
    <footer className="border-t bg-card text-card-foreground mt-20">
      <div className="container py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-1.5">
            <Link to="/" className="inline-flex items-center gap-2.5 font-bold text-lg">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{t('brand')}</span>
            </Link>
            <p className="text-xs font-medium text-primary">{t('tagline')}</p>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
            {settings.footerDescription || t('heroDescription')}
          </p>

          <div className="space-y-1 text-xs text-muted-foreground">
            <p>
              Founded &amp; Developed by <span className="font-medium text-foreground">{BRAND_INFO.founderName}</span>
            </p>
            <p>
              Officially launched on <span className="font-medium text-foreground">{BRAND_INFO.launchDate}</span>
              {' · '}
              <Link to="/changelog" className="font-medium text-foreground hover:text-primary transition-colors">
                Version {settings.appVersion || BRAND_INFO.initialVersion}
              </Link>
            </p>
          </div>

          {showOfficial && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Official ALP Tools
              </p>
              <SocialLinksList socials={settings.officialSocials} ownerLabel="ALP Tools Official" />
            </div>
          )}

          {showFounder && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Founder Profiles ({BRAND_INFO.founderName})
              </p>
              <SocialLinksList socials={settings.founderSocials} ownerLabel={BRAND_INFO.founderName} />
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <h3 className="font-semibold text-sm mb-3 text-foreground">Categories</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {TOOL_CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <Link to={`/tools/${cat.slug}`} className="hover:text-primary transition-colors">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="font-semibold text-sm mb-3 text-foreground">Platform &amp; Support</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/tools" className="hover:text-primary transition-colors">All Tools</Link></li>
            <li><Link to="/pricing" className="hover:text-primary transition-colors">Pricing</Link></li>
            <li><Link to="/changelog" className="hover:text-primary transition-colors">Changelog</Link></li>
            <li><Link to="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
            <li><Link to="/about" className="hover:text-primary transition-colors">About Us</Link></li>
            <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
            <li><Link to="/status" className="hover:text-primary transition-colors">System Status</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="font-semibold text-sm mb-3 text-foreground">Legal</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions" className="hover:text-primary transition-colors">Terms &amp; Conditions</Link></li>
            <li><Link to="/cookie-policy" className="hover:text-primary transition-colors">Cookie Policy</Link></li>
            <li><Link to="/refund-policy" className="hover:text-primary transition-colors">Refund Policy</Link></li>
            <li><Link to="/disclaimer" className="hover:text-primary transition-colors">Disclaimer</Link></li>
            <li><Link to="/accessibility" className="hover:text-primary transition-colors">Accessibility</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t py-5">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} {BRAND_INFO.name}. {t('footer.rights')}</p>
          <p className="inline-flex items-center gap-1.5">
            <span>Made with</span>
            <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" aria-hidden="true" />
            <span className="sr-only">love</span>
            <span>in {BRAND_INFO.countryOfOrigin}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
