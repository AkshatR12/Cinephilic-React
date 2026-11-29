import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { lockSeatsApi, resolveSeatMapApi } from '../api/bookingApi';
import { getAccessToken } from '../api/httpClient';
import { MOVIES_DATA } from '../data/moviesData';
import { findTheatreById } from '../data/theatresData';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../routes/RouterContext';
import './Booking.css';

const OCCUPIED_SEATS = new Set([
  'A3', 'A4', 'A11', 'A12', 'B8', 'B9', 'B10',
  'C5', 'C6', 'C7', 'C14', 'C15', 'C16',
  'D2', 'D3', 'D10', 'D11', 'D12', 'D19', 'D20',
  'E8', 'E9', 'E14', 'E15', 'F4', 'F5', 'F11', 'F12', 'F13',
  'G7', 'G8', 'G9', 'G18', 'G19',
  'H3', 'H4', 'H10', 'H11', 'H12', 'H15', 'H16',
  'I6', 'I7', 'I8', 'I13', 'I14',
  'J2', 'J3', 'J11', 'J12', 'J19', 'J20',
  'K8', 'K9', 'K10', 'K15', 'K16',
  'L4', 'L5', 'L11', 'L12', 'L13',
]);

const TIERS = [
  { name: 'ROYAL VIP RECLINER — ₹480', type: 'recliner', rows: ['A', 'B'], price: 480 },
  { name: 'EXECUTIVE PRIME — ₹320', type: 'executive', rows: ['C', 'D', 'E', 'F', 'G'], price: 320 },
  { name: 'CLUB STANDARD — ₹240', type: 'club', rows: ['H', 'I', 'J', 'K', 'L'], price: 240 },
];

const TIER_PRICES = { A: 480, B: 480, C: 320, D: 320, E: 320, F: 320, G: 320 };
const getSeatPrice = (id) => TIER_PRICES[id[0]] ?? 240;

export default function Seats({ onSeatsInfoChange }) {
  const { searchParams, navigate } = useRouter();
  const auth = useAuth();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [resolvedShow, setResolvedShow] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState(OCCUPIED_SEATS);
  const [seatPriceMap, setSeatPriceMap] = useState(null);
  const [lockingSeats, setLockingSeats] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const showIdParam = searchParams.get('showId');
  const movieIdParam = searchParams.get('movieId') || searchParams.get('id') || '101';
  const showTime = searchParams.get('time') || '06:45 PM';
  const theatreId = searchParams.get('theatreId') || 'th-1';

  const currentMovie = useMemo(() => {
    const numId = parseInt(movieIdParam, 10);
    return MOVIES_DATA.find((m) => m.id === numId) || MOVIES_DATA[0];
  }, [movieIdParam]);

  const currentTheatre = useMemo(() => findTheatreById(theatreId), [theatreId]);

  const loadSeatMap = useCallback(async () => {
    try {
      const data = await resolveSeatMapApi({
        showId: showIdParam,
        movieId: movieIdParam,
        theatreId,
        time: showTime,
      });
      if (!data?.show) return;

      setResolvedShow(data.show);
      if (Array.isArray(data.seats) && data.seats.length > 0) {
        const nextOccupied = new Set();
        const priceLookup = {};
        data.seats.forEach((seat) => {
          priceLookup[seat.seatCode] = seat.price;
          if (
            seat.status === 'BOOKED' ||
            (seat.status === 'LOCKED' && !seat.lockedByCurrentUser)
          ) {
            nextOccupied.add(seat.seatCode);
          }
        });
        setOccupiedSeats(nextOccupied);
        setSeatPriceMap(priceLookup);
        setSelectedSeats((prev) => prev.filter((id) => !nextOccupied.has(id)));
      }
    } catch {
      setResolvedShow(null);
      setOccupiedSeats(OCCUPIED_SEATS);
      setSeatPriceMap(null);
    }
  }, [showIdParam, movieIdParam, theatreId, showTime]);

  useEffect(() => {
    loadSeatMap();
  }, [loadSeatMap]);

  useEffect(() => {
    if (!loginModalOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setLoginModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [loginModalOpen]);

  useEffect(() => {
    onSeatsInfoChange?.({
      movieTitle: resolvedShow?.movieTitle || currentMovie?.title || 'Mirzapur: The Movie',
      theatreName:
        resolvedShow?.theatreName || currentTheatre?.name || 'Cinephilic IMAX 4K - Grand Plaza',
      showTime: resolvedShow?.showTime || showTime,
    });
  }, [resolvedShow, currentMovie, currentTheatre, showTime, onSeatsInfoChange]);

  const resolveSeatPrice = useCallback(
    (id) => (seatPriceMap && seatPriceMap[id] != null ? seatPriceMap[id] : getSeatPrice(id)),
    [seatPriceMap]
  );

  const toggleSeat = (seatId) => {
    if (occupiedSeats.has(seatId)) return;
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((s) => s !== seatId);
      }
      if (prev.length >= 10) {
        alert('You can select a maximum of 10 seats per transaction.');
        return prev;
      }
      return [...prev, seatId];
    });
  };

  const grandTotal = useMemo(
    () => selectedSeats.reduce((sum, id) => sum + resolveSeatPrice(id), 0),
    [selectedSeats, resolveSeatPrice]
  );

  const handleProceedToCheckout = async () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat to proceed.');
      return;
    }

    const user = auth?.user || JSON.parse(localStorage.getItem('cinephilic_user') || 'null');
    if (!user) {
      setLoginModalOpen(true);
      return;
    }

    const activeShowId = resolvedShow?.id || (showIdParam ? Number(showIdParam) : null);

    if (activeShowId && getAccessToken()) {
      setLockingSeats(true);
      try {
        await lockSeatsApi(activeShowId, selectedSeats);
      } catch (err) {
        alert(err.message || 'One or more selected seats are no longer available.');
        await loadSeatMap();
        setLockingSeats(false);
        return;
      }
      setLockingSeats(false);
    }

    const bookingData = {
      showId: activeShowId,
      screenName: resolvedShow?.screenName || 'AUDI 01 • LASER IMAX',
      theatreLocation: resolvedShow?.theatreCity || currentTheatre?.location || '',
      movie: currentMovie,
      showTime: resolvedShow?.showTime || showTime,
      theatre: resolvedShow?.theatreName || currentTheatre.name,
      seats: selectedSeats,
      totalAmount: grandTotal,
      bookingRef: `CNV-${Math.floor(100000 + Math.random() * 900000)}`,
      bookingDate: resolvedShow?.showDate || new Date().toLocaleDateString(),
    };

    localStorage.setItem('cinephilic_current_booking', JSON.stringify(bookingData));
    navigate('/checkout');
  };

  const renderSeatBlock = (row, start, end, tierType) =>
    Array.from({ length: end - start + 1 }, (_, idx) => {
      const seatNum = start + idx;
      const seatId = `${row}${seatNum}`;
      const isOccupied = occupiedSeats.has(seatId);
      const isSelected = selectedSeats.includes(seatId);

      return (
        <button
          key={seatId}
          type="button"
          disabled={isOccupied}
          className={`seat${tierType === 'recliner' ? ' seat-recliner' : ''}${
            isOccupied ? ' occupied' : ''
          }${isSelected ? ' selected' : ''}`}
          onClick={() => toggleSeat(seatId)}
        >
          {seatNum}
        </button>
      );
    });

  return (
    <>
      <main className="container seats-main">
        <div className="seat-legend">
          <div className="legend-item">
            <div className="seat" /> Available
          </div>
          <div className="legend-item">
            <div className="seat seat-recliner" /> VIP Recliner (Gold)
          </div>
          <div className="legend-item">
            <div className="seat selected" /> Selected
          </div>
          <div className="legend-item">
            <div className="seat occupied" /> Reserved
          </div>
        </div>

        <div className="screen-wrapper">
          <div className="screen-arch" />
          <div className="screen-text">
            ALL EYES THIS WAY &bull; {(resolvedShow?.screenName || 'AUDITORIUM SCREEN 1').toUpperCase()}
          </div>
        </div>

        <div className="seats-container" id="seats-container">
          {TIERS.map((tier) => (
            <Fragment key={tier.type}>
              <div className={`tier-header-divider ${tier.type}`}>
                <span>{tier.name}</span>
                <span className="tier-header-note">Both Single &amp; Group Seating Available</span>
              </div>

              {tier.rows.map((row) => (
                <div key={row} className="seat-row">
                  <span className="row-label">{row}</span>
                  <div className="row-seats-group">
                    {renderSeatBlock(row, 1, 5, tier.type)}
                    <span className="aisle-gap" />
                    {renderSeatBlock(row, 6, 17, tier.type)}
                    <span className="aisle-gap" />
                    {renderSeatBlock(row, 18, 22, tier.type)}
                  </div>
                  <span className="row-label">{row}</span>
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </main>

      <div className="booking-bar">
        <div className="container booking-bar-inner">
          <div>
            <div className="booking-selected-meta">
              Selected Seats:{' '}
              <span id="selected-seats-list" className="booking-selected-badge">
                {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
              </span>
            </div>
            <div className="booking-price">
              <span id="selected-count">{selectedSeats.length}</span> Ticket(s) &bull;{' '}
              <span id="total-price">₹{grandTotal}</span>
            </div>
          </div>

          <button
            type="button"
            id="proceed-checkout-btn"
            className="btn btn-primary proceed-checkout-btn"
            disabled={selectedSeats.length === 0 || lockingSeats}
            onClick={handleProceedToCheckout}
          >
            {lockingSeats ? 'Reserving Seats...' : 'Proceed to Pay →'}
          </button>
        </div>
      </div>

      {loginModalOpen && (
        <div
          className="login-required-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) setLoginModalOpen(false);
          }}
        >
          <section
            className="login-required-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-required-title"
            aria-describedby="login-required-message"
          >
            <h2 id="login-required-title">Sign in Required</h2>
            <p id="login-required-message">
              Please sign in to proceed with your booking.
            </p>
            <div className="login-required-actions">
              <button
                type="button"
                className="login-required-sign-in"
                onClick={() => navigate('/auth?mode=login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="login-required-cancel"
                onClick={() => setLoginModalOpen(false)}
              >
                Cancel
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
