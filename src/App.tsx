import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  X,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { JobModal } from './components/JobModal';
import { PostJobModal } from './components/PostJobModal';
import { AuthModal } from './components/AuthModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { DashboardView } from './components/DashboardView';
import { Footer } from './components/Footer';
import {
  ApplicationRecord,
  ApplicationStatus,
  BUSINESS_CATEGORIES,
  CATEGORIES,
  COMPANIES,
  Company,
  ContactMessageRecord,
  DemoUser,
  ExperienceLevel,
  IMAGES,
  INITIAL_JOBS,
  Job,
  JobStatus,
  JobType,
  Lang,
  ListingStatus,
  OFFICIAL_EMAIL,
  OFFICIAL_PHONE,
  PageView,
  SOMALI_CITIES,
  UI_COPY,
  WHATSAPP_URL,
} from './data/shaqohubData';

const HERO_IMG = IMAGES.heroOffice;
const COASTAL_IMG = IMAGES.coastalDistrict;
const INTERVIEW_IMG = IMAGES.interviewSession;

const COMPANIES_PER_PAGE = 9;
const JOBS_PER_PAGE = 6;

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadStored<Lang>('shaqohub_lang', 'en'));
  const [page, setPage] = useState<PageView>('home');
  const [companies, setCompanies] = useState<Company[]>(() =>
    loadStored<Company[]>('shaqohub_companies_v3', COMPANIES)
  );
  const [jobs, setJobs] = useState<Job[]>(() => loadStored<Job[]>('shaqohub_jobs_v3', INITIAL_JOBS));
  const [savedIds, setSavedIds] = useState<string[]>(() => loadStored<string[]>('shaqohub_saved', []));
  const [applications, setApplications] = useState<ApplicationRecord[]>(() =>
    loadStored<ApplicationRecord[]>('shaqohub_applications', [])
  );
  const [contactMessages, setContactMessages] = useState<ContactMessageRecord[]>(() =>
    loadStored<ContactMessageRecord[]>('shaqohub_contacts_v2', [])
  );
  // Never restore an admin role from localStorage — admin sessions require server-verified bearer tokens in memory
  const [user, setUser] = useState<DemoUser | null>(() => {
    const stored = loadStored<DemoUser | null>('shaqohub_user', null);
    return stored && stored.role !== 'admin' ? stored : null;
  });
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Job Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'All' | JobType>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | ExperienceLevel>('All');
  const [companyFilter, setCompanyFilter] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [jobsVisibleCount, setJobsVisibleCount] = useState(JOBS_PER_PAGE);

  // Company Directory Filters & Pagination
  const [companySearch, setCompanySearch] = useState('');
  const [companyCategoryFilter, setCompanyCategoryFilter] = useState('All');
  const [companyCityFilter, setCompanyCityFilter] = useState('All');
  const [companiesVisibleCount, setCompaniesVisibleCount] = useState(COMPANIES_PER_PAGE);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);

  // Modals / Drawers
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [postJobOpen, setPostJobOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [authNotice, setAuthNotice] = useState<string | undefined>(undefined);
  const [pendingPage, setPendingPage] = useState<PageView | null>(null);
  const [pendingJob, setPendingJob] = useState<Job | null>(null);
  const [adminAuthOpen, setAdminAuthOpen] = useState(false);
  const [appsDrawerOpen, setAppsDrawerOpen] = useState(false);

  // Contact form
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactBody, setContactBody] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

  // Home featured tab
  const [homeTypeTab, setHomeTypeTab] = useState<'All' | JobType>('All');

  // Image fallbacks
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    localStorage.setItem('shaqohub_lang', JSON.stringify(lang));
  }, [lang]);
  useEffect(() => {
    localStorage.setItem('shaqohub_companies_v3', JSON.stringify(companies));
  }, [companies]);
  useEffect(() => {
    localStorage.setItem('shaqohub_jobs_v3', JSON.stringify(jobs));
  }, [jobs]);
  useEffect(() => {
    localStorage.setItem('shaqohub_saved', JSON.stringify(savedIds));
  }, [savedIds]);
  useEffect(() => {
    localStorage.setItem('shaqohub_applications', JSON.stringify(applications));
  }, [applications]);
  useEffect(() => {
    localStorage.setItem('shaqohub_contacts_v2', JSON.stringify(contactMessages));
  }, [contactMessages]);
  useEffect(() => {
    if (user && user.role !== 'admin') {
      localStorage.setItem('shaqohub_user', JSON.stringify(user));
    } else if (!user) {
      localStorage.removeItem('shaqohub_user');
    }
  }, [user]);

  const t = UI_COPY[lang];

  const toggleSave = (jobId: string) => {
    setSavedIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  const handleSubmitApplication = (record: ApplicationRecord) => {
    setApplications((prev) => [record, ...prev.filter((a) => a.jobId !== record.jobId)]);
  };

  const handleWithdrawApplication = (jobId: string) => {
    setApplications((prev) => prev.filter((a) => a.jobId !== jobId));
  };

  const handleUpdateApplicationStatus = (
    jobId: string,
    applicantEmail: string,
    status: ApplicationStatus
  ) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.jobId === jobId && app.email === applicantEmail ? { ...app, status } : app
      )
    );
  };

  const handleCreateJob = (job: Job) => {
    setJobs((prev) => [job, ...prev]);
    setPage('jobs');
    clearFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateJobStatus = (jobId: string, status: JobStatus) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status } : j)));
  };

  const handleDeleteJob = (jobId: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
    setSavedIds((prev) => prev.filter((id) => id !== jobId));
  };

  const handleAddCompany = (company: Company) => {
    setCompanies((prev) => [company, ...prev]);
  };

  const handleUpdateCompanyStatus = (companyId: string, listingStatus: ListingStatus) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === companyId ? { ...c, listingStatus } : c))
    );
  };

  const handleDeleteCompany = (companyId: string) => {
    setCompanies((prev) => prev.filter((c) => c.id !== companyId));
  };

  const handleToggleMessageResolved = (id: string) => {
    setContactMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m))
    );
  };

  const promptSignupForJobs = (targetJob?: Job) => {
    setPendingPage('jobs');
    setPendingJob(targetJob || null);
    setAuthInitialMode('signup');
    setAuthNotice(
      lang === 'en'
        ? 'Create an account or sign in to browse and apply for jobs on ShaqoHub.'
        : 'Samayso akoon ama gal si aad u aragto una codsato shaqooyinka ShaqoHub.'
    );
    setAuthModalOpen(true);
  };

  const handleNavigate = (target: PageView) => {
    if (target === 'jobs' && !user) {
      promptSignupForJobs();
      return;
    }
    if (target === 'dashboard' && user?.role === 'admin' && !adminToken) {
      setAdminAuthOpen(true);
      return;
    }
    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (signedInUser: DemoUser) => {
    setUser(signedInUser);
    setAuthNotice(undefined);
    if (pendingJob) {
      setPage('jobs');
      setSelectedJob(pendingJob);
      setPendingJob(null);
      setPendingPage(null);
    } else if (pendingPage) {
      setPage(pendingPage);
      setPendingPage(null);
    } else {
      setPage('dashboard');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminAuthenticated = ({ token, email }: { token: string; email: string }) => {
    setAdminToken(token);
    setUser({
      id: 'admin-session',
      role: 'admin',
      fullName: 'Administrator',
      email,
      phone: OFFICIAL_PHONE,
      city: 'Mogadishu',
    });
    setPage('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    if (adminToken) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
      setAdminToken(null);
    }
    setUser(null);
    setPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      promptSignupForJobs();
      return;
    }
    setCompanyFilter('All');
    setSavedOnly(false);
    setJobsVisibleCount(JOBS_PER_PAGE);
    setPage('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setCityFilter('All');
    setCategoryFilter('All');
    setTypeFilter('All');
    setLevelFilter('All');
    setCompanyFilter('All');
    setSavedOnly(false);
    setJobsVisibleCount(JOBS_PER_PAGE);
  };

  const openCompanyProfile = (companyId: string) => {
    setSelectedCompanyId(companyId);
    setPage('company-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCategoryName = (id: string) => {
    const found = BUSINESS_CATEGORIES.find((c) => c.id === id);
    if (!found) return id;
    return lang === 'so' ? found.nameSo : found.name;
  };

  const renderStatusText = (status: Company['listingStatus']) => {
    if (status === 'verified') {
      return (
        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-accent shrink-0" />
          <span>{t.verifiedLabel}</span>
        </span>
      );
    }
    if (status === 'public') {
      return <span className="text-brand font-medium">{t.publicListingLabel}</span>;
    }
    return <span className="text-muted font-medium">{t.demoListingLabel}</span>;
  };

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (savedOnly && !savedIds.includes(job.id)) return false;
      if (cityFilter !== 'All' && job.city !== cityFilter) return false;
      if (categoryFilter !== 'All' && job.categoryId !== categoryFilter) return false;
      if (typeFilter !== 'All' && job.type !== typeFilter) return false;
      if (levelFilter !== 'All' && job.experience !== levelFilter) return false;
      if (companyFilter !== 'All' && job.companyId !== companyFilter) return false;
      if (q) {
        const hay = `${job.title} ${job.titleSo} ${job.companyName} ${job.city} ${job.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, searchQuery, cityFilter, categoryFilter, typeFilter, levelFilter, companyFilter, savedOnly, savedIds]);

  const homeFeaturedJobs = useMemo(() => {
    return jobs
      .filter((job) => (homeTypeTab === 'All' ? true : job.type === homeTypeTab))
      .slice(0, 6);
  }, [jobs, homeTypeTab]);

  const filteredCompanies = useMemo(() => {
    const q = companySearch.trim().toLowerCase();
    return companies.filter((c) => {
      if (companyCategoryFilter !== 'All' && c.categoryId !== companyCategoryFilter) return false;
      if (companyCityFilter !== 'All' && c.city !== companyCityFilter) return false;
      if (q) {
        const catName = getCategoryName(c.categoryId);
        if (!`${c.name} ${catName} ${c.city}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [companies, companySearch, companyCategoryFilter, companyCityFilter, lang]);

  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === selectedCompanyId) || null,
    [companies, selectedCompanyId]
  );

  const relatedJobs = useMemo(() => {
    if (!selectedJob) return [];
    return jobs.filter(
      (j) =>
        j.id !== selectedJob.id &&
        (j.categoryId === selectedJob.categoryId || j.city === selectedJob.city)
    );
  }, [selectedJob, jobs]);

  const applicationByJobId = useMemo(() => {
    const map = new Map<string, ApplicationRecord>();
    for (const app of applications) {
      map.set(app.jobId, app);
    }
    return map;
  }, [applications]);

  const formatSalary = (job: Job) => {
    if (job.salaryMin && job.salaryMax) {
      return `$${job.salaryMin.toLocaleString()}–$${job.salaryMax.toLocaleString()}/mo`;
    }
    if (job.salaryMin) return `From $${job.salaryMin.toLocaleString()}/mo`;
    return lang === 'en' ? 'Competitive' : 'Tartami kara';
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactEmail.includes('@') || !contactBody.trim()) {
      setContactError(
        lang === 'en'
          ? 'Please complete your name, a valid email address, and your message.'
          : 'Fadlan buuxi magacaaga, email sax ah, iyo fariintaada.'
      );
      return;
    }
    const newMsg: ContactMessageRecord = {
      id: `msg-${Date.now()}`,
      name: contactName.trim(),
      email: contactEmail.trim(),
      subject: contactSubject.trim(),
      message: contactBody.trim(),
      sentAt: new Date().toLocaleString(),
      resolved: false,
    };
    setContactMessages((prev) => [newMsg, ...prev]);
    setContactError('');
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactSubject('');
    setContactBody('');
  };

  const renderJobCard = (job: Job) => {
    const saved = savedIds.includes(job.id);
    const app = applicationByJobId.get(job.id);
    const isClosed = job.status === 'Closed' || job.status === 'Filled';
    const categoryObj = CATEGORIES.find((c) => c.id === job.categoryId);

    const imgKey = `job-${job.id}`;

    return (
      <article
        key={job.id}
        className="group bg-white border border-line rounded-xl overflow-hidden hover:border-brand/45 transition-colors flex flex-col"
      >
        <div className="relative aspect-[4/3] w-full bg-navy overflow-hidden">
          <button
            type="button"
            onClick={() => (user ? setSelectedJob(job) : promptSignupForJobs(job))}
            aria-label={lang === 'so' ? job.titleSo : job.title}
            className="block w-full h-full cursor-pointer"
          >
            {!imgErrors[imgKey] && job.image ? (
              <img
                src={job.image}
                alt={`${job.companyName} — ${job.title}`}
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((p) => ({ ...p, [imgKey]: true }))}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            ) : (
              <div
                className="w-full h-full"
                style={{ background: `linear-gradient(135deg, ${job.companyColor}, #101B35)` }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleSave(job.id)}
            aria-label={saved ? t.savedLabel : t.saveJob}
            className={`absolute top-3 right-3 w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors shadow-xs cursor-pointer ${
              saved
                ? 'text-brand bg-white'
                : 'text-navy/80 bg-white/90 hover:bg-white hover:text-navy backdrop-blur-xs'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-lg text-white font-display font-bold text-xs flex items-center justify-center shrink-0"
                style={{ backgroundColor: job.companyColor }}
                aria-hidden="true"
              >
                {job.companyInitials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-navy truncate">{job.companyName}</p>
                <p className="text-xs text-muted truncate">
                  {job.city} · {lang === 'so' ? job.postedAtSo : job.postedAt}
                  {isClosed ? ` · ${job.status}` : ''}
                </p>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => (user ? setSelectedJob(job) : promptSignupForJobs(job))}
                className="text-left font-display text-lg font-bold text-navy group-hover:text-brand transition-colors leading-snug cursor-pointer"
              >
                {lang === 'so' ? job.titleSo : job.title}
              </button>
              <p className="mt-1.5 text-sm text-muted line-clamp-2 leading-relaxed">
                {lang === 'so' ? job.summarySo : job.summary}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-line flex items-center justify-between gap-3">
            <p className="text-xs text-muted tabular-nums truncate">
              <span className="font-semibold text-navy">{formatSalary(job)}</span>
              <span aria-hidden="true"> · </span>
              <span>{job.type}</span>
              {categoryObj && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{lang === 'so' ? categoryObj.nameSo : categoryObj.name}</span>
                </>
              )}
            </p>

            <button
              type="button"
              onClick={() => (user ? setSelectedJob(job) : promptSignupForJobs(job))}
              className={`text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                app ? 'text-emerald-700' : isClosed ? 'text-muted' : 'text-brand hover:underline'
              }`}
            >
              {app ? app.status : isClosed ? job.status : t.applyNow}
            </button>
          </div>
        </div>
      </article>
    );
  };

  const visibleJobs = filteredJobs.slice(0, jobsVisibleCount);
  const visibleCompanies = filteredCompanies.slice(0, companiesVisibleCount);

  return (
    <div className="min-h-screen flex flex-col bg-white text-navy">
      <Navbar
        lang={lang}
        page={page}
        user={user}
        onNavigate={handleNavigate}
        onOpenAuth={() => {
          setPendingPage(null);
          setPendingJob(null);
          setAuthNotice(undefined);
          setAuthInitialMode('login');
          setAuthModalOpen(true);
        }}
      />

      <main className="flex-1">
        {/* ==================== HOME PAGE ==================== */}
        {page === 'home' && (
          <>
            <section className="bg-surface border-b border-line">
              <div className="max-w-6xl mx-auto px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-center">
                  <div className="mb-6 flex flex-wrap items-center gap-3">
                    <div
                      className="inline-flex items-center gap-1 p-1 bg-white border border-line rounded-lg"
                      role="group"
                      aria-label="Language switcher"
                    >
                      <button
                        type="button"
                        onClick={() => setLang('en')}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          lang === 'en' ? 'bg-navy text-white' : 'text-muted hover:text-navy'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => setLang('so')}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          lang === 'so' ? 'bg-navy text-white' : 'text-muted hover:text-navy'
                        }`}
                      >
                        Soomaali
                      </button>
                    </div>
                  </div>

                  <h1 className="font-display font-extrabold text-navy tracking-tight leading-[1.1] text-[clamp(2.25rem,4.2vw,3.5rem)] max-w-xl">
                    {t.heroTitle}
                  </h1>
                  <p className="mt-4 text-base md:text-lg text-muted leading-relaxed max-w-xl">
                    {t.heroSubtitle}
                  </p>

                  <form
                    onSubmit={handleHeroSearch}
                    className="mt-8 bg-white border border-line rounded-xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-sm max-w-2xl"
                  >
                    <label className="flex-1 flex items-center gap-2.5 px-3 py-2 min-w-0">
                      <Search className="w-4 h-4 text-muted shrink-0" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t.searchPlaceholder}
                        className="w-full text-sm text-navy placeholder:text-slate-400 focus:outline-none bg-transparent"
                      />
                    </label>

                    <div className="hidden sm:block w-px h-7 bg-line" aria-hidden="true" />

                    <label className="sm:w-44 flex items-center gap-2 px-3 py-2">
                      <MapPin className="w-4 h-4 text-muted shrink-0" />
                      <select
                        value={cityFilter}
                        onChange={(e) => setCityFilter(e.target.value)}
                        aria-label={t.allCities}
                        className="w-full text-sm text-navy bg-transparent focus:outline-none cursor-pointer"
                      >
                        <option value="All">{t.allCities}</option>
                        {SOMALI_CITIES.map((city) => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="submit"
                      className="px-5 py-3 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.searchBtn}
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-5 flex">
                  <div className="w-full rounded-2xl overflow-hidden border border-line bg-navy min-h-[280px] lg:min-h-[380px]">
                    {!imgErrors.hero ? (
                      <img
                        src={HERO_IMG}
                        alt="Young Somali professionals collaborating inside a sunlit modern office"
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((p) => ({ ...p, hero: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-navy to-navy-soft text-white p-8 text-center">
                        <p className="font-display text-2xl font-bold">ShaqoHub</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Real Directory Metrics */}
            <section className="bg-white border-b border-line">
              <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 lg:divide-x divide-line">
                <div className="lg:pr-6">
                  <p className="font-display text-2xl md:text-3xl font-extrabold text-navy tabular-nums">
                    {companies.length}
                  </p>
                  <p className="text-sm text-muted mt-0.5">{t.statsCompanies}</p>
                </div>
                <div className="lg:px-6">
                  <p className="font-display text-2xl md:text-3xl font-extrabold text-navy tabular-nums">
                    {BUSINESS_CATEGORIES.length}
                  </p>
                  <p className="text-sm text-muted mt-0.5">{t.statsCategories}</p>
                </div>
                <div className="lg:px-6">
                  <p className="font-display text-2xl md:text-3xl font-extrabold text-navy tabular-nums">
                    7
                  </p>
                  <p className="text-sm text-muted mt-0.5">{t.statsCities}</p>
                </div>
                <div className="lg:pl-6">
                  <p className="font-display text-2xl md:text-3xl font-extrabold text-navy tabular-nums">
                    {jobs.length}
                  </p>
                  <p className="text-sm text-muted mt-0.5">{t.statsSampleRoles}</p>
                </div>
              </div>
            </section>

            {/* Sample Featured Jobs */}
            <section className="max-w-6xl mx-auto px-6 py-16">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-navy">
                    {t.featuredTitle}
                  </h2>
                  <p className="text-sm md:text-base text-muted mt-1">{t.featuredSubtitle}</p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-surface border border-line rounded-lg overflow-x-auto">
                  {(['All', 'Full-time', 'Contract'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setHomeTypeTab(tab)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        homeTypeTab === tab ? 'bg-white text-navy shadow-xs' : 'text-muted hover:text-navy'
                      }`}
                    >
                      {tab === 'All' ? t.allTypes : tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {homeFeaturedJobs.map(renderJobCard)}
              </div>

              <div className="mt-8 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => {
                    clearFilters();
                    handleNavigate('jobs');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-navy bg-surface border border-line rounded-lg hover:border-brand/50 transition-colors cursor-pointer"
                >
                  <span>{t.viewAllJobs}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* 15 Business Sectors Grid */}
            <section className="bg-surface border-y border-line">
              <div className="max-w-6xl mx-auto px-6 py-16">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div className="max-w-2xl">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-navy">
                      {lang === 'en' ? '15 Somali business sectors' : '15 qaybood oo ganacsiyada Soomaaliya ah'}
                    </h2>
                    <p className="text-sm md:text-base text-muted mt-1">
                      {lang === 'en'
                        ? 'Explore telecommunications, banking, supermarkets, malls, healthcare, hospitality, and more.'
                        : 'Baadh isgaarsiinta, bangiyada, supermarket-yada, caafimaadka, huteellada iyo kuwo kale.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCompanyCategoryFilter('All');
                      setCompanyCityFilter('All');
                      setCompaniesVisibleCount(COMPANIES_PER_PAGE);
                      setPage('companies');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-sm font-semibold text-brand hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.viewAllCompanies}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {BUSINESS_CATEGORIES.map((cat) => {
                    const count = companies.filter((c) => c.categoryId === cat.id).length;
                    const sectorImgKey = `sector-${cat.id}`;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setCompanySearch('');
                          setCompanyCityFilter('All');
                          setCompanyCategoryFilter(cat.id);
                          setCompaniesVisibleCount(COMPANIES_PER_PAGE);
                          setPage('companies');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="text-left bg-white border border-line rounded-xl overflow-hidden hover:border-brand/45 transition-colors group cursor-pointer flex flex-col"
                      >
                        <div className="h-24 w-full bg-navy overflow-hidden shrink-0">
                          {!imgErrors[sectorImgKey] && cat.image ? (
                            <img
                              src={cat.image}
                              alt={lang === 'so' ? cat.nameSo : cat.name}
                              referrerPolicy="no-referrer"
                              onError={() => setImgErrors((p) => ({ ...p, [sectorImgKey]: true }))}
                              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-navy to-navy-soft" />
                          )}
                        </div>
                        <div className="p-3.5 flex-1 flex flex-col justify-between">
                          <p className="font-display text-sm font-bold text-navy group-hover:text-brand transition-colors leading-snug">
                            {lang === 'so' ? cat.nameSo : cat.name}
                          </p>
                          <p className="text-xs text-muted mt-1.5 tabular-nums">
                            {count} {lang === 'en' ? (count === 1 ? 'listing' : 'listings') : 'ganacsi'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Publicly Listed Companies Preview */}
            <section className="max-w-6xl mx-auto px-6 py-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="max-w-2xl">
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-navy">
                    {t.directoryPreviewTitle}
                  </h2>
                  <p className="text-sm md:text-base text-muted mt-1">
                    {t.directoryPreviewSubtitle}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {companies.slice(0, 9).map((company) => {
                  const compImgKey = `comp-home-${company.id}`;
                  return (
                    <button
                      key={company.id}
                      type="button"
                      onClick={() => openCompanyProfile(company.id)}
                      className="group text-left bg-white border border-line rounded-xl overflow-hidden hover:border-brand/45 transition-colors flex flex-col cursor-pointer"
                    >
                      <div className="relative aspect-[16/9] w-full bg-navy overflow-hidden shrink-0">
                        {!imgErrors[compImgKey] && company.coverImage ? (
                          <img
                            src={company.coverImage}
                            alt={company.name}
                            referrerPolicy="no-referrer"
                            onError={() => setImgErrors((p) => ({ ...p, [compImgKey]: true }))}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        ) : (
                          <div
                            className="w-full h-full"
                            style={{ background: `linear-gradient(125deg, ${company.color}, #101B35)` }}
                          />
                        )}
                      </div>
                      <div className="px-5 pb-5 flex-1 flex flex-col gap-3">
                        <div className="flex items-end gap-3 -mt-6 relative z-10">
                          <div
                            className="w-12 h-12 rounded-lg text-white font-display font-bold text-sm flex items-center justify-center shrink-0 border-2 border-white shadow-sm"
                            style={{ backgroundColor: company.color }}
                            aria-hidden="true"
                          >
                            {company.initials}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-base font-bold text-navy group-hover:text-brand transition-colors truncate">
                            {company.name}
                          </p>
                          <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                            <span>{company.city}</span>
                            <span aria-hidden="true">·</span>
                            {renderStatusText(company.listingStatus)}
                          </p>
                        </div>
                        <p className="text-sm text-muted line-clamp-2 leading-relaxed">
                          {lang === 'so' ? company.descriptionSo : company.description}
                        </p>
                        <p className="text-xs text-navy font-semibold mt-auto pt-1">
                          {getCategoryName(company.categoryId)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* How ShaqoHub Works */}
            <section className="bg-surface border-y border-line">
              <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                <div className="lg:col-span-6 flex">
                  <div className="w-full rounded-2xl overflow-hidden border border-line bg-navy min-h-[260px]">
                    {!imgErrors.interview ? (
                      <img
                        src={INTERVIEW_IMG}
                        alt="Somali hiring manager interviewing a candidate in a glass-walled office"
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((p) => ({ ...p, interview: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-navy to-brand/70" />
                    )}
                  </div>
                </div>

                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <div>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-navy">
                      {t.howTitle}
                    </h2>
                    <p className="text-sm md:text-base text-muted mt-1.5">{t.howSubtitle}</p>
                  </div>

                  <div className="divide-y divide-line border-t border-b border-line">
                    <div className="py-5">
                      <h3 className="font-display text-base font-bold text-navy">{t.step1Title}</h3>
                      <p className="text-sm text-muted mt-1 leading-relaxed">{t.step1Desc}</p>
                    </div>
                    <div className="py-5">
                      <h3 className="font-display text-base font-bold text-navy">{t.step2Title}</h3>
                      <p className="text-sm text-muted mt-1 leading-relaxed">{t.step2Desc}</p>
                    </div>
                    <div className="py-5">
                      <h3 className="font-display text-base font-bold text-navy">{t.step3Title}</h3>
                      <p className="text-sm text-muted mt-1 leading-relaxed">{t.step3Desc}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Employer Support CTA */}
            <section className="max-w-6xl mx-auto px-6 py-16">
              <div className="rounded-2xl overflow-hidden bg-navy text-white grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-center gap-5">
                  <h2 className="font-display text-2xl md:text-3xl font-extrabold leading-tight">
                    {t.ctaTitle}
                  </h2>
                  <p className="text-slate-300 text-base max-w-md leading-relaxed">
                    {t.ctaSubtitle}
                  </p>
                  <p className="text-sm text-slate-300 tabular-nums">
                    {OFFICIAL_EMAIL} · {OFFICIAL_PHONE}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-accent rounded-lg hover:bg-emerald-600 transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{t.ctaPost}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setAuthModalOpen(true)}
                      className="px-5 py-2.5 text-sm font-semibold text-white border border-white/25 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.navSignIn}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 min-h-[220px]">
                  {!imgErrors.coastal ? (
                    <img
                      src={COASTAL_IMG}
                      alt="Modern coastal East African business district overlooking the ocean"
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((p) => ({ ...p, coastal: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-navy-soft" />
                  )}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ==================== FIND JOBS PAGE ==================== */}
        {page === 'jobs' && (
          <section className="max-w-6xl mx-auto px-6 py-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h1 className="font-display text-3xl font-extrabold text-navy">
                  {t.jobsPageTitle}
                </h1>
                <p className="text-sm md:text-base text-muted mt-1">{t.jobsPageSubtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSavedOnly((p) => !p)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    savedOnly
                      ? 'bg-brand/5 border-brand text-brand'
                      : 'bg-white border-line text-navy hover:bg-surface'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={savedOnly ? 'currentColor' : 'none'} />
                  <span>{t.savedJobsBtn} ({savedIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAppsDrawerOpen(true)}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-line bg-white text-navy hover:bg-surface transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                >
                  {t.myApplications} ({applications.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPostJobOpen(true)}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:bg-brand-hover transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lang === 'en' ? 'Post a Vacancy' : 'Soo Dhig Shaqo'}
                </button>
              </div>
            </div>

            <div className="bg-surface border border-line rounded-xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <label className="flex items-center gap-2 bg-white border border-line rounded-lg px-3 py-2 lg:col-span-2">
                <Search className="w-4 h-4 text-muted shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setJobsVisibleCount(JOBS_PER_PAGE);
                  }}
                  placeholder={t.searchPlaceholder}
                  className="w-full text-sm text-navy placeholder:text-slate-400 focus:outline-none"
                />
              </label>

              <select
                value={cityFilter}
                onChange={(e) => {
                  setCityFilter(e.target.value);
                  setJobsVisibleCount(JOBS_PER_PAGE);
                }}
                aria-label={t.allCities}
                className="bg-white border border-line rounded-lg px-3 py-2 text-sm text-navy focus:outline-none"
              >
                <option value="All">{t.allCities}</option>
                {SOMALI_CITIES.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setJobsVisibleCount(JOBS_PER_PAGE);
                }}
                aria-label={t.allCategories}
                className="bg-white border border-line rounded-lg px-3 py-2 text-sm text-navy focus:outline-none"
              >
                <option value="All">{t.allCategories}</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {lang === 'so' ? cat.nameSo : cat.name}
                  </option>
                ))}
              </select>

              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value as 'All' | JobType);
                  setJobsVisibleCount(JOBS_PER_PAGE);
                }}
                aria-label={t.allTypes}
                className="bg-white border border-line rounded-lg px-3 py-2 text-sm text-navy focus:outline-none"
              >
                <option value="All">{t.allTypes}</option>
                {(['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'] as JobType[]).map(
                  (jt) => <option key={jt} value={jt}>{jt}</option>
                )}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <p className="text-sm text-muted tabular-nums">
                {filteredJobs.length} {lang === 'en' ? 'listing(s) shown' : 'shaqo ayaa la muujiyay'}
              </p>

              <div className="flex items-center gap-3">
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value as 'All' | ExperienceLevel)}
                  aria-label={t.allLevels}
                  className="bg-white border border-line rounded-lg px-3 py-1.5 text-xs font-medium text-navy focus:outline-none"
                >
                  <option value="All">{t.allLevels}</option>
                  {(['Entry', 'Mid', 'Senior'] as ExperienceLevel[]).map((lvl) => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>

                {(searchQuery ||
                  cityFilter !== 'All' ||
                  categoryFilter !== 'All' ||
                  typeFilter !== 'All' ||
                  levelFilter !== 'All' ||
                  companyFilter !== 'All' ||
                  savedOnly) && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-semibold text-brand hover:underline cursor-pointer"
                  >
                    {t.clearFilters}
                  </button>
                )}
              </div>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="text-center py-16 px-6 border border-dashed border-line rounded-2xl bg-surface">
                <p className="font-display text-lg font-bold text-navy">{t.noJobsFound}</p>
                <p className="text-sm text-muted mt-1">{t.noJobsHint}</p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 px-4 py-2 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover cursor-pointer"
                >
                  {t.clearFilters}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {visibleJobs.map(renderJobCard)}
                </div>
                {filteredJobs.length > jobsVisibleCount && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setJobsVisibleCount((prev) => prev + JOBS_PER_PAGE)}
                      className="px-6 py-2.5 text-sm font-semibold text-navy bg-surface border border-line rounded-lg hover:border-brand/50 cursor-pointer"
                    >
                      {lang === 'en' ? 'Load more vacancies' : 'Muuji shaqooyin dheeraad ah'}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* ==================== COMPANIES DIRECTORY PAGE ==================== */}
        {page === 'companies' && (
          <section className="max-w-6xl mx-auto px-6 py-12">
            <div className="mb-8">
              <h1 className="font-display text-3xl font-extrabold text-navy">
                {t.companiesPageTitle}
              </h1>
              <p className="text-sm md:text-base text-muted mt-1 max-w-2xl">
                {t.companiesPageSubtitle}
              </p>
            </div>

            <div className="bg-surface border border-line rounded-xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex items-center gap-2 bg-white border border-line rounded-lg px-3 py-2">
                <Search className="w-4 h-4 text-muted shrink-0" />
                <input
                  type="text"
                  value={companySearch}
                  onChange={(e) => {
                    setCompanySearch(e.target.value);
                    setCompaniesVisibleCount(COMPANIES_PER_PAGE);
                  }}
                  placeholder={lang === 'en' ? 'Search business or category' : 'Raadi shirkad ama qayb'}
                  className="w-full text-sm text-navy placeholder:text-slate-400 focus:outline-none"
                />
              </label>

              <select
                value={companyCategoryFilter}
                onChange={(e) => {
                  setCompanyCategoryFilter(e.target.value);
                  setCompaniesVisibleCount(COMPANIES_PER_PAGE);
                }}
                aria-label="Business category filter"
                className="bg-white border border-line rounded-lg px-3 py-2 text-sm text-navy focus:outline-none"
              >
                <option value="All">{lang === 'en' ? 'All 15 categories' : 'Dhammaan 15 qaybood'}</option>
                {BUSINESS_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {lang === 'so' ? cat.nameSo : cat.name}
                  </option>
                ))}
              </select>

              <select
                value={companyCityFilter}
                onChange={(e) => {
                  setCompanyCityFilter(e.target.value);
                  setCompaniesVisibleCount(COMPANIES_PER_PAGE);
                }}
                aria-label="City filter"
                className="bg-white border border-line rounded-lg px-3 py-2 text-sm text-navy focus:outline-none"
              >
                <option value="All">{t.allCities}</option>
                {SOMALI_CITIES.filter((c) => c !== 'Remote').map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between mb-5">
              <p className="text-sm text-muted tabular-nums">
                {filteredCompanies.length} {lang === 'en' ? 'business profiles listed' : 'ganacsi ayaa ku jira'}
              </p>
              {(companySearch || companyCategoryFilter !== 'All' || companyCityFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setCompanySearch('');
                    setCompanyCategoryFilter('All');
                    setCompanyCityFilter('All');
                    setCompaniesVisibleCount(COMPANIES_PER_PAGE);
                  }}
                  className="text-xs font-semibold text-brand hover:underline cursor-pointer"
                >
                  {t.clearFilters}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleCompanies.map((company) => {
                const openCount = jobs.filter((j) => j.companyId === company.id).length;
                const compImgKey = `comp-dir-${company.id}`;
                return (
                  <div
                    key={company.id}
                    className="group bg-white border border-line rounded-xl overflow-hidden flex flex-col hover:border-brand/45 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => openCompanyProfile(company.id)}
                      aria-label={company.name}
                      className="relative aspect-[16/9] w-full bg-navy overflow-hidden shrink-0 cursor-pointer block"
                    >
                      {!imgErrors[compImgKey] && company.coverImage ? (
                        <img
                          src={company.coverImage}
                          alt={company.name}
                          referrerPolicy="no-referrer"
                          onError={() => setImgErrors((p) => ({ ...p, [compImgKey]: true }))}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div
                          className="w-full h-full"
                          style={{ background: `linear-gradient(125deg, ${company.color}, #101B35)` }}
                        />
                      )}
                    </button>

                    <div className="px-6 pb-6 flex-1 flex flex-col gap-3">
                      <div className="flex items-end gap-3 -mt-6 relative z-10">
                        <div
                          className="w-12 h-12 rounded-lg text-white font-display font-bold text-base flex items-center justify-center shrink-0 border-2 border-white shadow-sm"
                          style={{ backgroundColor: company.color }}
                          aria-hidden="true"
                        >
                          {company.initials}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <h2 className="font-display text-base font-bold text-navy group-hover:text-brand transition-colors truncate">
                          {company.name}
                        </h2>
                        <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                          <span>{company.city}</span>
                          <span aria-hidden="true">·</span>
                          {renderStatusText(company.listingStatus)}
                        </p>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed flex-1">
                        {lang === 'so' ? company.descriptionSo : company.description}
                      </p>

                      <div className="pt-3 border-t border-line flex items-center justify-between gap-2 text-xs">
                        <span className="text-muted truncate">
                          {getCategoryName(company.categoryId)}
                          {openCount > 0 ? ` · ${openCount} ${t.openRoles}` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => openCompanyProfile(company.id)}
                          className="font-semibold text-brand hover:underline cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {t.viewProfile}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredCompanies.length > companiesVisibleCount && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setCompaniesVisibleCount((prev) => prev + COMPANIES_PER_PAGE)}
                  className="px-6 py-2.5 text-sm font-semibold text-navy bg-surface border border-line rounded-lg hover:border-brand/50 cursor-pointer"
                >
                  {lang === 'en'
                    ? `Show more (${filteredCompanies.length - companiesVisibleCount} remaining)`
                    : 'Muuji kuwo dheeraad ah'}
                </button>
              </div>
            )}
          </section>
        )}

        {/* ==================== COMPANY DETAIL PROFILE ==================== */}
        {page === 'company-detail' && selectedCompany && (
          <section className="max-w-5xl mx-auto px-6 py-12 space-y-8">
            <button
              type="button"
              onClick={() => setPage('companies')}
              className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-navy cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{lang === 'en' ? 'Back to directory' : 'Ku noqo hagaha'}</span>
            </button>

            <div className="border border-line rounded-2xl overflow-hidden bg-white">
              <div className="relative h-48 md:h-56 w-full bg-navy overflow-hidden">
                {!imgErrors[`comp-detail-${selectedCompany.id}`] && selectedCompany.coverImage ? (
                  <img
                    src={selectedCompany.coverImage}
                    alt={`${selectedCompany.name} cover`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgErrors((p) => ({ ...p, [`comp-detail-${selectedCompany.id}`]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full"
                    style={{
                      background: `linear-gradient(120deg, ${selectedCompany.color}, #101B35)`,
                    }}
                  />
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-navy/60 via-navy/15 to-transparent"
                  aria-hidden="true"
                />
              </div>

              <div className="relative z-10 p-6 md:p-8 -mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="flex items-end gap-4">
                  <div
                    className="w-20 h-20 rounded-xl text-white font-display font-extrabold text-2xl flex items-center justify-center border-4 border-white shadow-sm shrink-0"
                    style={{ backgroundColor: selectedCompany.color }}
                  >
                    {selectedCompany.initials}
                  </div>
                  <div className="pb-1">
                    <h1 className="font-display text-2xl md:text-3xl font-extrabold text-navy">
                      {selectedCompany.name}
                    </h1>
                    <p className="text-sm text-muted mt-0.5 flex flex-wrap items-center gap-2">
                      <span>{getCategoryName(selectedCompany.categoryId)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedCompany.city}</span>
                      <span aria-hidden="true">·</span>
                      {renderStatusText(selectedCompany.listingStatus)}
                    </p>
                  </div>
                </div>

                {selectedCompany.website && (
                  <a
                    href={selectedCompany.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-navy border border-line rounded-lg hover:bg-surface whitespace-nowrap shrink-0"
                  >
                    <span>{lang === 'en' ? 'Website' : 'Bogga internetka'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="px-6 md:px-8 pb-8 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-line pt-6">
                <div className="md:col-span-2 space-y-4">
                  <h2 className="font-display text-base font-bold text-navy">
                    {lang === 'en' ? 'About this business' : 'Ku saabsan ganacsigan'}
                  </h2>
                  <p className="text-sm md:text-[15px] text-slate-600 leading-relaxed">
                    {lang === 'so' ? selectedCompany.descriptionSo : selectedCompany.description}
                  </p>
                  <p className="text-xs text-muted bg-surface border border-line rounded-lg p-3.5 leading-relaxed">
                    {lang === 'so' ? selectedCompany.contactNoteSo : selectedCompany.contactNote}
                  </p>
                </div>

                <div className="space-y-3 text-sm border-t md:border-t-0 md:border-l border-line pt-5 md:pt-0 md:pl-6">
                  <h2 className="font-display text-base font-bold text-navy">
                    {lang === 'en' ? 'Directory details' : 'Faahfaahinta'}
                  </h2>
                  <p className="text-muted">
                    <strong className="text-navy">{lang === 'en' ? 'Location:' : 'Goobta:'}</strong>{' '}
                    {selectedCompany.address}
                  </p>
                  <p className="text-muted">
                    <strong className="text-navy">{lang === 'en' ? 'Verification:' : 'Xaqiijin:'}</strong>{' '}
                    <a href={`mailto:${OFFICIAL_EMAIL}`} className="text-brand hover:underline break-all">
                      {OFFICIAL_EMAIL}
                    </a>
                  </p>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-accent rounded-lg hover:bg-emerald-600 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp: {OFFICIAL_PHONE}</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy">
                {lang === 'en' ? 'Sample vacancies for this listing' : 'Shaqooyinka tusaalaha ah'}
              </h2>
              {jobs.filter((j) => j.companyId === selectedCompany.id).length === 0 ? (
                <div className="p-8 text-center border border-dashed border-line rounded-xl bg-surface text-sm text-muted">
                  {lang === 'en'
                    ? 'No vacancies are currently posted for this listing. Employers can contact ShaqoHub to verify this profile and publish real roles.'
                    : 'Hadda wax shaqo ah kuma furna boggan.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {jobs.filter((j) => j.companyId === selectedCompany.id).map(renderJobCard)}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================== ABOUT PAGE ==================== */}
        {page === 'about' && (
          <section className="max-w-6xl mx-auto px-6 py-12 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
                <h1 className="font-display text-3xl md:text-4xl font-extrabold text-navy">
                  {t.aboutPageTitle}
                </h1>
                <p className="text-base text-muted leading-relaxed">{t.aboutPageSubtitle}</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {lang === 'en'
                    ? 'From Mogadishu and Hargeisa to Garowe, Kismayo, Bosaso, Baidoa, and Beledweyne, ShaqoHub organizes 15 business sectors honestly — clearly separating publicly listed companies, demonstration profiles, and verified employers.'
                    : 'Laga bilaabo Muqdisho iyo Hargeysa ilaa Garoowe, Kismaayo, Boosaaso, Baydhabo iyo Beledweyne, ShaqoHub wuxuu si hufan u habeeyaa 15 qaybood oo ganacsi.'}
                </p>
                <div className="pt-2 flex flex-wrap gap-4 text-sm">
                  <a href={`mailto:${OFFICIAL_EMAIL}`} className="inline-flex items-center gap-2 text-brand font-semibold hover:underline">
                    <Mail className="w-4 h-4" />
                    <span>{OFFICIAL_EMAIL}</span>
                  </a>
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-emerald-700 font-semibold hover:underline tabular-nums">
                    <MessageCircle className="w-4 h-4" />
                    <span>{OFFICIAL_PHONE}</span>
                  </a>
                </div>
              </div>
              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-line min-h-[260px]">
                {!imgErrors.coastal ? (
                  <img
                    src={COASTAL_IMG}
                    alt="Modern coastal skyline of Somalia business district"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((p) => ({ ...p, coastal: true }))}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-navy" />
                )}
              </div>
            </div>
          </section>
        )}

        {/* ==================== CONTACT PAGE ==================== */}
        {page === 'contact' && (
          <section className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-5">
              <h1 className="font-display text-3xl font-extrabold text-navy">
                {t.contactPageTitle}
              </h1>
              <p className="text-sm md:text-base text-muted leading-relaxed">
                {t.contactPageSubtitle}
              </p>

              <div className="pt-5 space-y-3 text-sm border-t border-line">
                <a href={`mailto:${OFFICIAL_EMAIL}`} className="flex items-center gap-2.5 text-navy hover:text-brand font-medium">
                  <Mail className="w-4 h-4 text-brand shrink-0" />
                  <span>{OFFICIAL_EMAIL}</span>
                </a>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-navy hover:text-emerald-700 font-medium tabular-nums">
                  <MessageCircle className="w-4 h-4 text-emerald-accent shrink-0" />
                  <span>WhatsApp: {OFFICIAL_PHONE}</span>
                </a>
                <p className="text-xs text-muted pt-1">Mogadishu, Somalia · Sat – Thu</p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-surface border border-line rounded-2xl p-6 md:p-8">
              {contactSent ? (
                <div className="py-8 space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-accent" />
                  <h2 className="font-display text-xl font-bold text-navy">{t.messageSentTitle}</h2>
                  <p className="text-sm text-muted leading-relaxed">{t.messageSentDesc}</p>
                  <button
                    type="button"
                    onClick={() => setContactSent(false)}
                    className="mt-2 px-4 py-2 text-sm font-semibold text-brand border border-brand/30 rounded-lg hover:bg-brand/5 cursor-pointer"
                  >
                    {lang === 'en' ? 'Send another message' : 'Dir fariin kale'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  {contactError && (
                    <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {contactError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1.5">
                        {lang === 'en' ? 'Full name' : 'Magaca oo buuxa'} *
                      </label>
                      <input
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1.5">
                        {lang === 'en' ? 'Email' : 'Email-ka'} *
                      </label>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted mb-1.5">
                      {lang === 'en' ? 'Subject' : 'Mawduuca'}
                    </label>
                    <input
                      type="text"
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted mb-1.5">
                      {lang === 'en' ? 'Message' : 'Fariinta'} *
                    </label>
                    <textarea
                      rows={4}
                      value={contactBody}
                      onChange={(e) => setContactBody(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover cursor-pointer"
                  >
                    {t.sendMessage}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* ==================== ROLE DASHBOARD ==================== */}
        {page === 'dashboard' && user && (user.role !== 'admin' || adminToken) && (
          <DashboardView
            user={user}
            lang={lang}
            companies={companies}
            jobs={jobs}
            savedIds={savedIds}
            applications={applications}
            contactMessages={contactMessages}
            onUpdateUser={setUser}
            onLogout={handleLogout}
            onOpenPostJob={() => setPostJobOpen(true)}
            onOpenJob={(job) => setSelectedJob(job)}
            onToggleSave={toggleSave}
            onWithdrawApplication={handleWithdrawApplication}
            onUpdateApplicationStatus={handleUpdateApplicationStatus}
            onUpdateJobStatus={handleUpdateJobStatus}
            onDeleteJob={handleDeleteJob}
            onAddCompany={handleAddCompany}
            onUpdateCompanyStatus={handleUpdateCompanyStatus}
            onDeleteCompany={handleDeleteCompany}
            onToggleMessageResolved={handleToggleMessageResolved}
          />
        )}
      </main>

      <Footer
        lang={lang}
        onChangeLang={setLang}
        onNavigate={handleNavigate}
        onOpenAdmin={() => setAdminAuthOpen(true)}
      />

      <JobModal
        job={selectedJob}
        lang={lang}
        user={user}
        isSaved={selectedJob ? savedIds.includes(selectedJob.id) : false}
        applicationStatus={selectedJob ? applicationByJobId.get(selectedJob.id)?.status : undefined}
        relatedJobs={relatedJobs}
        onClose={() => setSelectedJob(null)}
        onToggleSave={toggleSave}
        onSelectJob={(job) => setSelectedJob(job)}
        onSubmitApplication={handleSubmitApplication}
      />

      <PostJobModal
        open={postJobOpen}
        lang={lang}
        user={user}
        onClose={() => setPostJobOpen(false)}
        onCreateJob={handleCreateJob}
      />

      <AuthModal
        open={authModalOpen}
        lang={lang}
        initialMode={authInitialMode}
        notice={authNotice}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <AdminAuthModal
        open={adminAuthOpen}
        lang={lang}
        onClose={() => setAdminAuthOpen(false)}
        onAdminAuthenticated={handleAdminAuthenticated}
      />

      {appsDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-navy/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setAppsDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md h-full bg-white shadow-2xl overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h2 className="font-display text-lg font-bold text-navy">{t.myApplications}</h2>
              <button
                type="button"
                onClick={() => setAppsDrawerOpen(false)}
                aria-label="Close applications"
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-muted hover:text-navy hover:bg-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {applications.length === 0 ? (
              <p className="text-sm text-muted py-6">
                {lang === 'en'
                  ? 'You have not submitted any applications yet.'
                  : 'Weli ma aadan gudbin wax codsi ah.'}
              </p>
            ) : (
              <div className="divide-y divide-line">
                {applications.map((app) => (
                  <div key={app.jobId} className="py-4 flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-bold text-navy truncate">{app.jobTitle}</p>
                      <p className="text-xs text-muted">
                        {app.companyName} · {app.submittedAt}
                      </p>
                      <p className="text-xs text-emerald-700 font-semibold">
                        {app.status} · {app.cvName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleWithdrawApplication(app.jobId)}
                      className="text-xs font-medium text-red-700 hover:underline shrink-0 cursor-pointer"
                    >
                      {lang === 'en' ? 'Withdraw' : 'Ka noqo'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
