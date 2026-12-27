import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { DemoUser, Lang, PageView, UI_COPY } from '../data/shaqohubData';

interface NavbarProps {
  lang: Lang;
  page: PageView;
  user: DemoUser | null;
  onNavigate: (page: PageView) => void;
  onOpenAuth: () => void;
}

export function Navbar({ lang, page, user, onNavigate, onOpenAuth }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_COPY[lang];

  const links: { id: PageView; label: string }[] = [
    { id: 'jobs', label: t.navJobs },
    { id: 'companies', label: t.navCompanies },
    { id: 'about', label: t.navAbout },
    { id: 'contact', label: t.navContact },
  ];

  const handleNav = (id: PageView) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-line">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-extrabold tracking-tight text-navy whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand rounded"
        >
          Shaqo<span className="text-brand">Hub</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {links.map((link) => {
            const active = page === link.id || (link.id === 'companies' && page === 'company-detail');
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer pb-0.5 transition-colors border-b-2 ${
                  active
                    ? 'text-navy border-brand'
                    : 'text-muted border-transparent hover:text-navy'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (Sign In or Dashboard) */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-navy rounded-lg hover:bg-navy-soft transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navDashboard}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {t.navSignIn}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-navy hover:bg-surface transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-line bg-white px-6 py-4 space-y-2">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleNav(link.id)}
              className={`block w-full text-left py-2.5 text-sm font-medium rounded-lg px-3 transition-colors ${
                page === link.id ? 'bg-surface text-brand' : 'text-navy hover:bg-surface'
              }`}
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              if (user) {
                handleNav('dashboard');
              } else {
                onOpenAuth();
              }
            }}
            className="mt-2 w-full py-2.5 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors"
          >
            {user ? t.navDashboard : t.navSignIn}
          </button>
        </div>
      )}
    </header>
  );
}
