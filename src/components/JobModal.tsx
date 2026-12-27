import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Bookmark, CheckCircle2, Upload, X } from 'lucide-react';
import {
  ApplicationRecord,
  ApplicationStatus,
  DemoUser,
  Job,
  Lang,
  UI_COPY,
} from '../data/shaqohubData';

interface JobModalProps {
  job: Job | null;
  lang: Lang;
  user: DemoUser | null;
  isSaved: boolean;
  applicationStatus?: ApplicationStatus;
  relatedJobs: Job[];
  onClose: () => void;
  onToggleSave: (jobId: string) => void;
  onSelectJob: (job: Job) => void;
  onSubmitApplication: (record: ApplicationRecord) => void;
}

export function JobModal({
  job,
  lang,
  user,
  isSaved,
  applicationStatus,
  relatedJobs,
  onClose,
  onToggleSave,
  onSelectJob,
  onSubmitApplication,
}: JobModalProps) {
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [cvName, setCvName] = useState(user?.cvName || '');
  const [coverLetter, setCoverLetter] = useState('');
  const [error, setError] = useState('');
  const [justSubmitted, setJustSubmitted] = useState(false);

  if (!job) return null;

  const t = UI_COPY[lang];
  const isClosed = job.status === 'Closed' || job.status === 'Filled';
  const effectiveStatus = applicationStatus || (justSubmitted ? 'Submitted' : undefined);

  const salaryLabel =
    job.salaryMin && job.salaryMax
      ? `$${job.salaryMin.toLocaleString()} – $${job.salaryMax.toLocaleString()}/mo`
      : job.salaryMin
        ? `From $${job.salaryMin.toLocaleString()}/mo`
        : lang === 'en'
          ? 'Competitive salary'
          : 'Mushahar tartami kara';

  const handleOpenForm = () => {
    setFullName((prev) => prev || user?.fullName || '');
    setEmail((prev) => prev || user?.email || '');
    setPhone((prev) => prev || user?.phone || '');
    setCvName((prev) => prev || user?.cvName || '');
    setShowForm(true);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
      setError(
        lang === 'en'
          ? 'Please upload a PDF, DOC, or DOCX file.'
          : 'Fadlan soo geli fayl PDF, DOC, ama DOCX ah.'
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError(
        lang === 'en'
          ? 'CV file must be smaller than 5 MB.'
          : 'Faylka CV-ga waa inuu ka yaraadaa 5 MB.'
      );
      return;
    }
    setError('');
    setCvName(file.name);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !email.includes('@')) {
      setError(
        lang === 'en'
          ? 'Please enter your full name and a valid email address.'
          : 'Fadlan geli magacaaga oo buuxa iyo email sax ah.'
      );
      return;
    }
    if (!cvName) {
      setError(
        lang === 'en'
          ? 'Please attach your CV file (PDF or Word).'
          : 'Fadlan ku lifaaq faylkaaga CV-ga.'
      );
      return;
    }

    onSubmitApplication({
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.companyName,
      applicantName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      cvName,
      coverLetter: coverLetter.trim(),
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'Submitted',
    });

    setError('');
    setJustSubmitted(true);
    setShowForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-navy/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full bg-white overflow-y-auto shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-line px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-lg text-white font-display font-bold text-sm flex items-center justify-center shrink-0"
              style={{ backgroundColor: job.companyColor }}
              aria-hidden="true"
            >
              {job.companyInitials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-navy truncate">{job.companyName}</p>
              <p className="text-xs text-muted flex items-center gap-1.5">
                <span>{job.city}</span>
                <span aria-hidden="true">·</span>
                {job.listingStatus === 'verified' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-accent shrink-0" />
                    <span className="text-emerald-700 font-medium">{t.verifiedLabel}</span>
                  </>
                ) : (
                  <span className="text-muted font-medium">
                    {job.listingStatus === 'public' ? t.publicListingLabel : t.demoListingLabel}
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close job details"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-muted hover:text-navy hover:bg-surface transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 md:p-8 flex-1 space-y-8">
          <div className="rounded-xl overflow-hidden border border-line bg-navy aspect-[16/9]">
            <img
              src={job.image}
              alt={lang === 'so' ? job.titleSo : job.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <h2 id="job-modal-title" className="text-2xl md:text-3xl font-bold text-navy leading-tight">
              {lang === 'so' ? job.titleSo : job.title}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted tabular-nums">
              <span>{job.type}</span>
              <span aria-hidden="true">·</span>
              <span>{job.experience}</span>
              <span aria-hidden="true">·</span>
              <span className="text-navy font-medium">{salaryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {lang === 'en' ? 'Deadline:' : 'Xilliga ugu dambeeya:'} {job.deadline}
              </span>
              {isClosed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-red-700">{job.status}</span>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {effectiveStatus ? (
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-accent/10 text-emerald-800 text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {t.appliedLabel} ({effectiveStatus})
                  </span>
                </div>
              ) : isClosed ? (
                <span className="px-5 py-2.5 rounded-lg bg-surface border border-line text-muted text-sm font-semibold">
                  {lang === 'en' ? `Position ${job.status}` : 'Shaqadan waa la xiray'}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenForm}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.applyNow}
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleSave(job.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSaved
                    ? 'border-brand text-brand bg-brand/5'
                    : 'border-line text-navy hover:bg-surface'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? t.savedLabel : t.saveJob}</span>
              </button>
            </div>
          </div>

          {justSubmitted && (
            <div className="p-4 rounded-xl bg-emerald-accent/10 border border-emerald-accent/25 text-sm text-navy">
              <p className="font-semibold text-emerald-800">
                {lang === 'en' ? 'Application recorded' : 'Codsigaaga waa la kaydiyay'}
              </p>
              <p className="mt-1 text-muted">
                {lang === 'en'
                  ? `Your CV (${cvName}) has been attached with status Submitted. Track or withdraw it anytime in My Applications or your Dashboard.`
                  : `CV-gaaga (${cvName}) waa la kaydiyay waxaana heerkiisu yahay La Gudbiyay.`}
              </p>
            </div>
          )}

          {showForm && !effectiveStatus && !isClosed && (
            <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-surface border border-line space-y-4">
              <h3 className="text-base font-bold text-navy">
                {lang === 'en' ? 'Submit your application' : 'Gudbi codsigaaga'}
              </h3>

              {error && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">
                    {lang === 'en' ? 'Full name' : 'Magaca oo buuxa'} *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Amina Hassan"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">
                    {lang === 'en' ? 'Email address' : 'Email-ka'} *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  {lang === 'en' ? 'Phone number' : 'Lambarka taleefanka'}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+252..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  {lang === 'en' ? 'Upload CV (PDF, DOC, DOCX · max 5MB)' : 'Soo geli CV-gaaga (PDF, DOC, DOCX)'} *
                </label>
                <label className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-brand transition-colors">
                  <span className="text-sm text-muted truncate">
                    {cvName || (lang === 'en' ? 'Choose a CV file from your device' : 'Dooro faylka CV-gaaga')}
                  </span>
                  <Upload className="w-4 h-4 text-brand shrink-0" />
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="sr-only" />
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  {lang === 'en' ? 'Short cover note' : 'Warqad kooban'}
                </label>
                <textarea
                  rows={3}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder={
                    lang === 'en'
                      ? 'Share why you are a strong fit for this role...'
                      : 'Si kooban u sheeg sababta aad ugu habboon tahay shaqadan...'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                />
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Submit Application' : 'Gudbi Codsiga'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 text-sm font-medium text-muted hover:text-navy transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'Jooji'}
                </button>
              </div>
            </form>
          )}

          <section className="space-y-2 border-t border-line pt-6">
            <h3 className="text-base font-bold text-navy">
              {lang === 'en' ? 'About the role' : 'Faahfaahinta shaqada'}
            </h3>
            <p className="text-[15px] leading-relaxed text-slate-600">
              {lang === 'so' ? job.summarySo : job.summary}
            </p>
          </section>

          <section className="space-y-3 border-t border-line pt-6">
            <h3 className="text-base font-bold text-navy">
              {lang === 'en' ? 'Key responsibilities' : 'Mas’uuliyadaha muhiimka ah'}
            </h3>
            <ul className="space-y-2 text-[15px] text-slate-600 list-disc pl-5">
              {job.responsibilities.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-3 border-t border-line pt-6">
            <h3 className="text-base font-bold text-navy">
              {lang === 'en' ? 'Qualifications' : 'Shuruudaha laga rabo'}
            </h3>
            <ul className="space-y-2 text-[15px] text-slate-600 list-disc pl-5">
              {job.qualifications.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          {relatedJobs.length > 0 && (
            <section className="space-y-3 border-t border-line pt-6">
              <h3 className="text-base font-bold text-navy">
                {lang === 'en' ? 'Related listings' : 'Shaqooyin la mid ah'}
              </h3>
              <div className="divide-y divide-line border border-line rounded-xl overflow-hidden">
                {relatedJobs.slice(0, 3).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setJustSubmitted(false);
                      setError('');
                      onSelectJob(rel);
                    }}
                    className="w-full text-left px-4 py-3.5 hover:bg-surface transition-colors flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy truncate">
                        {lang === 'so' ? rel.titleSo : rel.title}
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        {rel.companyName} · {rel.city} · {rel.type}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-brand shrink-0">
                      {lang === 'en' ? 'View' : 'Eeg'}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
