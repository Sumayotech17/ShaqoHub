import {
  Lang,
  OFFICIAL_EMAIL,
  OFFICIAL_PHONE,
  PageView,
  UI_COPY,
  WHATSAPP_URL,
} from '../data/shaqohubData';

interface FooterProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onNavigate: (page: PageView) => void;
  onOpenAdmin: () => void;
}

export function Footer({ lang, onChangeLang, onNavigate, onOpenAdmin }: FooterProps) {
  const t = UI_COPY[lang];

  const handleNav = (id: PageView) => {
    onNavigate(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-navy text-white border-t border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-3">
          <p className="font-display text-xl font-extrabold tracking-tight">
            Shaqo<span className="text-brand">Hub</span>
          </p>
          <p className="text-sm text-slate-300 max-w-sm leading-relaxed">
            {t.footerTagline}
          </p>
          <div className="pt-2 inline-flex items-center gap-1 p-1 bg-white/10 rounded-lg">
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-white text-navy' : 'text-slate-300 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('so')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                lang === 'so' ? 'bg-white text-navy' : 'text-slate-300 hover:text-white'
              }`}
            >
              Soomaali
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-white">
            {lang === 'en' ? 'Platform' : 'Madasha'}
          </p>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>
              <button type="button" onClick={() => handleNav('jobs')} className="hover:text-white transition-colors cursor-pointer">
                {t.navJobs}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => handleNav('companies')} className="hover:text-white transition-colors cursor-pointer">
                {t.navCompanies}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => handleNav('about')} className="hover:text-white transition-colors cursor-pointer">
                {t.navAbout}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => handleNav('contact')} className="hover:text-white transition-colors cursor-pointer">
                {t.navContact}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <p className="text-sm font-semibold text-white">
            {lang === 'en' ? 'Official Contact' : 'Xiriirka Rasmiga ah'}
          </p>
          <p className="text-sm text-slate-300">
            <a href={`mailto:${OFFICIAL_EMAIL}`} className="hover:text-white underline underline-offset-4">
              {OFFICIAL_EMAIL}
            </a>
          </p>
          <p className="text-sm text-slate-300 tabular-nums">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white underline underline-offset-4"
            >
              WhatsApp: {OFFICIAL_PHONE}
            </a>
          </p>
          <p className="text-xs text-slate-400 pt-1">
            Mogadishu · Hargeisa · Garowe · Kismayo · Bosaso · Baidoa · Beledweyne
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {t.rights}</p>
          <div className="flex items-center gap-4">
            <span>{OFFICIAL_EMAIL} · {OFFICIAL_PHONE}</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
