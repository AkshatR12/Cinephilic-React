import { useEffect, useState } from 'react';
import { googleAuthApi, loginApi, registerApi } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../routes/RouterContext';
import './Auth.css';

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

export default function Auth() {
  const { searchParams, navigate } = useRouter();
  const auth = useAuth();

  const [isLoginMode, setIsLoginMode] = useState(
    () => searchParams.get('mode') !== 'register'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setIsLoginMode(searchParams.get('mode') !== 'register');
    setFeedback(null);
  }, [searchParams]);

  const switchMode = (loginMode) => {
    setIsLoginMode(loginMode);
    setFeedback(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setFeedback({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }
    if (!isLoginMode && !name.trim()) {
      setFeedback({ type: 'error', text: 'Please enter your full name.' });
      return;
    }

    setSubmitting(true);
    try {
      const city = localStorage.getItem('cinephilic_location') || 'Delhi NCR';
      const authData = isLoginMode
        ? await loginApi({ email: trimmedEmail, password })
        : await registerApi({ name: name.trim(), email: trimmedEmail, password, city });

      auth?.loginWithAuthResponse(authData);
      navigate('/');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Authentication failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = () => {
    setFeedback(null);

    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.includes('your-google-oauth-client-id')) {
      setFeedback({
        type: 'error',
        text: 'Google OAuth is not configured yet. Set VITE_GOOGLE_CLIENT_ID in Client/.env.',
      });
      return;
    }

    const oauth2 = window.google?.accounts?.oauth2;
    if (!oauth2) {
      setFeedback({
        type: 'error',
        text: 'Google Sign-In script is still loading. Please try again in a moment.',
      });
      return;
    }

    setGoogleLoading(true);
    const tokenClient = oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: 'openid email profile',
      callback: async (tokenResponse) => {
        if (tokenResponse.error || !tokenResponse.access_token) {
          setGoogleLoading(false);
          setFeedback({
            type: 'error',
            text: tokenResponse.error_description || 'Google sign-in was cancelled.',
          });
          return;
        }

        try {
          const city = localStorage.getItem('cinephilic_location') || 'Delhi NCR';
          const authData = await googleAuthApi({
            accessToken: tokenResponse.access_token,
            city,
          });
          auth?.loginWithAuthResponse(authData);
          navigate('/');
        } catch (err) {
          setFeedback({ type: 'error', text: err.message || 'Google authentication failed.' });
        } finally {
          setGoogleLoading(false);
        }
      },
      error_callback: () => {
        setGoogleLoading(false);
        setFeedback({ type: 'error', text: 'Google popup could not be opened.' });
      },
    });

    tokenClient.requestAccessToken({ prompt: 'select_account' });
  };

  return (
    <div className="auth-page-body">
      <div className="auth-bg-light" />

      <div className="auth-container">
        <div className="auth-header-brand">
          <a href="/" className="auth-brand-logo">
            <svg
              className="auth-logo-svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <polygon points="10 8 16 12 10 16 10 8" />
            </svg>
            <span>CINEPHILIC</span>
          </a>
          <div>
            <span className="auth-sub-badge">MySQL &amp; Google OAuth 2.0 Authentication</span>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-tabs-row">
            <button
              type="button"
              id="tab-login"
              className={`auth-tab-btn${isLoginMode ? ' active' : ''}`}
              onClick={() => switchMode(true)}
            >
              Sign In
            </button>
            <button
              type="button"
              id="tab-register"
              className={`auth-tab-btn${!isLoginMode ? ' active' : ''}`}
              onClick={() => switchMode(false)}
            >
              Register
            </button>
          </div>

          <h2 id="form-title" className="auth-form-title">
            {isLoginMode ? 'Welcome Back' : 'Create Account'}
          </h2>

          {feedback && (
            <div className={`auth-feedback ${feedback.type}`} role="alert">
              {feedback.text}
            </div>
          )}

          <form id="auth-form" onSubmit={handleSubmit}>
            {!isLoginMode && (
              <div className="auth-form-group" id="name-group">
                <label htmlFor="name-input">Full Name</label>
                <input
                  type="text"
                  id="name-input"
                  className="auth-form-input"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div className="auth-form-group">
              <label htmlFor="email-input">Email Address</label>
              <input
                type="email"
                id="email-input"
                className="auth-form-input"
                placeholder="user@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="password-input">Password</label>
              <input
                type="password"
                id="password-input"
                className="auth-form-input"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              id="form-submit-btn"
              className="auth-submit-btn"
              disabled={submitting || googleLoading}
            >
              {submitting ? 'Processing...' : isLoginMode ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <button
            type="button"
            className="google-auth-btn"
            onClick={handleGoogleSignIn}
            disabled={submitting || googleLoading}
          >
            <svg className="google-icon-svg" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{googleLoading ? 'Connecting to Google...' : 'Sign in with Google'}</span>
          </button>
        </div>

        <div className="auth-footer-links">
          <a href="/">&larr; Back to Homepage</a>
          <a href="/info">Help &amp; FAQs</a>
        </div>
      </div>
    </div>
  );
}
