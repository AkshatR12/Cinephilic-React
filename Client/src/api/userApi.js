import { apiRequest } from './httpClient';

export function sendProfileOtpApi(email) {
  return apiRequest('/api/v1/users/profile/otp', {
    method: 'POST',
    body: { email },
  });
}

export function updateProfileApi(payload) {
  return apiRequest('/api/v1/users/profile', {
    method: 'PUT',
    body: payload,
  });
}

export function uploadAvatarApi(file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest('/api/v1/users/avatar', {
    method: 'POST',
    body: formData,
  });
}
