import { useEffect, useMemo, useState } from 'react';
import { MOVIES_DATA } from '../data/moviesData';
import { CITY_THEATRES } from '../data/theatresData';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../routes/RouterContext';
import { FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
import { detectGpsLocation, matchNearestTheatreCity } from '../utils/geolocation';
import './Booking.css';

const CITY_KEYS = Object.keys(CITY_THEATRES);

export default function Theatres() {
  const { searchParams, navigate } = useRouter();
  const auth = useAuth();

  const [currentCity, setCurrentCity] = useState(() => {
    const savedLocation = localStorage.getItem('cinephilic_location');
    if (savedLocation && CITY_THEATRES[savedLocation]) return savedLocation;
    if (auth?.user?.city && CITY_THEATRES[auth.user.city]) return auth.user.city;
    return 'Delhi NCR';
  });

  const [modalTheatre, setModalTheatre] = useState(null);
  const [selectedTime, setSelectedTime] = useState('06:45 PM');
  const [detectingLocation, setDetectingLocation] = useState(false);

  const movieIdParam = searchParams.get('movieId') || searchParams.get('id') || '101';
  const selectedMovie = useMemo(() => {
    const numId = parseInt(movieIdParam, 10);
    return MOVIES_DATA.find((m) => m.id === numId) || MOVIES_DATA[0];
  }, [movieIdParam]);

  const theatres = CITY_THEATRES[currentCity] || CITY_THEATRES['Delhi NCR'];

  useEffect(() => {
    if (!modalTheatre) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setModalTheatre(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [modalTheatre]);

  const handleCityChange = (city) => {
    if (!CITY_THEATRES[city]) return;
    setCurrentCity(city);
    localStorage.setItem('cinephilic_location', city);
    if (auth?.user) {
      auth.updateUser({ city });
    }
  };

  const handleDetectLocation = async () => {
    setDetectingLocation(true);
    try {
      const loc = await detectGpsLocation();
      const nearestHub = matchNearestTheatreCity(loc.city, loc.latitude, loc.longitude, CITY_KEYS);
      handleCityChange(nearestHub);
      const label = loc.city && loc.city.toLowerCase() !== nearestHub.toLowerCase()
        ? `${loc.city} (showing nearest cinemas in ${nearestHub})`
        : nearestHub;
      alert(`Detected GPS Location: ${label}`);
    } catch (err) {
      alert(err.message || 'Could not detect GPS location.');
    } finally {
      setDetectingLocation(false);
    }
  };

  const openTicketModal = (theatre, preferredTime = null) => {
    setModalTheatre(theatre);
    setSelectedTime(preferredTime || theatre.times[0]);
  };

  const proceedToSeats = () => {
    if (!modalTheatre || !selectedMovie) return;
    const url = `/seats?movieId=${selectedMovie.id}&theatreId=${modalTheatre.id}&time=${encodeURIComponent(
      selectedTime
    )}`;
    setModalTheatre(null);
    navigate(url);
  };

  return (
    <main className="container theatres-page">
      {selectedMovie && (
        <div id="selected-movie-banner" className="booking-movie-banner">
          <img
            src={normalizeAssetPath(selectedMovie.poster_path)}
            alt={selectedMovie.title}
            className="booking-movie-banner-poster"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_POSTER;
            }}
          />
          <div className="booking-movie-banner-info">
            <span className="badge badge-red">Step 1: Select Cinema &amp; Showtime</span>
            <h2 className="booking-movie-banner-title">{selectedMovie.title}</h2>
            <p className="booking-movie-banner-meta">
              {selectedMovie.genre ? selectedMovie.genre.join(', ') : 'Action'} &bull;{' '}
              {selectedMovie.language} &bull; {selectedMovie.runtime || '2h 30m'}
            </p>
          </div>
          <div>
            <a href="/movies" className="btn btn-outline booking-change-movie-btn">
              Change Movie
            </a>
          </div>
        </div>
      )}

      <div className="theatres-toolbar">
        <div>
          <h2 className="section-title">Available Theatres &amp; Multiplexes</h2>
          <p className="theatres-toolbar-sub">
            Choose your preferred cinema hall location &amp; select showtime
          </p>
        </div>

        <div className="theatres-location-controls">
          <span className="theatres-location-label">Select Location:</span>
          <select
            id="theatre-city-select"
            className="theatres-city-select"
            value={currentCity}
            onChange={(e) => handleCityChange(e.target.value)}
          >
            {CITY_KEYS.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-outline theatres-detect-btn"
            disabled={detectingLocation}
            onClick={handleDetectLocation}
          >
            {detectingLocation ? 'Detecting...' : 'Detect GPS'}
          </button>
        </div>
      </div>

      <div id="theatres-list">
        {theatres.map((t) => (
          <div
            key={t.id}
            className="theatre-card"
            onClick={() => openTicketModal(t)}
          >
            <div className="theatre-card-left">
              <div className="theatre-name">
                <span>{t.name}</span>
              </div>
              <div className="theatre-info">
                <span>
                  {t.location} ({t.distance})
                </span>
                <span className="facility-tag">{t.format}</span>
              </div>
              <div className="card-showtime-pills">
                {t.times.map((time) => (
                  <span
                    key={time}
                    className="card-time-pill"
                    onClick={(e) => {
                      e.stopPropagation();
                      openTicketModal(t, time);
                    }}
                  >
                    {time}
                  </span>
                ))}
              </div>
            </div>

            <div className="theatre-card-cta">
              <button
                type="button"
                className="btn btn-primary theatre-select-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  openTicketModal(t);
                }}
              >
                Select Showtimes &rarr;
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalTheatre && selectedMovie && (
        <div
          id="ticket-modal-overlay"
          className="ticket-modal-overlay active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalTheatre(null);
          }}
        >
          <div className="ticket-card-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ticket-close-btn"
              aria-label="Close ticket modal"
              onClick={() => setModalTheatre(null)}
            >
              ✕
            </button>

            <div className="ticket-header">
              <img
                src={normalizeAssetPath(selectedMovie.poster_path)}
                alt={selectedMovie.title}
                className="ticket-poster-thumb"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_POSTER;
                }}
              />
              <div className="ticket-header-info">
                <div className="ticket-gold-badge">OFFICIAL CINEMA PASS</div>
                <div className="ticket-movie-title">{selectedMovie.title}</div>
                <div className="ticket-theatre-name">{modalTheatre.name}</div>
                <div className="ticket-location">
                  {modalTheatre.location} ({modalTheatre.distance}) &bull; {modalTheatre.format}
                </div>
              </div>
            </div>

            <div className="ticket-body">
              <div className="ticket-section-label">
                <span>Choose Showtime Slot</span>
                <span className="ticket-today-label">Today</span>
              </div>
              <div className="ticket-showtime-grid" id="ticket-time-grid">
                {modalTheatre.times.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`ticket-time-btn${t === selectedTime ? ' active' : ''}`}
                    onClick={() => setSelectedTime(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="ticket-section-label">Ticket Tier Options</div>
              <div className="ticket-pricing-row">
                <div className="ticket-price-chip">
                  <span>Executive Seats</span>
                  <span className="ticket-price-val">₹{modalTheatre.execPrice}</span>
                </div>
                <div className="ticket-price-chip">
                  <span>VIP Recliner</span>
                  <span className="ticket-price-val">₹{modalTheatre.vipPrice}</span>
                </div>
              </div>
            </div>

            <div className="ticket-perforated-line" />

            <div className="ticket-stub-footer">
              <div className="ticket-city-meta">
                City: <strong>{currentCity}</strong>
              </div>
              <button type="button" className="btn-proceed-seats" onClick={proceedToSeats}>
                Proceed to Seats &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
