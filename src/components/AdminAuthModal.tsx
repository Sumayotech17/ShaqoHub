import { useEffect, useState, type FormEvent } from 'react';
import { Lock, X } from 'lucide-react';
import { Lang } from '../data/shaqohubData';

interface AdminAuthModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onAdminAuthenticated: (payload: { token: string; email: string }) => void;
}

export function AdminAuthModal({
  open,
  lang,
  onClose,
  onAdminAuthenticated,
}: AdminAuthModalProps) {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoadingStatus(true);
    setError('');
    setPassword('');
    setConfirmPassword('');

    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        if (active) {
          setConfigured(Boolean(data?.configured));
          setLoadingStatus(false);
        }
      })
      .catch(() => {
        if (active) {
          setError(
            lang === 'en'
              ? 'Unable to reach the server. Please try again.'
              : 'Lama xiriiri karin server-ka. Fadlan isku day mar kale.'
          );
          setLoadingStatus(false);
        }
      });

    return () => {
      active = false;
    };
  }, [open, lang]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError(
        lang === 'en'
          ? 'Please enter both your email and password.'
          : 'Fadlan geli email-ka iyo erayga sirta.'
      );
      return;
    }

    if (!configured) {
      if (password.length < 8) {
        setError(
          lang === 'en'
            ? 'Password must be at least 8 characters.'
            : 'Erayga sirta waa inuu ka koobnaadaa ugu yaraan 8 xaraf.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setError(
          lang === 'en' ? 'Passwords do not match.' : 'Erayada sirta isma laha.'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint = configured ? '/api/admin/login' : '/api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        email?: string;
        error?: string;
      };

      if (!res.ok || !data.token || !data.email) {
        setError(
          data.error ||
            (lang === 'en'
              ? 'Invalid admin email or password.'
              : 'Email ama eray sir khaldan.')
        );
        setSubmitting(false);
        return;
      }

      setPassword('');
      setConfirmPassword('');
      onAdminAuthenticated({ token: data.token, email: data.email });
      onClose();
    } catch {
      setError(
        lang === 'en'
          ? 'Network error while verifying credentials.'
          : 'Khalad xiriir ah ayaa dhacay.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-line shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-navy" />
            <h2 id="admin-auth-title" className="font-display text-base font-bold text-navy">
              {loadingStatus
                ? 'Administrator Access'
                : configured
                  ? 'Administrator Sign In'
                  : 'Set Up Secret Admin Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin sign in"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-muted hover:text-navy hover:bg-surface cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loadingStatus ? (
            <p className="text-sm text-muted py-4 text-center">Checking status…</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!configured && (
                <p className="text-xs text-slate-600 bg-surface border border-line rounded-lg p-3 leading-relaxed">
                  First-time setup: choose your secret admin email and password. It is stored securely as a salted hash on the server and locks this setup screen automatically once saved.
                </p>
              )}

              {error && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                  {error}
                </p>
              )}

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  Admin email
                </label>
                <input
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  autoComplete={configured ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={configured ? 'Enter password' : 'Minimum 8 characters'}
                  className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                />
              </div>

              {!configured && (
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 text-sm font-semibold text-white bg-navy rounded-lg hover:bg-navy-soft transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'Verifying…'
                  : configured
                    ? 'Sign In to Admin'
                    : 'Save & Open Admin Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
