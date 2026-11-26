import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../routes/RouterContext';
import './Auth.css';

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

  useEffect(() => {
    setIsLoginMode(searchParams.get('mode') !== 'register');
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedName = isLoginMode
      ? trimmedEmail.split('@')[0] || 'User'
      : name.trim() || 'User';

    if (!trimmedEmail || !password) {
      alert('Please fill in all required fields.');
      return;
    }

    if (!isLoginMode && !name.trim()) {
      alert('Please enter your full name.');
      return;
    }

    setSubmitting(true);

    const userData = {
      name: trimmedName.charAt(0).toUpperCase() + trimmedName.slice(1),
      email: trimmedEmail,
      phone: '+919876543210',
      city: localStorage.getItem('cinephilic_location') || 'Delhi NCR',
      gender: 'Male',
      dob: '2000-01-01',
      joined: new Date().toLocaleDateString(),
      avatar: 'assets/images/avatars/avatar_1.png',
      stats: { totalPasses: 0, activeShows: 0 },
    };

    const accounts = JSON.parse(localStorage.getItem('cinephilic_accounts') || '[]');
    const existingAccount = accounts.find(
      (account) => account.email.toLowerCase() === trimmedEmail.toLowerCase()
    );

    if (!isLoginMode) {
      if (existingAccount) {
        alert('An account with this email already exists. Please sign in.');
        setSubmitting(false);
        return;
      }
      accounts.push({ ...userData, password });
      localStorage.setItem('cinephilic_accounts', JSON.stringify(accounts));
      auth?.login(userData);
      alert('Account created successfully!');
    } else {
      if (accounts.length && (!existingAccount || existingAccount.password !== password)) {
        alert('Account not found or incorrect password. Please register first.');
        setSubmitting(false);
        return;
      }
      const signedInUser = existingAccount ? { ...existingAccount } : userData;
      delete signedInUser.password;
      auth?.login(signedInUser);
      alert('Signed in successfully!');
    }

    navigate('/');
  };

  const handleGoogleSignIn = () => {
    const enteredEmail = prompt('Enter your Google email address:', 'user@gmail.com');
    if (!enteredEmail) return;
    const username = enteredEmail.split('@')[0] || 'User';
    const formattedName = username.charAt(0).toUpperCase() + username.slice(1);

    const googleUser = {
      name: formattedName,
      email: enteredEmail,
      phone: '',
      city: localStorage.getItem('cinephilic_location') || 'Delhi NCR',
      gender: 'Male',
      dob: '2000-01-01',
      joined: new Date().toLocaleDateString(),
      avatar: 'assets/images/avatars/avatar_1.png',
      authMethod: 'Google OAuth 2.0',
      stats: { totalPasses: 0, activeShows: 0 },
    };

    auth?.login(googleUser);
    alert(`Signed in successfully with Google Account (${enteredEmail})!`);
    navigate('/');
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
            <span className="auth-sub-badge">Instant Cinema Access &amp; Demo Accounts</span>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-tabs-row">
            <button
              type="button"
              id="tab-login"
              className={`auth-tab-btn${isLoginMode ? ' active' : ''}`}
              onClick={() => setIsLoginMode(true)}
            >
              Sign In
            </button>
            <button
              type="button"
              id="tab-register"
              className={`auth-tab-btn${!isLoginMode ? ' active' : ''}`}
              onClick={() => setIsLoginMode(false)}
            >
              Register
            </button>
          </div>

          <h2 id="form-title" className="auth-form-title">
            {isLoginMode ? 'Welcome Back' : 'Create Account'}
          </h2>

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
              disabled={submitting}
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
            <span>Sign in with Google</span>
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
