import { normalizeAssetPath } from './assetPath';

export function getAvatarSrc(...values) {
  for (const value of values) {
    if (typeof value !== 'string') continue;

    const source = value.trim();
    if (!source) continue;

    if (/^data:image\/[a-z\d.+-]+(?:;[^,]*)?,/i.test(source)) {
      return source;
    }

    if (/^https?:\/\//i.test(source)) {
      try {
        if (new URL(source).hostname) return source;
      } catch {
        continue;
      }
      continue;
    }

    if (/^[a-z][a-z\d+.-]*:/i.test(source)) continue;

    const normalized = normalizeAssetPath(source, '');
    if (normalized) return normalized;
  }

  return '';
}

export function getUserInitials(name) {
  const parts = typeof name === 'string' ? name.trim().split(/\s+/).filter(Boolean) : [];
  if (parts.length === 0) return 'U';

  const initials =
    parts.length > 1
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`
      : parts[0].slice(0, 2);

  return initials.toUpperCase();
}
