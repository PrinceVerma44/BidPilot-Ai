import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FileText, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { signIn, signUp, signInDemo, resetPassword, isDemoMode } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
        navigate('/dashboard');
      } else if (mode === 'signup') {
        await signUp(email, password, fullName);
        setMessage('Account created. Please check your email to verify, or sign in.');
        setMode('login');
      } else {
        await resetPassword(email);
        setMessage('Password reset instructions sent to your email.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    signInDemo();
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F5F7FA] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#101827] text-[#55E6C1]">
            <FileText className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-[#101827]">
            BidPilot <span className="text-[#0D9488]">AI</span>
          </span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-[#101827]">
            {mode === 'login' && 'Sign in to your account'}
            {mode === 'signup' && 'Create your BidPilot AI account'}
            {mode === 'reset' && 'Reset your password'}
          </h1>
          <p className="mt-1 text-sm text-[#758195]">
            {mode === 'login' && 'Access your tender analyses and bid checklists.'}
            {mode === 'signup' && 'Start analysing tenders and preparing smarter bids.'}
            {mode === 'reset' && 'Enter your email to receive a password reset link.'}
          </p>

          {isDemoMode && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Supabase Auth Not Configured</p>
                  <p className="mt-0.5">
                    You can explore the full application using Development Demo Mode below.
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}
          {message && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-[#172033]">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rajesh Sharma"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#101827] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#172033]">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.in"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#101827] focus:outline-none"
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <label className="block text-xs font-medium text-[#172033]">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#101827] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#101827] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#18263A] disabled:opacity-50"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'signup'
                ? 'Create Account'
                : 'Send Reset Link'}
            </button>
          </form>

          {isDemoMode && (
            <div className="mt-4 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={handleDemoLogin}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#101827] bg-[#55E6C1]/20 px-4 py-2.5 text-sm font-semibold text-[#101827] transition hover:bg-[#55E6C1]/35"
              >
                Continue in Development Demo Mode
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between text-xs text-[#758195]">
            {mode === 'login' ? (
              <>
                <button
                  type="button"
                  onClick={() => setMode('reset')}
                  className="hover:text-[#101827]"
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="font-semibold text-[#101827]"
                >
                  Create account
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="font-semibold text-[#101827]"
              >
                Back to Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
