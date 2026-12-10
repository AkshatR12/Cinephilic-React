import { apiRequest } from './httpClient';

export function submitSupportTicketApi(payload) {
  return apiRequest('/api/v1/support/tickets', {
    method: 'POST',
    body: payload,
  });
}
