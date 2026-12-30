import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  Layers,
  User,
  ChevronDown,
  ShieldAlert,
} from 'lucide-react';
import { TOOL_CATEGORIES, getToolsByCategory } from '@alp-tools/shared';
import { getCategoryTheme } from '@/lib/categoryTheme';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import { apiRequest } from '@/services/apiClient';
import { ToolSearchInput } from '@/components/common/ToolSearchInput';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useThemeStore();
  const { user, clearSession } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const catRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onOutside = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setCatOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    clearSession();
    navigate('/');
  };

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'hi' ? 'en' : 'hi');
  };

  const navLinkClass = ({ isActive }) =>
    cn(
      'text-sm font-medium transition-colors hover:text-primary',
      isActive ? 'text-primary' : 'text-muted-foreground'
    );

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{t('brand')}</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-5">
            <NavLink to="/" className={navLinkClass} end>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/tools" className={navLinkClass}>
              {t('nav.tools')}
            </NavLink>

            <div ref={catRef} className="relative">
              <button
                type="button"
                aria-expanded={catOpen}
                aria-haspopup="menu"
                onClick={() => setCatOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1.5 py-1"
              >
                <span>{t('nav.categories')}</span>
                <ChevronDown
                  className={cn('h-3.5 w-3.5 transition-transform', catOpen && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>

              {catOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-2 w-72 rounded-xl border bg-card p-2 shadow-lg z-50"
                >
                  {TOOL_CATEGORIES.map((cat) => {
                    const cTheme = getCategoryTheme(cat.slug);
                    const Icon = cTheme.icon;
                    const count = getToolsByCategory(cat.slug).length;
                    return (
                      <Link
                        key={cat.id}
                        role="menuitem"
                        to={`/tools/${cat.slug}`}
                        onClick={() => setCatOpen(false)}
                        className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted/60 transition-colors"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-md', cTheme.iconBg)}>
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="font-medium truncate">{cat.name}</span>
                        </span>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {count > 0 ? count : 'Config'}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <NavLink to="/pricing" className={navLinkClass}>
              {t('nav.pricing')}
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              {t('nav.about')}
            </NavLink>
          </nav>
        </div>

        <div className="hidden lg:block w-72">
          <ToolSearchInput placeholder={t('nav.searchPlaceholder')} />
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleLanguage}
            aria-label="Toggle language"
            className="gap-1.5 px-2.5"
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span className="uppercase text-xs font-semibold">{i18n.language}</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>

          {user ? (
            <div className="hidden md:flex items-center gap-1.5 pl-1">
              {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
                <Link to="/admin">
                  <Button variant="ghost" size="sm" className="gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Admin</span>
                  </Button>
                </Link>
              )}
              <Link to="/dashboard">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('nav.dashboard')}</span>
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                {t('nav.logout')}
              </Button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-1.5 pl-1">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  {t('nav.login')}
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">{t('nav.signup')}</Button>
              </Link>
            </div>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-background px-4 py-4 space-y-4">
          <ToolSearchInput
            placeholder={t('nav.searchPlaceholder')}
            onSelect={() => setMobileOpen(false)}
          />

          <nav aria-label="Mobile navigation" className="flex flex-col space-y-2.5">
            <NavLink to="/" className={navLinkClass} onClick={() => setMobileOpen(false)} end>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/tools" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              {t('nav.tools')}
            </NavLink>
            <NavLink to="/pricing" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              {t('nav.pricing')}
            </NavLink>
            <NavLink to="/about" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              {t('nav.about')}
            </NavLink>
            <NavLink to="/contact" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              {t('nav.contact')}
            </NavLink>
          </nav>

          <div className="pt-2 border-t flex flex-col gap-2">
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">{t('nav.dashboard')}</Button>
                </Link>
                {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full">Admin Console</Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                >
                  {t('nav.logout')}
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">{t('nav.login')}</Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button size="sm" className="w-full">{t('nav.signup')}</Button>
                </Link>
              </div>
            )}
          </div>

          <div className="pt-2 border-t">
            <p className="text-xs font-semibold text-muted-foreground mb-2">{t('nav.categories')}</p>
            <div className="grid grid-cols-2 gap-2">
              {TOOL_CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/tools/${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="text-xs text-muted-foreground hover:text-primary py-1"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
