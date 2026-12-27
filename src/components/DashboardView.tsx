import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  LogOut,
  Mail,
  MessageCircle,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ApplicationRecord,
  ApplicationStatus,
  BUSINESS_CATEGORIES,
  Company,
  ContactMessageRecord,
  DemoUser,
  IMAGES,
  Job,
  JobStatus,
  Lang,
  ListingStatus,
  OFFICIAL_EMAIL,
  OFFICIAL_PHONE,
  SECTOR_IMAGES,
  SOMALI_CITIES,
  UI_COPY,
  WHATSAPP_URL,
} from '../data/shaqohubData';

interface DashboardViewProps {
  user: DemoUser;
  lang: Lang;
  companies: Company[];
  jobs: Job[];
  savedIds: string[];
  applications: ApplicationRecord[];
  contactMessages: ContactMessageRecord[];
  onUpdateUser: (user: DemoUser) => void;
  onLogout: () => void;
  onOpenPostJob: () => void;
  onOpenJob: (job: Job) => void;
  onToggleSave: (jobId: string) => void;
  onWithdrawApplication: (jobId: string) => void;
  onUpdateApplicationStatus: (jobId: string, applicantEmail: string, status: ApplicationStatus) => void;
  onUpdateJobStatus: (jobId: string, status: JobStatus) => void;
  onDeleteJob: (jobId: string) => void;
  onAddCompany: (company: Company) => void;
  onUpdateCompanyStatus: (companyId: string, status: ListingStatus) => void;
  onDeleteCompany: (companyId: string) => void;
  onToggleMessageResolved: (id: string) => void;
}

const APP_STATUSES: ApplicationStatus[] = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Accepted',
  'Rejected',
];

const JOB_STATUSES: JobStatus[] = ['Active', 'Closed', 'Filled'];

export function DashboardView({
  user,
  lang,
  companies,
  jobs,
  savedIds,
  applications,
  contactMessages,
  onUpdateUser,
  onLogout,
  onOpenPostJob,
  onOpenJob,
  onToggleSave,
  onWithdrawApplication,
  onUpdateApplicationStatus,
  onUpdateJobStatus,
  onDeleteJob,
  onAddCompany,
  onUpdateCompanyStatus,
  onDeleteCompany,
  onToggleMessageResolved,
}: DashboardViewProps) {
  const t = UI_COPY[lang];

  // Job Seeker Profile form
  const [profileName, setProfileName] = useState(user.fullName);
  const [profilePhone, setProfilePhone] = useState(user.phone);
  const [profileCity, setProfileCity] = useState(user.city);
  const [profileHeadline, setProfileHeadline] = useState(user.headline || '');
  const [profileSkills, setProfileSkills] = useState(user.skills || '');
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  // Admin: Add Company form
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [newCompName, setNewCompName] = useState('');
  const [newCompCategory, setNewCompCategory] = useState('supermarkets');
  const [newCompCity, setNewCompCity] = useState('Mogadishu');
  const [newCompAddress, setNewCompAddress] = useState('');
  const [newCompDesc, setNewCompDesc] = useState('');
  const [newCompStatus, setNewCompStatus] = useState<ListingStatus>('verified');
  const [adminTab, setAdminTab] = useState<'companies' | 'jobs' | 'messages'>('companies');
  const [employerTab, setEmployerTab] = useState<'vacancies' | 'applicants'>('vacancies');

  const getCategoryName = (id: string) => {
    const found = BUSINESS_CATEGORIES.find((c) => c.id === id);
    return found ? (lang === 'so' ? found.nameSo : found.name) : id;
  };

  // Profile completion score for Job Seeker
  const profileScore = useMemo(() => {
    const checks = [
      Boolean(user.fullName.trim()),
      Boolean(user.phone.trim()),
      Boolean(user.city.trim()),
      Boolean(user.headline?.trim()),
      Boolean(user.skills?.trim()),
      Boolean(user.cvName?.trim()),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [user]);

  const savedJobs = useMemo(
    () => jobs.filter((j) => savedIds.includes(j.id)),
    [jobs, savedIds]
  );

  // Recommended jobs matched by skills or city
  const recommendedJobs = useMemo(() => {
    const skillTokens = (user.skills || '')
      .toLowerCase()
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    return jobs
      .filter((j) => (j.status || 'Active') === 'Active')
      .map((job) => {
        const hay = `${job.title} ${job.summary} ${job.city} ${job.categoryId}`.toLowerCase();
        let score = 0;
        if (job.city.toLowerCase() === user.city.toLowerCase()) score += 2;
        for (const tok of skillTokens) {
          if (hay.includes(tok)) score += 3;
        }
        return { job, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.job);
  }, [jobs, user.skills, user.city]);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      ...user,
      fullName: profileName.trim() || user.fullName,
      phone: profilePhone.trim(),
      city: profileCity,
      headline: profileHeadline.trim(),
      skills: profileSkills.trim(),
    });
    setProfileSavedNotice(true);
    setTimeout(() => setProfileSavedNotice(false), 3000);
  };

  const handleProfileCvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !/\.(pdf|doc|docx)$/i.test(file.name)) return;
    onUpdateUser({ ...user, cvName: file.name });
  };

  const handleCreateCompany = (e: FormEvent) => {
    e.preventDefault();
    if (!newCompName.trim() || !newCompDesc.trim()) return;
    const initials = newCompName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    onAddCompany({
      id: `comp-${Date.now()}`,
      name: newCompName.trim(),
      initials: initials || 'SH',
      color: '#101B35',
      categoryId: newCompCategory,
      city: newCompCity,
      address: newCompAddress.trim() || `${newCompCity}, Somalia`,
      description: newCompDesc.trim(),
      descriptionSo: newCompDesc.trim(),
      listingStatus: newCompStatus,
      coverImage: SECTOR_IMAGES[newCompCategory] || IMAGES.heroOffice,
      contactNote:
        newCompStatus === 'verified'
          ? 'Verified by ShaqoHub Administration.'
          : newCompStatus === 'public'
            ? 'Public directory profile.'
            : 'Demonstration listing.',
      contactNoteSo:
        newCompStatus === 'verified'
          ? 'Waxaa xaqiijiyay maamulka ShaqoHub.'
          : 'Xog diiwaangashan.',
    });

    setNewCompName('');
    setNewCompAddress('');
    setNewCompDesc('');
    setShowAddCompany(false);
  };

  const statusTextColor = (status: ApplicationStatus) => {
    if (status === 'Accepted' || status === 'Shortlisted') return 'text-emerald-700 font-semibold';
    if (status === 'Rejected') return 'text-red-700 font-semibold';
    if (status === 'Under Review') return 'text-brand font-semibold';
    return 'text-navy font-medium';
  };

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs font-semibold text-brand">
            {user.role === 'employer'
              ? lang === 'en' ? 'Employer Dashboard' : 'Dashboard-ka Shirkadda'
              : user.role === 'admin'
                ? lang === 'en' ? 'Administrator Dashboard' : 'Dashboard-ka Maamulka'
                : lang === 'en' ? 'Job Seeker Dashboard' : 'Dashboard-ka Shaqo-doonka'}
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-navy mt-1">
            {lang === 'en' ? `Welcome, ${user.fullName}` : `Ku soo dhawoow, ${user.fullName}`}
          </h1>
          <p className="text-sm text-muted mt-0.5">
            {user.email} · {user.city}
            {user.companyName ? ` · ${user.companyName}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {(user.role === 'employer' || user.role === 'admin') && (
            <button
              type="button"
              onClick={onOpenPostJob}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'en' ? 'Post a Vacancy' : 'Soo Dhig Shaqo'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-navy border border-line rounded-lg hover:bg-surface transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'en' ? 'Log out' : 'Ka bax'}</span>
          </button>
        </div>
      </div>

      {/* ==================== JOB SEEKER DASHBOARD ==================== */}
      {user.role === 'seeker' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">{lang === 'en' ? 'Profile completion' : 'Buuxinta xogta'}</p>
              <p className="font-display text-2xl md:text-3xl font-extrabold text-navy mt-1 tabular-nums">
                {profileScore}%
              </p>
              <div className="mt-2.5 h-1.5 bg-line rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-accent rounded-full transition-all"
                  style={{ width: `${profileScore}%` }}
                />
              </div>
            </div>
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">{t.myApplications}</p>
              <p className="font-display text-2xl md:text-3xl font-extrabold text-navy mt-1 tabular-nums">
                {applications.length}
              </p>
            </div>
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">{lang === 'en' ? 'Shortlisted / Accepted' : 'La soo xulay / Aqbalay'}</p>
              <p className="font-display text-2xl md:text-3xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                {applications.filter((a) => a.status === 'Shortlisted' || a.status === 'Accepted').length}
              </p>
            </div>
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">{t.savedJobsBtn}</p>
              <p className="font-display text-2xl md:text-3xl font-extrabold text-navy mt-1 tabular-nums">
                {savedJobs.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Profile & CV Management */}
            <div className="lg:col-span-5 bg-white border border-line rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-navy">
                  {lang === 'en' ? 'Career profile & CV' : 'Xogtaada & CV-gaaga'}
                </h2>
                {profileSavedNotice && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'Saved' : 'La kaydiyay'}
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-muted mb-1">
                    {lang === 'en' ? 'Full name' : 'Magaca oo buuxa'}
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:border-brand"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">
                      {lang === 'en' ? 'Phone' : 'Taleefan'}
                    </label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">
                      {lang === 'en' ? 'City' : 'Magaalo'}
                    </label>
                    <select
                      value={profileCity}
                      onChange={(e) => setProfileCity(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-line rounded-lg bg-white focus:outline-none focus:border-brand"
                    >
                      {SOMALI_CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted mb-1">
                    {lang === 'en' ? 'Professional headline' : 'Cinwaanka xirfadda'}
                  </label>
                  <input
                    type="text"
                    value={profileHeadline}
                    onChange={(e) => setProfileHeadline(e.target.value)}
                    placeholder="e.g. Junior Django Developer"
                    className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted mb-1">
                    {lang === 'en' ? 'Skills (comma separated)' : 'Xirfadahaaga'}
                  </label>
                  <input
                    type="text"
                    value={profileSkills}
                    onChange={(e) => setProfileSkills(e.target.value)}
                    placeholder="Python, Django, Accounting, Logistics"
                    className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted mb-1">
                    {lang === 'en' ? 'Default CV file' : 'Faylka CV-gaaga'}
                  </label>
                  <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-surface border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-brand transition-colors">
                    <span className="text-xs text-navy truncate">
                      {user.cvName || (lang === 'en' ? 'Upload PDF, DOC, or DOCX' : 'Soo geli PDF/Word')}
                    </span>
                    <Upload className="w-4 h-4 text-brand shrink-0" />
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleProfileCvUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-navy rounded-lg hover:bg-navy-soft transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Save Profile' : 'Kaydi Xogta'}
                </button>
              </form>
            </div>

            {/* Applications Tracker & Saved Jobs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white border border-line rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-line">
                  <h2 className="font-display text-base font-bold text-navy">
                    {lang === 'en' ? 'Application tracker' : 'La socodka codsiyada'}
                  </h2>
                </div>
                {applications.length === 0 ? (
                  <p className="p-6 text-sm text-muted">
                    {lang === 'en'
                      ? 'You have not applied to any listings yet. Open any vacancy to attach your CV.'
                      : 'Weli ma aadan codsan shaqo.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-surface text-xs text-muted border-b border-line">
                        <tr>
                          <th className="px-5 py-3 font-medium">Role</th>
                          <th className="px-4 py-3 font-medium">CV</th>
                          <th className="px-4 py-3 font-medium">Status</th>
                          <th className="px-5 py-3 font-medium text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {applications.map((app) => (
                          <tr key={app.jobId} className="hover:bg-surface/60">
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-navy">{app.jobTitle}</p>
                              <p className="text-xs text-muted">{app.companyName} · {app.submittedAt}</p>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-muted">{app.cvName}</td>
                            <td className={`px-4 py-3.5 text-xs ${statusTextColor(app.status)}`}>
                              {app.status}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => onWithdrawApplication(app.jobId)}
                                className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                              >
                                {lang === 'en' ? 'Withdraw' : 'Ka noqo'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="bg-white border border-line rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-line">
                  <h2 className="font-display text-base font-bold text-navy">
                    {lang === 'en' ? 'Recommended for your skills & city' : 'Shaqooyinka kuu habboon'}
                  </h2>
                </div>
                <div className="divide-y divide-line">
                  {recommendedJobs.map((job) => (
                    <div
                      key={job.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-surface/60"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-navy truncate">
                          {lang === 'so' ? job.titleSo : job.title}
                        </p>
                        <p className="text-xs text-muted">
                          {job.companyName} · {job.city} · {job.type}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenJob(job)}
                          className="text-xs font-semibold text-brand hover:underline cursor-pointer"
                        >
                          {lang === 'en' ? 'View' : 'Eeg'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {savedJobs.length > 0 && (
                <div className="bg-white border border-line rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-line">
                    <h2 className="font-display text-base font-bold text-navy">
                      {t.savedJobsBtn}
                    </h2>
                  </div>
                  <div className="divide-y divide-line">
                    {savedJobs.map((job) => (
                      <div key={job.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-navy truncate">{job.title}</p>
                          <p className="text-xs text-muted">{job.companyName} · {job.city}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenJob(job)}
                            className="text-xs font-semibold text-brand hover:underline cursor-pointer"
                          >
                            {lang === 'en' ? 'Open' : 'Fur'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSave(job.id)}
                            className="text-xs text-muted hover:text-red-700 cursor-pointer"
                          >
                            {lang === 'en' ? 'Remove' : 'Ka saar'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== EMPLOYER DASHBOARD ==================== */}
      {user.role === 'employer' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">{lang === 'en' ? 'Total listings' : 'Wadarta shaqooyinka'}</p>
              <p className="font-display text-3xl font-extrabold text-navy mt-1 tabular-nums">{jobs.length}</p>
            </div>
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">{lang === 'en' ? 'Active vacancies' : 'Kuwa furan'}</p>
              <p className="font-display text-3xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                {jobs.filter((j) => (j.status || 'Active') === 'Active').length}
              </p>
            </div>
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">{lang === 'en' ? 'Closed / Filled' : 'La xiray'}</p>
              <p className="font-display text-3xl font-extrabold text-navy mt-1 tabular-nums">
                {jobs.filter((j) => j.status === 'Closed' || j.status === 'Filled').length}
              </p>
            </div>
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">{lang === 'en' ? 'Total applicants' : 'Wadarta codsadayaasha'}</p>
              <p className="font-display text-3xl font-extrabold text-navy mt-1 tabular-nums">
                {applications.length}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-surface border border-line rounded-lg">
            <button
              type="button"
              onClick={() => setEmployerTab('vacancies')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                employerTab === 'vacancies' ? 'bg-white text-navy shadow-xs' : 'text-muted hover:text-navy'
              }`}
            >
              {lang === 'en' ? 'Manage Vacancies' : 'Maamul Shaqooyinka'}
            </button>
            <button
              type="button"
              onClick={() => setEmployerTab('applicants')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                employerTab === 'applicants' ? 'bg-white text-navy shadow-xs' : 'text-muted hover:text-navy'
              }`}
            >
              {lang === 'en' ? `Applicants (${applications.length})` : `Codsadayaasha (${applications.length})`}
            </button>
          </div>

          {employerTab === 'vacancies' && (
            <div className="bg-white border border-line rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface text-xs text-muted border-b border-line">
                    <tr>
                      <th className="px-5 py-3 font-medium">Vacancy</th>
                      <th className="px-4 py-3 font-medium">City / Type</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {jobs.map((job) => (
                      <tr key={job.id} className="hover:bg-surface/50">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-navy">{job.title}</p>
                          <p className="text-xs text-muted">{job.companyName}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted">
                          {job.city} · {job.type}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={job.status || 'Active'}
                            onChange={(e) => onUpdateJobStatus(job.id, e.target.value as JobStatus)}
                            className="text-xs border border-line rounded-md px-2 py-1 bg-white focus:outline-none focus:border-brand"
                          >
                            {JOB_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onOpenJob(job)}
                            className="text-xs font-semibold text-brand hover:underline mr-3 cursor-pointer"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteJob(job.id)}
                            aria-label={`Delete ${job.title}`}
                            className="inline-flex items-center text-muted hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {employerTab === 'applicants' && (
            <div className="bg-white border border-line rounded-xl overflow-hidden">
              {applications.length === 0 ? (
                <p className="p-8 text-sm text-muted text-center">
                  {lang === 'en'
                    ? 'No applications submitted yet. Apply to any listing to test applicant review and status updates.'
                    : 'Weli lama soo gudbin codsiyo.'}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-surface text-xs text-muted border-b border-line">
                      <tr>
                        <th className="px-5 py-3 font-medium">Applicant</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">CV</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {applications.map((app) => (
                        <tr key={`${app.jobId}-${app.email}`}>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-navy">{app.applicantName}</p>
                            <p className="text-xs text-muted">{app.email} · {app.phone || '—'}</p>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-navy">{app.jobTitle}</td>
                          <td className="px-4 py-3.5 text-xs text-muted">{app.cvName}</td>
                          <td className="px-5 py-3.5">
                            <select
                              value={app.status}
                              onChange={(e) =>
                                onUpdateApplicationStatus(
                                  app.jobId,
                                  app.email,
                                  e.target.value as ApplicationStatus
                                )
                              }
                              className="text-xs border border-line rounded-md px-2 py-1 bg-white focus:outline-none focus:border-brand"
                            >
                              {APP_STATUSES.map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== ADMINISTRATOR DASHBOARD ==================== */}
      {user.role === 'admin' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">Listed businesses</p>
              <p className="font-display text-3xl font-extrabold text-navy mt-1 tabular-nums">{companies.length}</p>
            </div>
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">Verified businesses</p>
              <p className="font-display text-3xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                {companies.filter((c) => c.listingStatus === 'verified').length}
              </p>
            </div>
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">Job listings</p>
              <p className="font-display text-3xl font-extrabold text-navy mt-1 tabular-nums">{jobs.length}</p>
            </div>
            <div className="p-5 bg-surface border border-line rounded-xl">
              <p className="text-xs text-muted">Contact messages</p>
              <p className="font-display text-3xl font-extrabold text-navy mt-1 tabular-nums">
                {contactMessages.length}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-surface border border-line rounded-lg">
              {(['companies', 'jobs', 'messages'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setAdminTab(tab)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                    adminTab === tab ? 'bg-white text-navy shadow-xs' : 'text-muted hover:text-navy'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {adminTab === 'companies' && (
              <button
                type="button"
                onClick={() => setShowAddCompany((p) => !p)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-navy rounded-lg hover:bg-navy-soft cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Business</span>
              </button>
            )}
          </div>

          {adminTab === 'companies' && showAddCompany && (
            <form onSubmit={handleCreateCompany} className="p-6 bg-surface border border-line rounded-xl space-y-4">
              <h3 className="font-display text-base font-bold text-navy">Add a new company or shop</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newCompName}
                  onChange={(e) => setNewCompName(e.target.value)}
                  placeholder="Business name *"
                  className="px-3 py-2 text-sm bg-white border border-line rounded-lg"
                />
                <select
                  value={newCompCategory}
                  onChange={(e) => setNewCompCategory(e.target.value)}
                  className="px-3 py-2 text-sm bg-white border border-line rounded-lg"
                >
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={newCompCity}
                  onChange={(e) => setNewCompCity(e.target.value)}
                  className="px-3 py-2 text-sm bg-white border border-line rounded-lg"
                >
                  {SOMALI_CITIES.filter((c) => c !== 'Remote').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newCompAddress}
                  onChange={(e) => setNewCompAddress(e.target.value)}
                  placeholder="Street address or district"
                  className="px-3 py-2 text-sm bg-white border border-line rounded-lg"
                />
                <select
                  value={newCompStatus}
                  onChange={(e) => setNewCompStatus(e.target.value as ListingStatus)}
                  className="px-3 py-2 text-sm bg-white border border-line rounded-lg"
                >
                  <option value="verified">Verified Employer</option>
                  <option value="public">Public Listing</option>
                  <option value="demo">Demo Profile</option>
                </select>
              </div>
              <textarea
                rows={2}
                required
                value={newCompDesc}
                onChange={(e) => setNewCompDesc(e.target.value)}
                placeholder="Short description *"
                className="w-full px-3 py-2 text-sm bg-white border border-line rounded-lg"
              />
              <div className="flex items-center gap-3">
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-brand rounded-lg cursor-pointer">
                  Save Business
                </button>
                <button type="button" onClick={() => setShowAddCompany(false)} className="text-xs text-muted hover:text-navy cursor-pointer">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {adminTab === 'companies' && (
            <div className="bg-white border border-line rounded-xl overflow-hidden">
              <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface text-xs text-muted border-b border-line sticky top-0">
                    <tr>
                      <th className="px-5 py-3 font-medium">Business</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">City</th>
                      <th className="px-4 py-3 font-medium">Verification</th>
                      <th className="px-5 py-3 font-medium text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {companies.map((c) => (
                      <tr key={c.id}>
                        <td className="px-5 py-3 font-semibold text-navy">{c.name}</td>
                        <td className="px-4 py-3 text-xs text-muted">{getCategoryName(c.categoryId)}</td>
                        <td className="px-4 py-3 text-xs text-muted">{c.city}</td>
                        <td className="px-4 py-3">
                          <select
                            value={c.listingStatus}
                            onChange={(e) =>
                              onUpdateCompanyStatus(c.id, e.target.value as ListingStatus)
                            }
                            className="text-xs border border-line rounded-md px-2 py-1 bg-white"
                          >
                            <option value="public">Public Listing</option>
                            <option value="demo">Demo Profile</option>
                            <option value="verified">Verified</option>
                          </select>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteCompany(c.id)}
                            aria-label={`Delete ${c.name}`}
                            className="text-muted hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminTab === 'jobs' && (
            <div className="bg-white border border-line rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface text-xs text-muted border-b border-line">
                    <tr>
                      <th className="px-5 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Company</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {jobs.map((job) => (
                      <tr key={job.id}>
                        <td className="px-5 py-3 font-semibold text-navy">{job.title}</td>
                        <td className="px-4 py-3 text-xs text-muted">{job.companyName}</td>
                        <td className="px-4 py-3">
                          <select
                            value={job.status || 'Active'}
                            onChange={(e) => onUpdateJobStatus(job.id, e.target.value as JobStatus)}
                            className="text-xs border border-line rounded-md px-2 py-1 bg-white"
                          >
                            {JOB_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteJob(job.id)}
                            className="text-muted hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminTab === 'messages' && (
            <div className="bg-white border border-line rounded-xl overflow-hidden">
              {contactMessages.length === 0 ? (
                <p className="p-8 text-sm text-muted text-center">No contact messages yet.</p>
              ) : (
                <div className="divide-y divide-line">
                  {contactMessages.map((msg) => (
                    <div key={msg.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-navy">
                          {msg.subject || 'Inquiry'} — {msg.name}
                        </p>
                        <p className="text-xs text-muted">{msg.email} · {msg.sentAt}</p>
                        <p className="text-sm text-slate-600 pt-1">{msg.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleMessageResolved(msg.id)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border shrink-0 cursor-pointer ${
                          msg.resolved
                            ? 'border-emerald-300 text-emerald-700 bg-emerald-accent/10'
                            : 'border-line text-navy hover:bg-surface'
                        }`}
                      >
                        {msg.resolved ? 'Resolved' : 'Mark Resolved'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Official Platform Support Footer Bar */}
      <div className="p-6 bg-surface border border-line rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-bold text-navy">
            {lang === 'en' ? 'Employer & platform support' : 'Taageerada ShaqoHub'}
          </h2>
          <p className="text-sm text-muted flex flex-wrap items-center gap-x-4 gap-y-1">
            <a href={`mailto:${OFFICIAL_EMAIL}`} className="inline-flex items-center gap-1.5 hover:text-brand">
              <Mail className="w-3.5 h-3.5" />
              <span>{OFFICIAL_EMAIL}</span>
            </a>
            <span className="tabular-nums">WhatsApp: {OFFICIAL_PHONE}</span>
          </p>
        </div>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-accent rounded-lg hover:bg-emerald-600 whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp Support</span>
        </a>
      </div>
    </section>
  );
}
