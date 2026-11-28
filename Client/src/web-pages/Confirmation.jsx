import { useEffect, useState } from 'react';
import { downloadTicketHtmlApi, getTicketApi } from '../api/bookingApi';
import { getAccessToken } from '../api/httpClient';
import CinemaTicket from '../local-comps/ticket/CinemaTicket';
import { useRouter } from '../routes/RouterContext';
import './Checkout.css';

const DEFAULT_TICKET = {
  bookingRef: 'CNV-447254',
  status: 'CONFIRMED',
  movieTitle: 'Mirzapur: The Movie',
  moviePoster: 'attributes/posters/mirzapur.jpg',
  movieFormat: 'IMAX 2D',
  movieLanguage: 'Hindi',
  movieRuntime: '148 mins',
  theatreName: 'Cinephilic IMAX 4K - Grand Plaza',
  theatreLocation: 'Connaught Place, New Delhi',
  screenName: 'AUDI 01 • LASER IMAX',
  bookingDate: new Date().toLocaleDateString(),
  showTime: '06:45 PM',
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
            ? 'Fetching your encrypted gate pass from the Cinephilic ticket server...'
            : 'Your digital Cinephilic premiere ticket is ready. Present the scannable QR gate pass at theatre entry.'}
        </p>
      </div>

      <CinemaTicket
        ticket={ticket}
        serverVerified={serverVerified}
        downloading={downloading}
        downloadError={downloadError}
        onDownload={serverVerified ? handleDownloadTicket : undefined}
        onPrint={() => window.print()}
      />

      <div className="confirmation-actions no-print">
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
          className="btn btn-primary confirmation-action-pill"
        >
          Back to Home
        </button>
      </div>
    </main>
  );
}
