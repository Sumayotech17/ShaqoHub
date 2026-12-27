import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORIES,
  DemoUser,
  ExperienceLevel,
  IMAGES,
  Job,
  JobType,
  Lang,
  SOMALI_CITIES,
} from '../data/shaqohubData';

interface PostJobModalProps {
  open: boolean;
  lang: Lang;
  user: DemoUser | null;
  onClose: () => void;
  onCreateJob: (job: Job) => void;
}

export function PostJobModal({ open, lang, user, onClose, onCreateJob }: PostJobModalProps) {
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [city, setCity] = useState<string>('Mogadishu');
  const [categoryId, setCategoryId] = useState('technology');
  const [type, setType] = useState<JobType>('Full-time');
  const [experience, setExperience] = useState<ExperienceLevel>('Mid');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [deadline, setDeadline] = useState('2027-02-28');
  const [summary, setSummary] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && user) {
      if (user.companyName && !companyName) setCompanyName(user.companyName);
      if (user.city) setCity(user.city);
    }
  }, [open, user, companyName]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !companyName.trim() || !summary.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter the job title, company name, and summary.'
          : 'Fadlan geli magaca shaqada, magaca shirkadda, iyo faahfaahinta.'
      );
      return;
    }

    const initials = companyName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() || '')
      .join('');

    const parsedResp = responsibilities
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const parsedQual = qualifications
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const newJob: Job = {
      id: `job-${Date.now()}`,
      title: title.trim(),
      titleSo: title.trim(),
      companyId: `custom-${Date.now()}`,
      companyName: companyName.trim(),
      companyInitials: initials || 'SH',
      companyColor: '#101B35',
      listingStatus: 'demo',
      image:
        categoryId === 'technology'
          ? IMAGES.softwareDev
          : categoryId === 'healthcare'
            ? IMAGES.pharmacy
            : categoryId === 'engineering'
              ? IMAGES.engineering
              : categoryId === 'ngo' || categoryId === 'education'
                ? IMAGES.educationNgo
                : categoryId === 'logistics'
                  ? IMAGES.portLogistics
                  : categoryId === 'finance'
                    ? IMAGES.coastalDistrict
                    : IMAGES.heroOffice,
      city,
      categoryId,
      type,
      experience,
      salaryMin: salaryMin ? Number(salaryMin) : undefined,
      salaryMax: salaryMax ? Number(salaryMax) : undefined,
      postedAt: 'Just now',
      postedAtSo: 'Hadda',
      deadline: deadline || '2027-02-28',
      featured: true,
      isDemo: false,
      status: 'Active',
      ownerId: user?.id,
      summary: summary.trim(),
      summarySo: summary.trim(),
      responsibilities:
        parsedResp.length > 0
          ? parsedResp
          : ['Deliver core responsibilities outlined with the hiring manager.'],
      qualifications:
        parsedQual.length > 0
          ? parsedQual
          : ['Relevant experience or academic background in this field.'],
    };

    onCreateJob(newJob);
    setTitle('');
    setSalaryMin('');
    setSalaryMax('');
    setSummary('');
    setResponsibilities('');
    setQualifications('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-job-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-line shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-line px-6 py-4 flex items-center justify-between">
          <h2 id="post-job-title" className="text-lg font-bold text-navy">
            {lang === 'en' ? 'Post a new vacancy' : 'Soo dhig shaqo cusub'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close post job form"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-muted hover:text-navy hover:bg-surface transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              {lang === 'en' ? 'Job title' : 'Magaca shaqada'} *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Accountant, Django Developer"
              className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {lang === 'en' ? 'Company name' : 'Magaca shirkadda'} *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Banadir Solutions"
                className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {lang === 'en' ? 'City' : 'Magaalada'}
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
              >
                {SOMALI_CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {lang === 'en' ? 'Category' : 'Qaybta'}
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-line rounded-lg bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {lang === 'so' ? cat.nameSo : cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {lang === 'en' ? 'Type' : 'Nooca'}
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as JobType)}
                className="w-full px-3 py-2.5 text-sm border border-line rounded-lg bg-white"
              >
                {(['Full-time', 'Part-time', 'Contract', 'Remote', 'Internship'] as JobType[]).map(
                  (jt) => <option key={jt} value={jt}>{jt}</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {lang === 'en' ? 'Level' : 'Heerka'}
              </label>
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
                className="w-full px-3 py-2.5 text-sm border border-line rounded-lg bg-white"
              >
                {(['Entry', 'Mid', 'Senior'] as ExperienceLevel[]).map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Min USD</label>
              <input
                type="number"
                min="0"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                placeholder="800"
                className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Max USD</label>
              <input
                type="number"
                min="0"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                placeholder="1400"
                className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Deadline</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-line rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">Role summary *</label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                Responsibilities (one per line)
              </label>
              <textarea
                rows={3}
                value={responsibilities}
                onChange={(e) => setResponsibilities(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-line rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                Qualifications (one per line)
              </label>
              <textarea
                rows={3}
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-line rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-muted hover:text-navy cursor-pointer"
            >
              {lang === 'en' ? 'Cancel' : 'Jooji'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover cursor-pointer"
            >
              {lang === 'en' ? 'Publish Vacancy' : 'Daabac Shaqada'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
