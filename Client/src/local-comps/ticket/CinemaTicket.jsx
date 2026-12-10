import { useMemo, useState } from 'react';
import { FALLBACK_POSTER, normalizeAssetPath } from '../../utils/assetPath';
import {
  buildTicketPassUrl,
  normalizeTicketDetails,
} from '../../utils/ticketPassUrl';
import './CinemaTicket.css';

function formatTicketDate(rawDate) {
  if (!rawDate) {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  const isoMatch = String(rawDate).match(/^\d{4}-\d{2}-\d{2}$/);
  if (isoMatch) {
    const parsed = new Date(`${rawDate}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  }
  return rawDate;
}

export default function CinemaTicket({
  ticket,
  serverVerified = false,
}) {
  const [qrFailed, setQrFailed] = useState(false);

  const normalized = useMemo(() => normalizeTicketDetails(ticket), [ticket]);
  const passUrl = useMemo(() => (ticket ? buildTicketPassUrl(ticket) : ''), [ticket]);

  if (!normalized) return null;

  const {
    bookingRef,
    movieTitle,
    genres,
    language,
    format,
    certificate,
    runtime,
    poster,
    theatreName,
    theatreLocation,
    screenName,
    showTime,
    seats,
    ticketCount,
    subtotal,
    convenienceFee,
    discountAmount,
    finalAmount,
    paymentMethod,
    passengerName,
    passengerEmail,
    status,
  } = normalized;

  const bookingDate = formatTicketDate(normalized.bookingDate);
  const posterUrl = normalizeAssetPath(poster, FALLBACK_POSTER);
  const cleanLanguage = String(language).split('•')[0].trim();
  const isCancelled = status.includes('CANCEL');

  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&format=svg&ecc=L&margin=0&bgcolor=ffffff&color=000000&data=${encodeURIComponent(
    passUrl
  )}`;

  return (
    <article className="cine-pass-wrapper" aria-label={`Movie ticket ${bookingRef}`}>
      <div className={`cine-pass-card${isCancelled ? ' is-cancelled-card' : ''}`}>
        {/* Top Crimson Cinema Strip */}
        <div className="cine-pass-ribbon">
          <div className="cine-pass-brand">
            <span className="cine-pass-star" aria-hidden="true">★</span>
            <span>CINEPHILIC M-TICKET</span>
            <span className="cine-pass-sep">&bull;</span>
            <span className="cine-pass-admit">
              ADMIT {ticketCount} {ticketCount === 1 ? 'PERSON' : 'PERSONS'}
            </span>
          </div>

          <div className="cine-pass-badges">
            {serverVerified && <span className="cine-pass-verified">VERIFIED PASS</span>}
            <span className={`cine-pass-status ${isCancelled ? 'is-cancelled' : 'is-confirmed'}`}>
              {isCancelled ? 'CANCELLED' : '✓ CONFIRMED'}
            </span>
          </div>
        </div>

        {/* Two-Part White Paper Perforated Ticket Body */}
        <div className="cine-pass-grid">
          {/* Left Main Paper Ticket */}
          <div className="cine-pass-main">
            <div className="cine-pass-movie-row">
              <div className="cine-pass-poster-box">
                <img
                  src={posterUrl}
                  alt={`${movieTitle} Poster`}
                  className="cine-pass-poster"
                  onError={(e) => {
                    if (e.currentTarget.src !== FALLBACK_POSTER) {
                      e.currentTarget.src = FALLBACK_POSTER;
                    }
                  }}
                />
              </div>

              <div className="cine-pass-movie-info">
                <div className="cine-pass-tags">
                  <span className="cine-pass-cert">{certificate}</span>
                  <span className="cine-pass-tag">{format}</span>
                  <span className="cine-pass-meta-txt">
                    {cleanLanguage} &bull; {runtime}
                    {genres.length > 0 ? ` • ${genres.slice(0, 2).join(', ')}` : ''}
                  </span>
                </div>

                <h2 className="cine-pass-title">{movieTitle}</h2>
                <div className="cine-pass-cinema">{theatreName}</div>
                <div className="cine-pass-loc">{theatreLocation}</div>

                <div className="cine-pass-schedule">
                  <div className="cine-sched-item">
                    <span className="cine-field-k">DATE</span>
                    <span className="cine-field-v">{bookingDate}</span>
                  </div>
                  <div className="cine-sched-item">
                    <span className="cine-field-k">SHOWTIME</span>
                    <span className="cine-field-v is-accent">{showTime}</span>
                  </div>
                  <div className="cine-sched-item">
                    <span className="cine-field-k">SCREEN / AUDI</span>
                    <span className="cine-field-v">{screenName}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="cine-pass-seats-strip">
              <div className="cine-pass-seats-col">
                <span className="cine-field-k">
                  RESERVED SEAT{seats.length === 1 ? '' : 'S'} ({ticketCount})
                </span>
                <div className="cine-pass-seats-list">
                  {seats.length > 0 ? (
                    seats.map((seat) => (
                      <span key={seat} className="cine-pass-seat-chip">
                        {seat}
                      </span>
                    ))
                  ) : (
                    <span className="cine-pass-seat-chip">GENERAL ADMIT</span>
                  )}
                </div>
              </div>

              <div className="cine-pass-guest">
                <span className="cine-field-k">BOOKED BY</span>
                <span className="cine-pass-guest-name">{passengerName}</span>
                <span className="cine-pass-guest-email">{passengerEmail}</span>
              </div>
            </div>

            <footer className="cine-pass-fare-row">
              <div className="cine-pass-fare-items">
                <span>
                  Ticket(s) Fare: <strong>₹{subtotal}</strong>
                </span>
                <span>
                  Convenience Fee: <strong>₹{convenienceFee}</strong>
                </span>
                {discountAmount > 0 && (
                  <span className="is-promo">
                    Discount{ticket.promoCode ? ` (${ticket.promoCode})` : ''}:{' '}
                    <strong>-₹{discountAmount}</strong>
                  </span>
                )}
              </div>
              <div className="cine-pass-total-box">
                <span className="cine-field-k">{paymentMethod}</span>
                <span className="cine-pass-total-amt">₹{finalAmount}</span>
              </div>
            </footer>
          </div>

          {/* Perforated Paper Tear Spine with Circular Cutouts */}
          <div className="cine-pass-perforation" aria-hidden="true">
            <span className="cine-punch cine-punch-top" />
            <span className="cine-tear-dots" />
            <span className="cine-punch cine-punch-bottom" />
          </div>

          {/* Right Detachable Tear-Off Gate Stub */}
          <aside className="cine-pass-stub">
            <div className="cine-stub-head">
              <span className="cine-stub-label">GATE ENTRY STUB</span>
              <div className="cine-stub-ref">{bookingRef}</div>
            </div>

            <a
              href={passUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cine-stub-qr-link"
              title="Scan with phone camera or click to view digital pass"
            >
              <div className="cine-stub-qr-wrap">
                <span className="cine-corner tl" />
                <span className="cine-corner tr" />
                <span className="cine-corner bl" />
                <span className="cine-corner br" />
                {!qrFailed ? (
                  <img
                    src={qrSrc}
                    alt={`QR Gate Pass ${bookingRef}`}
                    className="cine-stub-qr-img"
                    onError={() => setQrFailed(true)}
                  />
                ) : (
                  <div className="cine-stub-qr-fallback">
                    <strong>QR PASS</strong>
                    <span>{bookingRef}</span>
                  </div>
                )}
              </div>
            </a>

            <div className="cine-stub-note">SCAN ON PHONE TO VIEW PASS</div>

            <div className="cine-stub-barcode-wrap" aria-hidden="true">
              <div className="cine-stub-barcode" />
              <div className="cine-stub-barcode-num">
                {bookingRef.replace('-', '')} &bull; CINEPHILIC
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
