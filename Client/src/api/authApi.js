import { apiRequest } from './httpClient';

export function registerApi({ name, email, password, phone, city }) {
  return apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: { name, email, password, phone, city },
  });
}

export function loginApi({ email, password }) {
  return apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function googleAuthApi({ idToken, accessToken, city }) {
  return apiRequest('/api/v1/auth/google', {
    method: 'POST',
    body: { idToken, accessToken, city },
  });
}

export function fetchMeApi() {
  return apiRequest('/api/v1/auth/me', {
    method: 'GET',
  });
}
