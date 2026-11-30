/* global __LAN_HOST_IP__ */
import { MOVIES_DATA } from '../data/moviesData';
import { CITY_THEATRES } from '../data/theatresData';

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(token) {
  const normalized = token.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function findMovieMetadata(ticket) {
  if (!ticket) return null;
  const rawId = Number(ticket.movieId || ticket.movie?.id);
  if (rawId) {
    const byId = MOVIES_DATA.find((m) => m.id === rawId);
    if (byId) return byId;
  }
  const titleLower = String(ticket.movieTitle || ticket.movie?.title || '')
    .trim()
    .toLowerCase();
  if (titleLower) {
    return MOVIES_DATA.find((m) => m.title.toLowerCase() === titleLower) || null;
  }
  return null;
}

export function findTheatrePlace(theatreName, fallbackLocation = '') {
  if (fallbackLocation && String(fallbackLocation).trim()) {
    return String(fallbackLocation).trim();
  }
  const needle = String(theatreName || '').trim().toLowerCase();
  if (!needle) return 'Grand Entertainment Plaza';

  for (const list of Object.values(CITY_THEATRES)) {
    const found = (list || []).find((t) => t.name.toLowerCase() === needle);
    if (found?.location) return found.location;
  }
  return 'Grand Entertainment Plaza';
}

export function normalizeTicketDetails(ticket) {
  if (!ticket) return null;
  const movieCatalog = findMovieMetadata(ticket);

  const movieTitle =
    ticket.movieTitle || ticket.movie?.title || movieCatalog?.title || 'Cinephilic Premiere';
  const rawGenre =
    ticket.movieGenre ||
    ticket.genre ||
    ticket.movie?.genre ||
    movieCatalog?.genre || ['Cinema'];
  const genres = Array.isArray(rawGenre)
    ? rawGenre
    : String(rawGenre)
        .split(/[,•|]/)
        .map((s) => s.trim())
        .filter(Boolean);

  const language =
    ticket.movieLanguage ||
    ticket.movie?.language ||
    movieCatalog?.language ||
    'Hindi';

  const rawFormat =
    ticket.movieFormat || ticket.movie?.format || movieCatalog?.format || '2D';
  const format = String(rawFormat).split('•')[0].trim();

  const certificate =
    ticket.certificate || ticket.movie?.certificate || movieCatalog?.certificate || 'UA13+';
  const runtime =
    ticket.movieRuntime || ticket.movie?.runtime || movieCatalog?.runtime || '2h 30m';
  const poster =
    ticket.moviePoster ||
    ticket.movie?.poster_path ||
    ticket.movie?.poster ||
    ticket.poster ||
    movieCatalog?.poster_path ||
    'attributes/posters/ramayana.jpg';

  const theatreName = ticket.theatreName || ticket.theatre || 'PVR: Elante (IMAX & Luxe)';
  const theatreLocation = findTheatrePlace(theatreName, ticket.theatreLocation);
  const screenName = ticket.screenName || 'AUDI 01 • LASER IMAX';
  const seats = Array.isArray(ticket.seats)
    ? ticket.seats
    : typeof ticket.seats === 'string' && ticket.seats
      ? ticket.seats.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  return {
    bookingRef: ticket.bookingRef || 'CNV-000000',
    movieTitle,
    genres,
    language,
    format,
    certificate,
    runtime,
    poster,
    description: ticket.movie?.description || movieCatalog?.description || '',
    theatreName,
    theatreLocation,
    screenName,
    bookingDate: ticket.bookingDate || new Date().toLocaleDateString(),
    showTime: ticket.showTime || '06:45 PM',
    seats,
    ticketCount: ticket.ticketCount || seats.length || 1,
    subtotal: Number(ticket.subtotal ?? ticket.finalAmount ?? 0),
    convenienceFee: Number(ticket.convenienceFee ?? 0),
    discountAmount: Number(ticket.discountAmount ?? 0),
    finalAmount: Number(
      ticket.finalAmount ??
        Number(ticket.subtotal ?? 0) +
          Number(ticket.convenienceFee ?? 0) -
          Number(ticket.discountAmount ?? 0)
    ),
    paymentMethod: ticket.paymentMethod || 'Confirmed Payment',
    passengerName: ticket.passengerName || ticket.userName || 'Cinephile Guest',
    passengerEmail: ticket.passengerEmail || ticket.userEmail || 'guest@cinephilic.com',
    status: String(ticket.status || 'CONFIRMED').toUpperCase(),
  };
}

export function getPublicPassOrigin() {
  if (typeof window === 'undefined') return 'http://localhost:5173';
  const { protocol, hostname, port, origin } = window.location;
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';
  const lanIp = typeof __LAN_HOST_IP__ !== 'undefined' ? __LAN_HOST_IP__ : '';

  if (isLocalHost && lanIp) {
    return `${protocol}//${lanIp}${port ? `:${port}` : ''}`;
  }
  return origin;
}

export function buildTicketPassUrl(ticket) {
  const normalized = normalizeTicketDetails(ticket);
  if (!normalized) return `${getPublicPassOrigin()}/pass`;

  const compact = {
    r: normalized.bookingRef,
    m: normalized.movieTitle,
    g: normalized.genres.join(', '),
    l: String(normalized.language).replace(/\s*•\s*/g, ', '),
    f: normalized.format,
    c: normalized.certificate,
    rt: normalized.runtime,
    th: normalized.theatreName,
    pl: normalized.theatreLocation,
    sc: normalized.screenName,
    dt: normalized.bookingDate,
    tm: normalized.showTime,
    s: normalized.seats,
    n: normalized.passengerName,
    e: normalized.passengerEmail,
    a: normalized.finalAmount,
    pm: normalized.paymentMethod,
    st: normalized.status,
    p: normalized.poster,
  };

  const encoded = toBase64Url(JSON.stringify(compact));
  return `${getPublicPassOrigin()}/pass?d=${encoded}`;
}

export function decodeTicketPassParam(encodedParam) {
  if (!encodedParam) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(encodedParam));
    if (!parsed || typeof parsed !== 'object') return null;

    return normalizeTicketDetails({
      bookingRef: parsed.r,
      movieTitle: parsed.m,
      movieGenre: parsed.g,
      movieLanguage: parsed.l,
      movieFormat: parsed.f,
      certificate: parsed.c,
      movieRuntime: parsed.rt,
      theatreName: parsed.th,
      theatreLocation: parsed.pl,
      screenName: parsed.sc,
      bookingDate: parsed.dt,
      showTime: parsed.tm,
      seats: Array.isArray(parsed.s) ? parsed.s : [],
      passengerName: parsed.n,
      passengerEmail: parsed.e,
      finalAmount: parsed.a,
      paymentMethod: parsed.pm,
      status: parsed.st,
      moviePoster: parsed.p,
    });
  } catch {
    return null;
  }
}
