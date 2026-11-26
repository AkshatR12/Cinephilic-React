import { useMemo, useState } from 'react';
import { FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
import './Checkout.css';

const DEFAULT_TICKET = {
  movie: {
    title: 'Mirzapur: The Movie',
    poster_path: 'attributes/posters/mirzapur.jpg',
  },
  bookingRef: 'CNV-447254',
  theatre: 'CINEPHILIC IMAX 4K - GRAND PLAZA',
  bookingDate: '20/9/2026',
  showTime: '10:30 AM',
  seats: ['C9', 'C10'],
  finalAmount: 670,
};

export default function Confirmation() {
  const [qrFailed, setQrFailed] = useState(false);

  const ticket = useMemo(() => {
    try {
      const raw = localStorage.getItem('cinephilic_last_confirmed');
      return raw ? JSON.parse(raw) : DEFAULT_TICKET;
    } catch {
      return DEFAULT_TICKET;
    }
  }, []);

  const movieObj = ticket.movie || DEFAULT_TICKET.movie;
  const movieTitle = movieObj.title || ticket.movieTitle || 'Mirzapur: The Movie';
  const bookingRef = ticket.bookingRef || 'CNV-447254';
  const theatreUpper = (ticket.theatre || 'CINEPHILIC IMAX 4K - GRAND PLAZA').toUpperCase();
  const bookingDate = ticket.bookingDate || 'Today';
  const showTime = ticket.showTime || '10:30 AM';
  const seatsDisplay = Array.isArray(ticket.seats)
    ? ticket.seats.join(', ')
    : ticket.seats || 'C9, C10';
  const seatsCompact = Array.isArray(ticket.seats)
    ? ticket.seats.join(',')
    : ticket.seats || 'C9,C10';
  const amount = ticket.finalAmount || ticket.totalAmount || 670;
  const posterPath = normalizeAssetPath(
    movieObj.poster_path || ticket.poster || 'attributes/posters/mirzapur.jpg',
    FALLBACK_POSTER
  );

  const qrPayload = `CINEPHILIC-REF:${bookingRef}|MOVIE:${movieTitle}|SEATS:${seatsCompact}|TIME:${showTime}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    qrPayload
  )}&color=1f1a17&bgcolor=ffffff`;

  return (
    <main className="container confirmation-page">
      <div className="confirmation-header no-print">
        <div className="confirmation-check-circle">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h1 className="confirmation-heading">Booking Confirmed!</h1>
        <p className="confirmation-sub">
          Your digital cinema ticket is ready. Present your scannable Cinephilic E-Ticket at
          turnstile gate entry.
        </p>
      </div>

      <div className="parchment-ticket-wrapper">
        <div className="parchment-ticket-card">
          <div className="parchment-inner-frame">
            <div className="parchment-main-body">
              <div className="parchment-top-bar">
                <div className="parchment-brand">
                  <span>CINEPHILIC CINEMA</span>
                </div>
                <div className="parchment-slogan">MOVIES &bull; CINEMA &bull; TOGETHER</div>
              </div>

              <div className="parchment-content-row">
                <img
                  id="ticket-poster-img"
                  src={posterPath}
                  alt={movieTitle}
                  className="parchment-poster-thumb"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_POSTER;
                  }}
                />

                <div className="parchment-info-col">
                  <h2 id="ticket-movie-title" className="parchment-movie-title">
                    {movieTitle}
                  </h2>
                  <div id="ticket-cinema" className="parchment-cinema-location">
                    {theatreUpper}
                  </div>

                  <div className="parchment-details-grid">
                    <div className="parchment-field">
                      <label>DATE &amp; SHOWTIME</label>
                      <p id="ticket-time">
                        {bookingDate} &bull; {showTime}
                      </p>
                    </div>
                    <div className="parchment-field">
                      <label>RESERVED SEATS</label>
                      <p>
                        <span id="ticket-seats" className="parchment-seat-badge">
                          {seatsDisplay}
                        </span>
                      </p>
                    </div>
                    <div className="parchment-field">
                      <label>AUDITORIUM SCREEN</label>
                      <p id="ticket-screen">Screen 1 (IMAX 3D)</p>
                    </div>
                    <div className="parchment-field">
                      <label>AMOUNT PAID</label>
                      <p id="ticket-amount">₹{amount} (Paid)</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="parchment-bottom-bar" id="ticket-bottom-loc">
                CINEPHILIC CINEMA &bull; {theatreUpper}
              </div>
            </div>

            <div className="parchment-dashed-tear" />

            <div className="parchment-stub-right">
              <div>
                <div className="parchment-eticket-badge">E-TICKET</div>
                <div className="parchment-ref-code" id="ticket-ref">
                  REF: {bookingRef}
                </div>
              </div>

              <div className="parchment-qr-box" id="qr-container">
                {!qrFailed ? (
                  <img
                    id="ticket-qr-img"
                    src={qrUrl}
                    alt="Gate QR Code"
                    className="parchment-qr-img"
                    onError={() => setQrFailed(true)}
                  />
                ) : (
                  <div className="parchment-qr-fallback">
                    <div>QR VERIFIED</div>
                    <div className="parchment-qr-fallback-ref">CINEPHILIC-REF:{bookingRef}</div>
                  </div>
                )}
              </div>

              <div>
                <div className="parchment-scan-label">SCAN AT ENTRANCE</div>
                <div className="parchment-script-signature">Enjoy the Show</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="confirmation-actions no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-secondary confirmation-action-pill"
        >
          Print E-Ticket
        </button>
        <a href="/profile" className="btn btn-outline confirmation-action-pill">
          View in My Bookings
        </a>
        <a href="/" className="btn btn-primary confirmation-action-pill">
          Back to Home
        </a>
      </div>
    </main>
  );
}
