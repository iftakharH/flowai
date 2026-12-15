import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mail, Lock } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import useAuthContext from '../context/useAuthContext';

const resetErrorMessage = (err) => {
  const code = err?.code || '';
  if (code === 'auth/invalid-email' || code === 'auth/missing-email') {
    return 'Enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error. Check your connection and try again.';
  }
  return 'We could not send the reset email. Please try again.';
};

const Login = () => {
  const { signInWithEmail, signInWithGoogle, resetPassword } = useAuthContext();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const navigate = useNavigate();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setResetSent(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await signInWithEmail(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'We could not sign you in. Check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResetSent(false);

    try {
      await resetPassword(email.trim());
      // Always show the same confirmation so we do not reveal which emails
      // have accounts.
      setResetSent(true);
    } catch (err) {
      // Firebase returns user-not-found when email enumeration protection is
      // off; showing the same confirmation avoids leaking account existence.
      if (err?.code === 'auth/user-not-found') {
        setResetSent(true);
      } else {
        setError(resetErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (err) {
      setError(err.message || 'Google sign-in did not complete.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-story">
        <div>
          <div className="brand-lockup">
            <span className="brand-mark"><Activity size={18} /></span>
            <span>
              <span className="brand-name text-white">FlowAI</span>
              <span className="brand-note text-white/50">personal finance</span>
            </span>
          </div>
          <h1>Make room for the month ahead.</h1>
          <p>
            A clear view of what is coming in, what is leaving, and what you can
            comfortably do next.
          </p>
        </div>
        <div className="auth-story-note">
          <span className="h-2 w-2 rounded-full bg-[#b7c9b0]" />
          Your data, your pace, your decisions.
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="brand-mark">
            <Activity size={18} />
          </div>

          {mode === 'reset' ? (
            <>
              <h2>Reset your password</h2>
              <p>Enter your email and we will send you a link to choose a new password.</p>

              {resetSent ? (
                <div className="space-y-4">
                  <div className="error-message" role="status" style={{ borderColor: 'transparent' }}>
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[var(--sage-dark)]" />
                    <span>
                      If an account exists for that email, a reset link is on its way.
                      Check your inbox and spam folder.
                    </span>
                  </div>
                  <Button type="button" className="w-full" onClick={() => switchMode('signin')}>
                    <ArrowLeft size={17} /> Back to sign in
                  </Button>
                </div>
              ) : (
                <form className="auth-form" onSubmit={handleReset}>
                  <div>
                    <label className="field-label" htmlFor="reset-email">Email address</label>
                    <Input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      icon={<Mail size={17} />}
                    />
                  </div>

                  {error && (
                    <div className="error-message" role="alert">
                      <AlertCircle size={17} className="mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <>Send reset link <ArrowRight size={17} /></>}
                  </Button>

                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="mx-auto inline-flex items-center gap-1 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    <ArrowLeft size={15} /> Back to sign in
                  </button>
                </form>
              )}
            </>
          ) : (
            <>
              <h2>Welcome back</h2>
              <p>Sign in to pick up where you left off.</p>

              <form className="auth-form" onSubmit={handleSubmit}>
                <div>
                  <label className="field-label" htmlFor="email">Email address</label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    icon={<Mail size={17} />}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="field-label" htmlFor="password">Password</label>
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="mb-1 text-xs font-medium text-[var(--sage-dark)] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    icon={<Lock size={17} />}
                  />
                </div>

                {error && (
                  <div className="error-message" role="alert">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <>Sign in <ArrowRight size={17} /></>}
                </Button>
              </form>

              <div className="auth-divider">or continue with</div>

              <button type="button" onClick={handleGoogleLogin} disabled={loading} className="button-secondary w-full">
                <img src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg" className="h-4 w-4" alt="" />
                Google
              </button>

              <p className="auth-footer">
                New to FlowAI? <Link to="/register">Create an account</Link>
              </p>
              <p className="auth-footer" style={{ marginTop: '0.5rem' }}>
                <Link to="/privacy">Privacy</Link> {'\u00b7'} <Link to="/terms">Terms</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default Login;
