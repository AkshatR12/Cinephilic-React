import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { lockSeatsApi, resolveSeatMapApi } from '../api/bookingApi';
import { getAccessToken } from '../api/httpClient';
import { MOVIES_DATA } from '../data/moviesData';
import { findTheatreById } from '../data/theatresData';
import { useAuth } from '../context/AuthContext';
import SeatCountModal from '../local-comps/seats/SeatCountModal';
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

const ROW_BLOCKS = [
  [1, 5],
  [6, 17],
  [18, 22],
];

function isBestsellerSeat(row, seatNum) {
  if (row === 'A' || row === 'B') return seatNum >= 9 && seatNum <= 14;
  if (['C', 'D', 'E', 'F', 'G', 'H'].includes(row)) {
    return seatNum >= 8 && seatNum <= 15;
  }
  return false;
}

function findContiguousChunk(row, startNum, neededCount, occupied, alreadySelectedSet) {
  const block = ROW_BLOCKS.find(([min, max]) => startNum >= min && startNum <= max) || [1, 22];
  const [blockMin, blockMax] = block;
  const picked = [];

  for (let n = startNum; n <= blockMax && picked.length < neededCount; n += 1) {
    const code = `${row}${n}`;
    if (occupied.has(code) || alreadySelectedSet.has(code)) break;
    picked.push(code);
  }

  if (picked.length < neededCount) {
    for (let n = startNum - 1; n >= blockMin && picked.length < neededCount; n -= 1) {
      const code = `${row}${n}`;
      if (occupied.has(code) || alreadySelectedSet.has(code)) break;
      picked.unshift(code);
    }
  }

  return picked;
}

function formatReadableDate(dateParam) {
  if (!dateParam) return 'Today';
  const parsed = new Date(`${dateParam}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateParam;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function Seats({ onSeatsInfoChange }) {
  const { searchParams, navigate } = useRouter();
  const auth = useAuth();

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [desiredSeatCount, setDesiredSeatCount] = useState(2);
  const [bestsellerPreferred, setBestsellerPreferred] = useState(false);
  const [seatCountModalOpen, setSeatCountModalOpen] = useState(true);

  const [resolvedShow, setResolvedShow] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState(OCCUPIED_SEATS);
  const [seatPriceMap, setSeatPriceMap] = useState(null);
  const [lockingSeats, setLockingSeats] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const showIdParam = searchParams.get('showId');
  const movieIdParam = searchParams.get('movieId') || searchParams.get('id') || '101';
  const initialShowTime = searchParams.get('time') || '06:45 PM';
  const theatreId = searchParams.get('theatreId') || 'th-10';
  const dateParam = searchParams.get('date') || '';

  const [activeShowTime, setActiveShowTime] = useState(initialShowTime);

  useEffect(() => {
    setActiveShowTime(initialShowTime);
  }, [initialShowTime]);

  const currentMovie = useMemo(() => {
    const numId = parseInt(movieIdParam, 10);
    return MOVIES_DATA.find((m) => m.id === numId) || MOVIES_DATA[0];
  }, [movieIdParam]);

  const currentTheatre = useMemo(() => findTheatreById(theatreId), [theatreId]);

  const activeShowMeta = useMemo(() => {
    const list = currentTheatre?.shows || [];
    return list.find((s) => s.time === activeShowTime) || list[0] || null;
  }, [currentTheatre, activeShowTime]);

  const tiers = useMemo(() => {
    const basePrime = activeShowMeta?.price || currentTheatre?.execPrice || 220;
    const baseRecliner = activeShowMeta?.vipPrice || currentTheatre?.vipPrice || 460;
    const extraLegroom = basePrime + 20;
    const classic = Math.max(140, basePrime - 40);

    const defs = [
      {
        type: 'recliner',
        shortName: 'RECLINER ROWS',
        name: `RECLINER ROWS — ₹${baseRecliner}`,
        rows: ['A', 'B'],
        price: baseRecliner,
      },
      {
        type: 'legroom',
        shortName: 'EXTRA LEGROOM ROWS',
        name: `EXTRA LEGROOM ROWS — ₹${extraLegroom}`,
        rows: ['C', 'D'],
        price: extraLegroom,
      },
      {
        type: 'executive',
        shortName: 'PRIME ROWS',
        name: `PRIME ROWS — ₹${basePrime}`,
        rows: ['E', 'F', 'G', 'H'],
        price: basePrime,
      },
      {
        type: 'club',
        shortName: 'CLASSIC ROWS',
        name: `CLASSIC ROWS — ₹${classic}`,
        rows: ['I', 'J', 'K', 'L'],
        price: classic,
      },
    ];

    return defs.map((tier) => {
      const totalSeats = tier.rows.length * 22;
      let bookedCount = 0;
      tier.rows.forEach((r) => {
        for (let i = 1; i <= 22; i += 1) {
          if (occupiedSeats.has(`${r}${i}`)) bookedCount += 1;
        }
      });
      const available = totalSeats - bookedCount;
      let statusText = 'AVAILABLE';
      let statusClass = 'is-available';
      if (available <= 0) {
        statusText = 'SOLD OUT';
        statusClass = 'is-sold';
      } else if (available / totalSeats < 0.25) {
        statusText = 'FAST FILLING';
        statusClass = 'is-fast';
      }
      return { ...tier, statusText, statusClass };
    });
  }, [activeShowMeta, currentTheatre, occupiedSeats]);

  const tierRowPriceLookup = useMemo(() => {
    const map = {};
    tiers.forEach((tier) => {
      tier.rows.forEach((r) => {
        map[r] = tier.price;
      });
    });
    return map;
  }, [tiers]);

  const loadSeatMap = useCallback(async () => {
    try {
      const data = await resolveSeatMapApi({
        showId: showIdParam,
        movieId: movieIdParam,
        theatreId,
        time: activeShowTime,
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
  }, [showIdParam, movieIdParam, theatreId, activeShowTime]);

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

  const openSeatCountPicker = useCallback(() => {
    setSeatCountModalOpen(true);
  }, []);

  useEffect(() => {
    const primaryLang = (currentMovie?.language || 'Hindi').split('•')[0].trim();
    const movieTitle = resolvedShow?.movieTitle || currentMovie?.title || 'Ramayana: Part One';
    const theatreName =
      resolvedShow?.theatreName || currentTheatre?.name || 'PVR: City Centre IT Park, Chandigarh';
    const showTimeLabel = resolvedShow?.showTime || activeShowTime;
    const dateLabel = formatReadableDate(dateParam);

    onSeatsInfoChange?.({
      movieTitle: `${movieTitle} - ${primaryLang}`,
      theatreName: `${theatreName} | ${dateLabel}`,
      showTime: showTimeLabel,
      ticketCount: desiredSeatCount,
      onEditTickets: openSeatCountPicker,
    });
  }, [
    resolvedShow,
    currentMovie,
    currentTheatre,
    activeShowTime,
    dateParam,
    desiredSeatCount,
    openSeatCountPicker,
    onSeatsInfoChange,
  ]);

  const resolveSeatPrice = useCallback(
    (id) => {
      if (seatPriceMap && seatPriceMap[id] != null) return seatPriceMap[id];
      return tierRowPriceLookup[id[0]] ?? 220;
    },
    [seatPriceMap, tierRowPriceLookup]
  );

  const handleConfirmSeatCount = (nextCount, preferBestseller) => {
    setDesiredSeatCount(nextCount);
    setBestsellerPreferred(preferBestseller);
    setSeatCountModalOpen(false);

    if (preferBestseller) {
      const candidateRows = ['F', 'E', 'G', 'D', 'C', 'H'];
      for (const row of candidateRows) {
        for (let start = 8; start <= 15 - nextCount + 1; start += 1) {
          const chunk = findContiguousChunk(row, start, nextCount, occupiedSeats, new Set());
          if (chunk.length === nextCount && chunk.every((c) => isBestsellerSeat(c[0], Number(c.slice(1))))) {
            setSelectedSeats(chunk);
            return;
          }
        }
      }
    }

    setSelectedSeats((prev) => (prev.length > nextCount ? prev.slice(0, nextCount) : prev));
  };

  const toggleSeat = (seatId) => {
    if (occupiedSeats.has(seatId)) return;
    const row = seatId[0];
    const seatNum = parseInt(seatId.slice(1), 10);

    setSelectedSeats((prev) => {
      if (desiredSeatCount === 1) {
        if (prev.includes(seatId)) return [];
        return [seatId];
      }

      if (prev.includes(seatId)) {
        return prev.filter((id) => id !== seatId);
      }

      if (prev.length >= desiredSeatCount) {
        return findContiguousChunk(row, seatNum, desiredSeatCount, occupiedSeats, new Set());
      }

      const remaining = desiredSeatCount - prev.length;
      const picked = findContiguousChunk(row, seatNum, remaining, occupiedSeats, new Set(prev));
      return [...prev, ...picked];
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
        setLockingSeats(false);
        if (err.status === 401 || err.status === 403) {
          setLoginModalOpen(true);
          return;
        }
        alert(err.message || 'One or more selected seats are no longer available.');
        await loadSeatMap();
        return;
      }
      setLockingSeats(false);
    }

    const bookingData = {
      showId: activeShowId,
      screenName: resolvedShow?.screenName || 'AUDI 01 • LASER IMAX',
      theatreLocation: resolvedShow?.theatreCity || currentTheatre?.location || '',
      movie: currentMovie,
      showTime: resolvedShow?.showTime || activeShowTime,
      theatre: resolvedShow?.theatreName || currentTheatre.name,
      seats: selectedSeats,
      totalAmount: grandTotal,
      bookingRef: `CNV-${Math.floor(100000 + Math.random() * 900000)}`,
      bookingDate: dateParam || resolvedShow?.showDate || new Date().toLocaleDateString(),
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
      const isBestseller = !isOccupied && isBestsellerSeat(row, seatNum);

      return (
        <button
          key={seatId}
          type="button"
          disabled={isOccupied}
          className={`seat${tierType === 'recliner' ? ' seat-recliner' : ''}${
            isBestseller ? ' seat-bestseller' : ''
          }${isOccupied ? ' occupied' : ''}${isSelected ? ' selected' : ''}`}
          onClick={() => toggleSeat(seatId)}
        >
          {String(seatNum).padStart(2, '0')}
        </button>
      );
    });

  const theatreSlots = currentTheatre?.shows || [{ time: activeShowTime, format: '2D' }];

  return (
    <>
      <main className="container seats-main">
        {/* Top Sub-bar: Back, Showtime Switcher, & Edit Seat Count */}
        <div className="seats-top-subbar">
          <div className="seats-showtime-strip">
            <button
              type="button"
              className="seats-back-chip"
              onClick={() => navigate(`/theatres?movieId=${currentMovie?.id || 101}`)}
            >
              &#8592; Theatres
            </button>

            <div className="seats-slot-pills">
              {theatreSlots.map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  className={`seats-slot-chip${slot.time === activeShowTime ? ' active' : ''}`}
                  onClick={() => {
                    setActiveShowTime(slot.time);
                    setSelectedSeats([]);
                  }}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="seats-edit-count-chip"
            onClick={() => setSeatCountModalOpen(true)}
          >
            <span>✎</span>
            <span>
              {desiredSeatCount} {desiredSeatCount === 1 ? 'Ticket' : 'Tickets'}
            </span>
          </button>
        </div>

        <div className="seat-legend">
          <div className="legend-item">
            <div className="seat" /> Available
          </div>
          <div className="legend-item">
            <div className="seat seat-bestseller" /> Bestseller
          </div>
          <div className="legend-item">
            <div className="seat seat-recliner" /> VIP Recliner
          </div>
          <div className="legend-item">
            <div className="seat selected" /> Selected
          </div>
          <div className="legend-item">
            <div className="seat occupied" /> Sold
          </div>
        </div>

        <div className="seats-container" id="seats-container">
          {tiers.map((tier) => (
            <Fragment key={tier.type}>
              <div className={`tier-header-divider ${tier.type}`}>
                <span>{tier.name}</span>
                <span className="tier-header-note">
                  {bestsellerPreferred
                    ? 'Gold Border = Bestseller Seats (No Extra Cost)'
                    : 'Click any seat to auto-select your group'}
                </span>
              </div>

              {tier.rows.map((row) => (
                <div key={row} className="seat-row">
                  <span className="row-label">{row}</span>
                  <div className="row-seats-group">
                    {ROW_BLOCKS.map(([start, end], blockIdx) => (
                      <Fragment key={`${row}-${start}`}>
                        {blockIdx > 0 && <span className="aisle-gap" />}
                        {renderSeatBlock(row, start, end, tier.type)}
                      </Fragment>
                    ))}
                  </div>
                  <span className="row-label">{row}</span>
                </div>
              ))}
            </Fragment>
          ))}
        </div>

        <div className="screen-wrapper seats-screen-bottom">
          <div className="screen-arch" />
          <div className="screen-text">
            ALL EYES THIS WAY &bull; {(resolvedShow?.screenName || 'AUDITORIUM SCREEN 1').toUpperCase()}
          </div>
        </div>
      </main>

      <div className="booking-bar">
        <div className="container booking-bar-inner">
          <div>
            <div className="booking-selected-meta">
              Selected Seats ({selectedSeats.length}/{desiredSeatCount}):{' '}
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
            {lockingSeats ? 'Reserving Seats...' : `Pay ₹${grandTotal} →`}
          </button>
        </div>
      </div>

      <SeatCountModal
        isOpen={seatCountModalOpen}
        initialCount={desiredSeatCount}
        bestsellerPreferred={bestsellerPreferred}
        tiers={tiers}
        onConfirm={handleConfirmSeatCount}
        onClose={() => setSeatCountModalOpen(false)}
      />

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
