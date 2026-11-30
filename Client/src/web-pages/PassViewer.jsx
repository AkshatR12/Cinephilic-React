import { useMemo } from 'react';
import { useRouter } from '../routes/RouterContext';
import { FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
import {
  decodeTicketPassParam,
  normalizeTicketDetails,
} from '../utils/ticketPassUrl';
import './PassViewer.css';

function formatReadableDate(rawDate) {
  if (!rawDate) return 'Today';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(rawDate))) {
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

function findLocalBookingByRef(refCode) {
  try {
    const rawList = localStorage.getItem('cinephilic_user_bookings');
    if (rawList) {
      const list = JSON.parse(rawList);
      if (Array.isArray(list)) {
        const match = list.find(
          (item) => item && (!refCode || item.bookingRef === refCode || item.id === refCode)
        );
        if (match) return match;
      }
    }
    const lastRaw = localStorage.getItem('cinephilic_last_confirmed');
    return lastRaw ? JSON.parse(lastRaw) : null;
  } catch {
    return null;
  }
}

export default function PassViewer() {
  const { searchParams, navigate } = useRouter();
  const dataParam = searchParams.get('d');
  const refParam = searchParams.get('ref');

  const pass = useMemo(() => {
    if (dataParam) {
      const decoded = decodeTicketPassParam(dataParam);
      if (decoded) return decoded;
    }
    const stored = findLocalBookingByRef(refParam);
    return stored ? normalizeTicketDetails(stored) : null;
  }, [dataParam, refParam]);

  if (!pass) {
    return (
      <main className="pass-viewer-shell">
        <section className="pass-empty-card">
          <div className="pass-brand-badge">CINEPHILIC DIGITAL PASS</div>
          <h1>Ticket Pass Not Found</h1>
          <p>
            This QR link is incomplete or expired. Open your booking in Cinephilic to generate a
            fresh scannable pass.
          </p>
          <button
            type="button"
            className="pass-cta-btn"
            onClick={() => navigate('/')}
          >
            Back to Cinephilic Home
          </button>
        </section>
      </main>
    );
  }

  const isCancelled = pass.status.includes('CANCEL');
  const posterUrl = normalizeAssetPath(pass.poster, FALLBACK_POSTER);

  return (
    <main className="pass-viewer-shell">
      <article className="pass-mobile-ticket" aria-label={`Verified M-Ticket ${pass.bookingRef}`}>
        {/* Top Crimson Verified Header */}
        <header className="pass-mobile-head">
          <div className="pass-head-brand">
            <span className="pass-head-star" aria-hidden="true">★</span>
            <span>CINEPHILIC VERIFIED M-TICKET</span>
          </div>
          <span className={`pass-head-status ${isCancelled ? 'is-cancelled' : 'is-confirmed'}`}>
            {isCancelled ? 'CANCELLED' : '✓ VALID GATE PASS'}
          </span>
        </header>

        {/* Movie Details Section */}
        <section className="pass-mobile-movie">
          <img
            src={posterUrl}
            alt={`${pass.movieTitle} Poster`}
            className="pass-mobile-poster"
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK_POSTER) {
                e.currentTarget.src = FALLBACK_POSTER;
              }
            }}
          />

          <div className="pass-mobile-movie-meta">
            <div className="pass-pills-row">
              <span className="pass-pill-cert">{pass.certificate}</span>
              <span className="pass-pill-fmt">{pass.format}</span>
              <span className="pass-pill-runtime">{pass.runtime}</span>
            </div>

            <h1 className="pass-mobile-title">{pass.movieTitle}</h1>

            <div className="pass-genre-row">
              {pass.genres.map((g) => (
                <span key={g} className="pass-genre-chip">
                  {g}
                </span>
              ))}
            </div>

            <div className="pass-lang-line">
              <span>Language:</span> <strong>{String(pass.language).replace(/\s*•\s*/g, ', ')}</strong>
            </div>
          </div>
        </section>

        {pass.description && (
          <p className="pass-movie-synopsis">{pass.description}</p>
        )}

        {/* Punched Paper Divider */}
        <div className="pass-paper-divider" aria-hidden="true">
          <span className="pass-notch left" />
          <span className="pass-dash-rule" />
          <span className="pass-notch right" />
        </div>

        {/* Venue & Showtime Schedule */}
        <section className="pass-venue-section">
          <div className="pass-venue-box">
            <span className="pass-k">CINEMA / THEATRE</span>
            <strong className="pass-venue-name">{pass.theatreName}</strong>
            <span className="pass-venue-place">{pass.theatreLocation}</span>
          </div>

          <div className="pass-detail-grid">
            <div className="pass-detail-cell">
              <span className="pass-k">SHOW DATE</span>
              <span className="pass-v">{formatReadableDate(pass.bookingDate)}</span>
            </div>
            <div className="pass-detail-cell">
              <span className="pass-k">SHOWTIME</span>
              <span className="pass-v is-red">{pass.showTime}</span>
            </div>
            <div className="pass-detail-cell">
              <span className="pass-k">SCREEN / AUDI</span>
              <span className="pass-v">{pass.screenName}</span>
            </div>
            <div className="pass-detail-cell">
              <span className="pass-k">BOOKING REF</span>
              <span className="pass-v is-mono">{pass.bookingRef}</span>
            </div>
          </div>
        </section>

        {/* Reserved Seats Box */}
        <section className="pass-seats-section">
          <div className="pass-seats-head">
            <span className="pass-k">
              BOOKED SEAT{pass.seats.length === 1 ? '' : 'S'} ({pass.ticketCount})
            </span>
            <span className="pass-admit-pill">
              ADMIT {pass.ticketCount} {pass.ticketCount === 1 ? 'PERSON' : 'PERSONS'}
            </span>
          </div>
          <div className="pass-seats-chips">
            {pass.seats.length > 0 ? (
              pass.seats.map((seat) => (
                <span key={seat} className="pass-seat-chip">
                  {seat}
                </span>
              ))
            ) : (
              <span className="pass-seat-chip">GENERAL ADMIT</span>
            )}
          </div>
        </section>

        {/* Attendee & Payment Receipt */}
        <section className="pass-receipt-section">
          <div className="pass-receipt-row">
            <span>Guest Name</span>
            <strong>{pass.passengerName}</strong>
          </div>
          <div className="pass-receipt-row">
            <span>Contact Email</span>
            <strong>{pass.passengerEmail}</strong>
          </div>
          <div className="pass-receipt-row">
            <span>Payment Method</span>
            <strong>{pass.paymentMethod}</strong>
          </div>
          <div className="pass-receipt-row is-total">
            <span>Total Paid</span>
            <strong>₹{pass.finalAmount}</strong>
          </div>
        </section>

        {/* Barcode Footer */}
        <footer className="pass-mobile-foot">
          <div className="pass-barcode-bars" aria-hidden="true" />
          <div className="pass-barcode-code">
            {pass.bookingRef} &bull; CINEPHILIC DIGITAL ADMIT PASS
          </div>
          <div className="pass-foot-actions no-print">
            <button type="button" className="pass-btn-outline" onClick={() => window.print()}>
              Print / Save PDF
            </button>
            <button type="button" className="pass-cta-btn" onClick={() => navigate('/movies')}>
              Explore Movies
            </button>
          </div>
        </footer>
      </article>
    </main>
  );
}
