import { useState } from 'react';
import { FALLBACK_POSTER, normalizeAssetPath } from '../../utils/assetPath';
import './CinemaTicket.css';

export default function CinemaTicket({
  ticket,
  onDownload,
  onPrint,
  downloading = false,
  downloadError = '',
  serverVerified = false,
}) {
  const [qrFailed, setQrFailed] = useState(false);

  if (!ticket) return null;

  const bookingRef = ticket.bookingRef || 'CNV-000000';
  const movieTitle = ticket.movieTitle || ticket.movie?.title || 'Cinephilic Premiere';
  const posterUrl = normalizeAssetPath(
    ticket.moviePoster || ticket.movie?.poster,
    FALLBACK_POSTER
  );
  const format = ticket.movieFormat || ticket.movie?.format || 'IMAX 2D';
  const language = ticket.movieLanguage || ticket.movie?.language || 'Hindi • English';
  const runtime = ticket.movieRuntime || ticket.movie?.runtime || '145 mins';
  const theatreName = ticket.theatreName || ticket.theatre || 'Cinephilic IMAX 4K';
  const theatreLocation = ticket.theatreLocation || 'Grand Entertainment Plaza';
  const screenName = ticket.screenName || 'AUDI 01 • LASER IMAX';
  const showTime = ticket.showTime || '06:45 PM';
  const bookingDate = ticket.bookingDate || new Date().toLocaleDateString();
  const seats = Array.isArray(ticket.seats) ? ticket.seats : [];
  const ticketCount = ticket.ticketCount || seats.length || 1;
  const subtotal = Number(ticket.subtotal ?? ticket.finalAmount ?? 0);
  const convenienceFee = Number(ticket.convenienceFee ?? 0);
  const discountAmount = Number(ticket.discountAmount ?? 0);
  const finalAmount = Number(ticket.finalAmount ?? subtotal + convenienceFee - discountAmount);
  const paymentMethod = ticket.paymentMethod || 'Confirmed Payment';
  const passengerName = ticket.passengerName || ticket.userName || 'Cinephile Guest';
  const passengerEmail = ticket.passengerEmail || ticket.userEmail || 'guest@cinephilic.com';
  const status = String(ticket.status || 'CONFIRMED').toUpperCase();
  const isCancelled = status === 'CANCELLED';

  const qrPayload =
    ticket.qrPayload ||
    `CINEPHILIC|${bookingRef}|${movieTitle}|${theatreName}|${showTime}|${seats.join(',')}`;
  const qrSrc =
    ticket.qrDataUri ||
    `https://api.qrserver.com/v1/create-qr-code/?size=200x200&bgcolor=ffffff&color=080911&data=${encodeURIComponent(
      qrPayload
    )}`;

  return (
    <article className="cine-ticket-shell" aria-label={`Movie ticket ${bookingRef}`}>
      <div className="cine-ticket-card">
        <div className="cine-ticket-glow" aria-hidden="true" />

        <div className="cine-ticket-main">
          <header className="cine-ticket-header">
            <div className="cine-ticket-brand">
              <span className="cine-brand-mark">★</span>
              <div>
                <div className="cine-brand-name">CINEPHILIC</div>
                <div className="cine-brand-sub">OFFICIAL PREMIERE E-PASS</div>
              </div>
            </div>

            <div className="cine-ticket-status-group">
              {serverVerified && <span className="cine-server-pill">SERVER VERIFIED</span>}
              <span className={`cine-status-pill ${isCancelled ? 'is-cancelled' : 'is-confirmed'}`}>
                {status}
              </span>
            </div>
          </header>

          <section className="cine-movie-hero">
            <img
              src={posterUrl}
              alt={`${movieTitle} Poster`}
              className="cine-movie-poster"
              onError={(e) => {
                if (e.currentTarget.src !== FALLBACK_POSTER) {
                  e.currentTarget.src = FALLBACK_POSTER;
                }
              }}
            />

            <div className="cine-movie-meta">
              <div className="cine-format-row">
                <span className="cine-format-tag">{format}</span>
                <span className="cine-meta-pill">{language}</span>
                <span className="cine-meta-pill">{runtime}</span>
              </div>

              <h2 className="cine-movie-title">{movieTitle}</h2>
              <p className="cine-theatre-name">{theatreName}</p>
              <p className="cine-theatre-sub">
                {theatreLocation} • {screenName}
              </p>
            </div>
          </section>

          <section className="cine-details-grid">
            <div className="cine-detail-tile">
              <span className="cine-tile-label">SHOW DATE</span>
              <span className="cine-tile-value">{bookingDate}</span>
            </div>
            <div className="cine-detail-tile">
              <span className="cine-tile-label">SHOWTIME</span>
              <span className="cine-tile-value is-gold">{showTime}</span>
            </div>
            <div className="cine-detail-tile">
              <span className="cine-tile-label">SCREEN</span>
              <span className="cine-tile-value">{screenName}</span>
            </div>
            <div className="cine-detail-tile">
              <span className="cine-tile-label">PASSENGER</span>
              <span className="cine-tile-value">{passengerName}</span>
            </div>
          </section>

          <section className="cine-seats-bar">
            <div className="cine-seats-header">
              <span className="cine-tile-label">
                RESERVED SEATS ({ticketCount} {ticketCount === 1 ? 'TICKET' : 'TICKETS'})
              </span>
              <span className="cine-passenger-email">{passengerEmail}</span>
            </div>
            <div className="cine-seat-chips">
              {seats.length > 0 ? (
                seats.map((seat) => (
                  <span key={seat} className="cine-seat-chip">
                    {seat}
                  </span>
                ))
              ) : (
                <span className="cine-seat-chip">GENERAL ADMIT</span>
              )}
            </div>
          </section>

          <footer className="cine-fare-strip">
            <div className="cine-fare-breakdown">
              <div>
                <span>Tickets:</span> <strong>₹{subtotal}</strong>
              </div>
              <div>
                <span>Fee:</span> <strong>₹{convenienceFee}</strong>
              </div>
              {discountAmount > 0 && (
                <div className="is-discount">
                  <span>Promo{ticket.promoCode ? ` (${ticket.promoCode})` : ''}:</span>{' '}
                  <strong>-₹{discountAmount}</strong>
                </div>
              )}
            </div>
            <div className="cine-total-paid">
              <span className="cine-tile-label">{paymentMethod}</span>
              <div className="cine-total-amount">₹{finalAmount}</div>
            </div>
          </footer>
        </div>

        <div className="cine-ticket-perforation" aria-hidden="true">
          <span className="cine-notch cine-notch-top" />
          <span className="cine-perf-line" />
          <span className="cine-notch cine-notch-bottom" />
        </div>

        <aside className="cine-ticket-stub">
          <div className="cine-stub-top">
            <span className="cine-stub-kicker">BOOKING REFERENCE</span>
            <div className="cine-booking-ref">{bookingRef}</div>
          </div>

          <div className="cine-qr-frame">
            {!qrFailed ? (
              <img
                src={qrSrc}
                alt={`QR Code for ${bookingRef}`}
                className="cine-qr-img"
                onError={() => setQrFailed(true)}
              />
            ) : (
              <div className="cine-qr-fallback">
                <span>QR</span>
                <strong>{bookingRef}</strong>
              </div>
            )}
          </div>

          <p className="cine-stub-scan-copy">
            Scan this digital gate pass at {screenName} entrance. Doors open 20 mins prior to
            showtime.
          </p>

          <div className="cine-stub-actions no-print">
            {onDownload && (
              <button
                type="button"
                className="btn btn-primary cine-stub-btn"
                onClick={onDownload}
                disabled={downloading}
              >
                {downloading ? 'Generating Pass...' : 'Download Server E-Ticket'}
              </button>
            )}
            {onPrint && (
              <button
                type="button"
                className="btn btn-secondary cine-stub-btn"
                onClick={onPrint}
              >
                Print Ticket
              </button>
            )}
            {downloadError && <p className="cine-download-error">{downloadError}</p>}
          </div>
        </aside>
      </div>
    </article>
  );
}
