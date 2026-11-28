import { apiRequest, getAccessToken } from './httpClient';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');

export async function resolveSeatMapApi({ showId, movieId, theatreId, time }) {
  const params = new URLSearchParams();
  if (showId) params.set('showId', String(showId));
  if (movieId) params.set('movieId', String(movieId));
  if (theatreId) params.set('theatreId', String(theatreId));
  if (time) params.set('time', String(time));
  return apiRequest(`/api/v1/shows/resolve?${params.toString()}`, { method: 'GET' });
}

export async function lockSeatsApi(showId, seatCodes) {
  return apiRequest(`/api/v1/shows/${encodeURIComponent(showId)}/seats/lock`, {
    method: 'POST',
    body: { seatCodes },
  });
}

export async function releaseSeatsApi(showId, seatCodes) {
  return apiRequest(`/api/v1/shows/${encodeURIComponent(showId)}/seats/release`, {
    method: 'POST',
    body: { seatCodes },
  });
}

export async function validatePromoApi(code, subtotal) {
  return apiRequest('/api/v1/promos/validate', {
    method: 'POST',
    body: { code, subtotal },
  });
}

export async function createBookingApi({ showId, seatCodes, promoCode, paymentMethod }) {
  return apiRequest('/api/v1/bookings', {
    method: 'POST',
    body: {
      showId,
      seatCodes,
      promoCode: promoCode || null,
      paymentMethod,
    },
  });
}

export async function getMyBookingsApi(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiRequest(`/api/v1/bookings/my${query}`, { method: 'GET' });
}

export async function cancelBookingApi(bookingRef) {
  return apiRequest(`/api/v1/bookings/${encodeURIComponent(bookingRef)}/cancel`, {
    method: 'POST',
  });
}

export async function getTicketApi(bookingRef) {
  return apiRequest(`/api/v1/bookings/${encodeURIComponent(bookingRef)}/ticket`, {
    method: 'GET',
  });
}

export function getTicketDownloadUrl(bookingRef) {
  return `${API_BASE_URL}/api/v1/bookings/${encodeURIComponent(bookingRef)}/ticket/download`;
}

export async function downloadTicketHtmlApi(bookingRef) {
  const token = getAccessToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await fetch(getTicketDownloadUrl(bookingRef), {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error(`Unable to download ticket (${response.status})`);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = `Cinephilic-Ticket-${bookingRef}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}
