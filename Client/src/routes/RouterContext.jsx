import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const RouterContext = createContext(null);

const LEGACY_HTML_MAP = {
  '/index.html': '/',
  '/movies.html': '/movies',
  '/movie-details.html': '/movie-details',
  '/theatres.html': '/theatres',
  '/shows.html': '/shows',
  '/seats.html': '/seats',
  '/checkout.html': '/checkout',
  '/confirmation.html': '/confirmation',
  '/auth.html': '/auth',
  '/profile.html': '/profile',
  '/info.html': '/info',
};

function normalizeRouteTarget(to) {
  if (!to) return '/';
  const [pathAndSearch, hashPart] = to.split('#');
  const [rawPath, searchPart] = pathAndSearch.split('?');
  const withLeadingSlash = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const mappedPath = LEGACY_HTML_MAP[withLeadingSlash] || withLeadingSlash;
  return (
    mappedPath +
    (searchPart !== undefined ? `?${searchPart}` : '') +
    (hashPart !== undefined ? `#${hashPart}` : '')
  );
}

function readWindowLocation() {
  return {
    pathname: LEGACY_HTML_MAP[window.location.pathname] || window.location.pathname || '/',
    search: window.location.search || '',
    hash: window.location.hash || '',
  };
}

export function RouterProvider({ children }) {
  const [location, setLocation] = useState(() => readWindowLocation());

  const navigate = useCallback((to, options = {}) => {
    const normalized = normalizeRouteTarget(to);
    if (options.replace) {
      window.history.replaceState({}, '', normalized);
    } else {
      window.history.pushState({}, '', normalized);
    }
    const nextLoc = readWindowLocation();
    setLocation(nextLoc);

    if (nextLoc.hash) {
      requestAnimationFrame(() => {
        const targetEl = document.getElementById(nextLoc.hash.slice(1));
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setLocation(readWindowLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Intercept internal <a> clicks so all links across Navbar, Footer, and pages navigate cleanly as an SPA
  useEffect(() => {
    const handleDocumentClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = e.target.closest('a');
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }
      if (href.startsWith('#')) return;

      e.preventDefault();
      navigate(href);
    };

    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, [navigate]);

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);

  const value = useMemo(
    () => ({
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      searchParams,
      navigate,
    }),
    [location, searchParams, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    return {
      pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
      search: typeof window !== 'undefined' ? window.location.search : '',
      hash: typeof window !== 'undefined' ? window.location.hash : '',
      searchParams: new URLSearchParams(typeof window !== 'undefined' ? window.location.search : ''),
      navigate: (to) => {
        window.location.href = to;
      },
    };
  }
  return ctx;
}
