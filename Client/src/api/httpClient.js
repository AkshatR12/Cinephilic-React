const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

export const ACCESS_TOKEN_KEY = 'cinephilic_access_token';
export const REFRESH_TOKEN_KEY = 'cinephilic_refresh_token';
export const USER_STORAGE_KEY = 'cinephilic_user';

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export const AUTH_EXPIRED_EVENT = 'cinephilic:auth-expired';

export function clearAuthStorage() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}

async function tryRefreshAccessToken() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) return null;
  const payload = await res.json();
  if (!payload?.success || !payload?.data?.accessToken) return null;

  localStorage.setItem(ACCESS_TOKEN_KEY, payload.data.accessToken);
  if (payload.data.refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, payload.data.refreshToken);
  }
  if (payload.data.user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(payload.data.user));
  }
  return payload.data.accessToken;
}

export async function apiRequest(path, options = {}, retry = true) {
  const { headers = {}, body, ...rest } = options;
  const isFormData = body instanceof FormData;
  const token = getAccessToken();

  const finalHeaders = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Cannot connect to Cinephilic server at ${API_BASE_URL}. Start the backend first (cd Server && .\\mvnw.cmd spring-boot:run).`
    );
  }

  const isPublicAuthPath =
    path.startsWith('/api/v1/auth/login') ||
    path.startsWith('/api/v1/auth/register') ||
    path.startsWith('/api/v1/auth/google') ||
    path.startsWith('/api/v1/auth/refresh');

  if (
    (response.status === 401 || (response.status === 403 && !path.startsWith('/api/v1/admin/'))) &&
    retry &&
    !isPublicAuthPath
  ) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      return apiRequest(path, options, false);
    }
    clearAuthStorage();
  }

  let parsed = null;
  try {
    parsed = await response.json();
  } catch {
    parsed = null;
  }

  if (!response.ok || (parsed && parsed.success === false)) {
    const fieldMsg =
      parsed?.data && typeof parsed.data === 'object'
        ? Object.values(parsed.data).join(', ')
        : '';
    const err = new Error(fieldMsg || parsed?.message || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return parsed?.data ?? parsed;
}
