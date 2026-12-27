import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  DemoUser,
  Lang,
  SOMALI_CITIES,
} from '../data/shaqohubData';

interface AuthModalProps {
  open: boolean;
  lang: Lang;
  initialMode?: 'login' | 'signup';
  notice?: string;
  onClose: () => void;
  onAuthSuccess: (user: DemoUser) => void;
}

export function AuthModal({
  open,
  lang,
  initialMode = 'login',
  notice,
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [role, setRole] = useState<'seeker' | 'employer'>('seeker');

  // Shared
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Mogadishu');
  const [rememberMe, setRememberMe] = useState(true);

  // Seeker
  const [skills, setSkills] = useState('');

  // Employer
  const [companyName, setCompanyName] = useState('');
  const [companyCategory, setCompanyCategory] = useState('supermarkets');

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
      setInfo('');
    }
  }, [open, initialMode]);

  if (!open) return null;

  const resetMessages = () => {
    setError('');
    setInfo('');
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!email.trim() || !password.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter your email and password.'
          : 'Fadlan geli email-kaaga iyo eraygaaga sirta ah.'
      );
      return;
    }

    onAuthSuccess({
      id: `user-${Date.now()}`,
      role,
      fullName: fullName.trim() || email.split('@')[0],
      email: email.trim(),
      phone: phone.trim(),
      city,
      skills,
      companyName: role === 'employer' ? companyName || 'Your Business' : undefined,
      companyCategory: role === 'employer' ? companyCategory : undefined,
    });
    onClose();
  };

  const handleSignup = (e: FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!fullName.trim() || !email.trim() || !email.includes('@') || !phone.trim()) {
      setError(
        lang === 'en'
          ? 'Please fill in your name, valid email address, and phone number.'
          : 'Fadlan buuxi magaca, email sax ah, iyo taleefanka.'
      );
      return;
    }
    if (role === 'employer' && !companyName.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter your company or business name.'
          : 'Fadlan geli magaca shirkaddaada ama ganacsigaaga.'
      );
      return;
    }
    if (password.length < 8) {
      setError(
        lang === 'en'
          ? 'Password must be at least 8 characters long.'
          : 'Erayga sirta ah waa inuu ka koobnaadaa ugu yaraan 8 xaraf.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setError(
        lang === 'en' ? 'Passwords do not match.' : 'Erayada sirta ah isma laha.'
      );
      return;
    }

    onAuthSuccess({
      id: `user-${Date.now()}`,
      role,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city,
      skills: role === 'seeker' ? skills.trim() : undefined,
      companyName: role === 'employer' ? companyName.trim() : undefined,
      companyCategory: role === 'employer' ? companyCategory : undefined,
    });
    onClose();
  };

  const handleForgot = (e: FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!email.trim() || !email.includes('@')) {
      setError(
        lang === 'en'
          ? 'Enter the email address associated with your account.'
          : 'Geli email-ka ku xiran akoonkaaga.'
      );
      return;
    }
    setInfo(
      lang === 'en'
        ? `Password reset instructions are handled by Django's SMTP email backend in production. Preview recorded for ${email}.`
        : `Tilmaamaha dib-u-dejinta erayga sirta ah waxaa dira nidaamka Django email-ka. Waa la diiwaangeliyay: ${email}.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-line shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-line px-6 py-4 flex items-center justify-between">
          <h2 id="auth-modal-title" className="font-display text-lg font-bold text-navy">
            {mode === 'login' && (lang === 'en' ? 'Sign in to ShaqoHub' : 'Gal ShaqoHub')}
            {mode === 'signup' && (lang === 'en' ? 'Create your account' : 'Samayso akoon cusub')}
            {mode === 'forgot' && (lang === 'en' ? 'Reset password' : 'Dib u deji erayga sirta')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-muted hover:text-navy hover:bg-surface cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {notice && mode !== 'forgot' && (
            <p className="text-sm text-navy bg-brand/8 border border-brand/20 rounded-lg px-3.5 py-2.5 leading-relaxed">
              {notice}
            </p>
          )}

          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-1 p-1 bg-surface border border-line rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  resetMessages();
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'signup' ? 'bg-white text-navy shadow-xs' : 'text-muted hover:text-navy'
                }`}
              >
                {lang === 'en' ? 'Create Account' : 'Isdiiwaangeli'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  resetMessages();
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mode === 'login' ? 'bg-white text-navy shadow-xs' : 'text-muted hover:text-navy'
                }`}
              >
                {lang === 'en' ? 'Sign In' : 'Gal'}
              </button>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </p>
          )}

          {info && (
            <p className="text-sm text-emerald-800 bg-emerald-accent/10 border border-emerald-accent/30 rounded-lg px-3.5 py-2.5">
              {info}
            </p>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('seeker')}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    role === 'seeker'
                      ? 'border-brand bg-brand/5 text-brand'
                      : 'border-line text-muted hover:text-navy'
                  }`}
                >
                  {lang === 'en' ? 'Job Seeker' : 'Shaqo-doon'}
                </button>
                <button
                  type="button"
                  onClick={() => setRole('employer')}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    role === 'employer'
                      ? 'border-brand bg-brand/5 text-brand'
                      : 'border-line text-muted hover:text-navy'
                  }`}
                >
                  {lang === 'en' ? 'Employer / Business' : 'Shirkad / Ganacsi'}
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  {lang === 'en' ? 'Email or username' : 'Email ama username'}
                </label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  {lang === 'en' ? 'Password' : 'Erayga sirta'}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-line text-brand focus:ring-brand"
                  />
                  <span>{lang === 'en' ? 'Remember me' : 'I xasuuso'}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    resetMessages();
                  }}
                  className="font-semibold text-brand hover:underline cursor-pointer"
                >
                  {lang === 'en' ? 'Forgot password?' : 'Ma ilowday erayga sirta?'}
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Sign In' : 'Gal'}
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('seeker')}
                  className={`py-2.5 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    role === 'seeker'
                      ? 'border-brand bg-brand/5 text-brand'
                      : 'border-line text-muted hover:text-navy'
                  }`}
                >
                  {lang === 'en' ? 'Job Seeker' : 'Shaqo-doon'}
                </button>
                <button
                  type="button"
                  onClick={() => setRole('employer')}
                  className={`py-2.5 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    role === 'employer'
                      ? 'border-brand bg-brand/5 text-brand'
                      : 'border-line text-muted hover:text-navy'
                  }`}
                >
                  {lang === 'en' ? 'Employer / Business' : 'Shirkad / Ganacsi'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">
                    {role === 'employer'
                      ? lang === 'en' ? 'Contact person name' : 'Magaca qofka xiriirka'
                      : lang === 'en' ? 'Full name' : 'Magaca oo buuxa'} *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">
                    {lang === 'en' ? 'Phone number' : 'Lambarka taleefanka'} *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+252..."
                    className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  {role === 'employer'
                    ? lang === 'en' ? 'Business email' : 'Email-ka ganacsiga'
                    : lang === 'en' ? 'Email address' : 'Email-ka'} *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                />
              </div>

              {role === 'employer' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1.5">
                      {lang === 'en' ? 'Company / shop name' : 'Magaca shirkadda'} *
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1.5">
                      {lang === 'en' ? 'Business category' : 'Qaybta ganacsiga'}
                    </label>
                    <select
                      value={companyCategory}
                      onChange={(e) => setCompanyCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                    >
                      {BUSINESS_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {lang === 'so' ? cat.nameSo : cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">
                    {lang === 'en' ? 'Key skills (comma separated)' : 'Xirfadahaaga muhiimka ah'}
                  </label>
                  <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Python, Django, Accounting, Customer Service"
                    className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  {lang === 'en' ? 'City' : 'Magaalada'}
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                >
                  {SOMALI_CITIES.filter((c) => c !== 'Remote').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">
                    {lang === 'en' ? 'Password (min 8 chars)' : 'Erayga sirta'} *
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">
                    {lang === 'en' ? 'Confirm password' : 'Xaqiiji erayga sirta'} *
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
              >
                {role === 'employer'
                  ? lang === 'en' ? 'Create Employer Account' : 'Samayso Akoon Shirkad'
                  : lang === 'en' ? 'Create Job Seeker Account' : 'Samayso Akoon Shaqo-doon'}
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <p className="text-sm text-muted">
                {lang === 'en'
                  ? 'Enter your account email to preview Django’s password reset flow.'
                  : 'Geli email-kaaga si aad dib ugu dejiso eraygaaga sirta.'}
              </p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
              />
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold text-white bg-brand rounded-lg hover:bg-brand-hover transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Send Reset Instructions' : 'Dir Tilmaamaha'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  resetMessages();
                }}
                className="w-full text-xs font-semibold text-muted hover:text-navy cursor-pointer"
              >
                {lang === 'en' ? 'Back to Sign In' : 'Ku noqo Gal'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
