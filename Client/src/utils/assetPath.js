const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

export const FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500';

export const FALLBACK_BANNER =
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1200';

export function normalizeAssetPath(path, fallback = FALLBACK_POSTER) {
  if (!path) return fallback;
  if (path.startsWith('/uploads/')) {
    return `${API_BASE_URL}${path}`;
  }
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('/')
  ) {
    return path;
  }
  return `/${path}`;
}
