import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layers } from 'lucide-react';
import { TOOL_CATEGORIES } from '@alp-tools/shared';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t bg-card text-card-foreground mt-20">
      <div className="container py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-lg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{t('brand')}</span>
          </Link>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {t('heroDescription')}
          </p>
          <p className="text-xs text-muted-foreground">{t('footer.founder')}</p>
        </div>

        <div>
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

        <div>
          <h3 className="font-semibold text-sm mb-3 text-foreground">Platform &amp; Support</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/tools" className="hover:text-primary transition-colors">All Tools</Link></li>
            <li><Link to="/pricing" className="hover:text-primary transition-colors">Pricing</Link></li>
            <li><Link to="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
            <li><Link to="/about" className="hover:text-primary transition-colors">About Us</Link></li>
            <li><Link to="/faq" className="hover:text-primary transition-colors">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
            <li><Link to="/status" className="hover:text-primary transition-colors">System Status</Link></li>
          </ul>
        </div>

        <div>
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
          <p>© {new Date().getFullYear()} ALP Tools. {t('footer.rights')}</p>
          <p>Privacy-first digital utilities</p>
        </div>
      </div>
    </footer>
  );
}
