import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

export interface NavbarUser {
  name: string;
  email?: string;
  avatar?: string;
}

export interface SeatsNavbarInfo {
  movieTitle: string;
  theatreName: string;
  showTime: string;
  ticketCount?: number;
  onEditTickets?: () => void;
}

export interface NavbarProps {
  variant?: 'default' | 'seats' | 'checkout' | 'confirmation';
  activePath?: string;
  seatsInfo?: SeatsNavbarInfo;
  onNavigate?: (path: string) => void;
}

interface AuthContextValue {
  user: NavbarUser | null;
  logout: () => void;
}

interface NavLinkItem {
  label: string;
  path: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', path: '/' },
  { label: 'Movies', path: '/movies' },
  { label: 'Help & Info', path: '/info' },
  { label: 'Dashboard', path: '/profile' },
];

const USER_STORAGE_KEY = 'cinephilic_user';
const DEFAULT_AVATAR = '/assets/images/avatars/avatar_1.png';

function readStoredUser(): NavbarUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as NavbarUser) : null;
  } catch {
    return null;
  }
}

function normalizeAvatarSrc(avatar?: string): string {
  if (!avatar) return DEFAULT_AVATAR;
  if (avatar.startsWith('http://') || avatar.startsWith('https://') || avatar.startsWith('/')) {
    return avatar;
  }
  return `/${avatar}`;
}

function isLinkActive(currentPath: string, linkPath: string): boolean {
  const normalized = currentPath.replace(/\.html$/, '') || '/';
  if (linkPath === '/') {
    return normalized === '/' || normalized === '/index';
  }
  return normalized === linkPath || normalized.startsWith(`${linkPath}/`);
}

export default function Navbar({
  variant = 'default',
  activePath,
  seatsInfo,
  onNavigate,
}: NavbarProps) {
  const auth = useAuth() as AuthContextValue | null;
  const [storedUser, setStoredUser] = useState<NavbarUser | null>(() => readStoredUser());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const currentUser = auth ? auth.user : storedUser;
  const currentPath =
    activePath ?? (typeof window !== 'undefined' ? window.location.pathname : '/');

  useEffect(() => {
    const syncUser = () => {
      setStoredUser(readStoredUser());
      setAvatarError(false);
    };
    window.addEventListener('storage', syncUser);
    return () => window.removeEventListener('storage', syncUser);
  }, []);

  useEffect(() => {
    setAvatarError(false);
  }, [currentUser?.avatar]);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    setMobileMenuOpen(false);
    if (onNavigate) {
      event.preventDefault();
      onNavigate(path);
    }
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    if (auth?.logout) {
      auth.logout();
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
      setStoredUser(null);
    }

    if (typeof window !== 'undefined' && window.location.pathname.includes('/profile')) {
      if (onNavigate) {
        onNavigate('/');
      } else {
        window.location.href = '/';
      }
    }
  };

  const userInitial = currentUser?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

  return (
    <header className={`navbar${variant === 'confirmation' ? ' no-print' : ''}`}>
      <div className="nav-container">
        <a
          href="/"
          className="logo"
          onClick={(e) => handleLinkClick(e, '/')}
        >
          <svg
            className="logo-icon ticket-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path
              className="ticket-body"
              d="M2 9a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V9z"
            />
            <line
              className="ticket-stub-line"
              x1="9"
              y1="7"
              x2="9"
              y2="17"
              strokeDasharray="1.5 2"
            />
            <polygon
              className="ticket-play"
              points="12 9 17 12 12 15 12 9"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          <span className="logo-brand">CINEPHILIC</span>
        </a>

        {variant === 'default' && (
          <>
            <nav
              className={`nav-links${mobileMenuOpen ? ' active' : ''}`}
              aria-label="Primary Navigation"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  className={isLinkActive(currentPath, item.path) ? 'active' : undefined}
                  onClick={(e) => handleLinkClick(e, item.path)}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="nav-actions">
              {currentUser ? (
                <>
                  <a
                    href="/profile"
                    className="btn btn-secondary nav-user-pill"
                    onClick={(e) => handleLinkClick(e, '/profile')}
                  >
                    {!avatarError ? (
                      <img
                        src={normalizeAvatarSrc(currentUser.avatar)}
                        alt={currentUser.name || 'User Avatar'}
                        className="nav-user-avatar"
                        onError={() => setAvatarError(true)}
                      />
                    ) : (
                      <span className="nav-user-avatar-fallback" aria-hidden="true">
                        {userInitial}
                      </span>
                    )}
                    <span>{currentUser.name}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-outline nav-signout-btn"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <a
                  href="/auth?mode=login"
                  className="btn btn-secondary"
                  onClick={(e) => handleLinkClick(e, '/auth?mode=login')}
                >
                  Sign In
                </a>
              )}

              <button
                type="button"
                className="nav-menu-toggle"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {mobileMenuOpen ? (
                    <>
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </>
                  ) : (
                    <>
                      <line x1="3" y1="6" x2="21" y2="6" />
                      <line x1="3" y1="12" x2="21" y2="12" />
                      <line x1="3" y1="18" x2="21" y2="18" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </>
        )}

        {variant === 'checkout' && (
          <span className="nav-ssl-badge">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden="true"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            256-Bit SSL Secure Checkout
          </span>
        )}

        {variant === 'confirmation' && (
          <div className="nav-confirmation-actions">
            <a
              href="/profile"
              className="btn btn-secondary"
              onClick={(e) => handleLinkClick(e, '/profile')}
            >
              Dashboard
            </a>
            <a
              href="/"
              className="btn btn-primary"
              onClick={(e) => handleLinkClick(e, '/')}
            >
              Book Another
            </a>
          </div>
        )}

        {variant === 'seats' && seatsInfo && (
          <div id="seats-movie-info" className="nav-seats-wrap">
            <div className="nav-seats-info">
              <h2>{seatsInfo.movieTitle}</h2>
              <p>
                {seatsInfo.theatreName} &bull;{' '}
                <span className="nav-seats-time">{seatsInfo.showTime}</span>
              </p>
            </div>
            {seatsInfo.onEditTickets && (
              <button
                type="button"
                className="nav-tickets-edit-btn"
                onClick={seatsInfo.onEditTickets}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
                <span>
                  {seatsInfo.ticketCount || 2}{' '}
                  {(seatsInfo.ticketCount || 2) === 1 ? 'Ticket' : 'Tickets'}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
