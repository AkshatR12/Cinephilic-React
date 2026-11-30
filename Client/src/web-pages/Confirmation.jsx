import { useEffect, useState } from 'react';
import { downloadTicketHtmlApi, getTicketApi } from '../api/bookingApi';
import { getAccessToken } from '../api/httpClient';
import CinemaTicket from '../local-comps/ticket/CinemaTicket';
import { useRouter } from '../routes/RouterContext';
import './Checkout.css';

const DEFAULT_TICKET = {
  bookingRef: 'CNV-447254',
  status: 'CONFIRMED',
  movieTitle: 'Ramayana: Part One',
  moviePoster: 'attributes/posters/ramayana.jpg',
  movieFormat: 'IMAX 3D • Dolby Atmos',
  movieLanguage: 'Hindi',
  movieRuntime: '3h 15m',
  certificate: 'U',
  theatreName: 'PVR: Elante (IMAX & Luxe)',
  theatreLocation: 'Elante Mall, Industrial Area Phase I, Chandigarh',
  screenName: 'Screen 1 (IMAX)',
  bookingDate: new Date().toLocaleDateString(),
  showTime: '06:20 PM',
  seats: ['C9', 'C10'],
  ticketCount: 2,
  subtotal: 640,
  convenienceFee: 30,
  discountAmount: 0,
  finalAmount: 670,
  paymentMethod: 'UPI Instant',
  passengerName: 'Cinephile Guest',
  passengerEmail: 'guest@cinephilic.com',
};

function readLocalFallbackTicket() {
  try {
    const raw = localStorage.getItem('cinephilic_last_confirmed');
    return raw ? JSON.parse(raw) : DEFAULT_TICKET;
  } catch {
    return DEFAULT_TICKET;
  }
}

export default function Confirmation() {
  const { searchParams, navigate } = useRouter();
  const refParam = searchParams.get('ref');

  const [ticket, setTicket] = useState(readLocalFallbackTicket);
  const [serverVerified, setServerVerified] = useState(false);
  const [loadingTicket, setLoadingTicket] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    const fallback = readLocalFallbackTicket();
    const targetRef = refParam || fallback?.bookingRef;
    if (!targetRef || !getAccessToken()) {
      setTicket(fallback);
      setServerVerified(false);
      return;
    }

    let cancelled = false;
    setLoadingTicket(true);
    getTicketApi(targetRef)
      .then((serverTicket) => {
        if (cancelled || !serverTicket) return;
        setTicket(serverTicket);
        setServerVerified(true);
        localStorage.setItem('cinephilic_last_confirmed', JSON.stringify(serverTicket));
      })
      .catch(() => {
        if (cancelled) return;
        setTicket(fallback);
        setServerVerified(false);
      })
      .finally(() => {
        if (!cancelled) setLoadingTicket(false);
      });

    return () => {
      cancelled = true;
    };
  }, [refParam]);

  const handleDownloadTicket = async () => {
    const activeRef = ticket?.bookingRef;
    if (!activeRef) return;

    setDownloadError('');
    if (!getAccessToken()) {
      window.print();
      return;
    }

    setDownloading(true);
    try {
      await downloadTicketHtmlApi(activeRef);
    } catch (err) {
      setDownloadError(err.message || 'Could not download server ticket. Use Print instead.');
    } finally {
      setDownloading(false);
    }
  };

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
          {loadingTicket
            ? 'Verifying your digital cinema pass with the Cinephilic ticket server...'
            : 'Your official Cinephilic E-Ticket is ready. Present the QR gate pass at theatre entry.'}
        </p>
      </div>

      <CinemaTicket ticket={ticket} serverVerified={serverVerified} />

      {downloadError && (
        <p className="promo-status-msg err no-print" style={{ textAlign: 'center', marginBottom: '14px' }}>
          {downloadError}
        </p>
      )}

      <div className="confirmation-actions no-print">
        {serverVerified && (
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadTicket}
            className="btn btn-primary confirmation-action-pill"
          >
            {downloading ? 'Downloading Pass...' : 'Download Server E-Ticket'}
          </button>
        )}
        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-secondary confirmation-action-pill"
        >
          Print / Save PDF
        </button>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="btn btn-outline confirmation-action-pill"
        >
          View in My Bookings
        </button>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="btn btn-outline confirmation-action-pill"
        >
          Back to Home
        </button>
      </div>
    </main>
  );
}
