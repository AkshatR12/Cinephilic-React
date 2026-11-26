import { useMemo, useState } from 'react';
import { MOVIES_DATA } from '../data/moviesData';
import { SHOWTIMES } from '../data/showsData';
import { findTheatreById } from '../data/theatresData';
import { useRouter } from '../routes/RouterContext';
import { FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
import './Booking.css';

function buildDateTabs() {
  const today = new Date();
  const options = { month: 'short', day: 'numeric' };
  const weekdayOptions = { weekday: 'short' };

  return Array.from({ length: 4 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return {
      label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', weekdayOptions),
      date: d.toLocaleDateString('en-US', options),
    };
  });
}

export default function Shows() {
  const { searchParams } = useRouter();
  const dateTabs = useMemo(() => buildDateTabs(), []);
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);

  const movieIdParam = searchParams.get('movieId') || searchParams.get('id');
  const theatreId = searchParams.get('theatreId') || 'th-1';

  const movie = useMemo(() => {
    const numId = parseInt(movieIdParam || '', 10);
    return MOVIES_DATA.find((m) => m.id === numId) || MOVIES_DATA[0];
  }, [movieIdParam]);

  const theatre = useMemo(() => findTheatreById(theatreId), [theatreId]);

  if (!movie) return null;

  return (
    <main className="container shows-page">
      <div id="show-header" className="booking-movie-banner">
        <img
          src={normalizeAssetPath(movie.poster_path)}
          alt={movie.title}
          className="booking-movie-banner-poster"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_POSTER;
          }}
        />
        <div className="booking-movie-banner-info">
          <span className="badge badge-red">Step 2: Select Date &amp; Show Time</span>
          <h2 className="booking-movie-banner-title">{movie.title}</h2>
          <p className="booking-movie-banner-meta">
            Cinema: <strong style={{ color: '#fff' }}>{theatre.name}</strong> &bull; {movie.language}
          </p>
        </div>
      </div>

      <div className="shows-section-label">Select Date:</div>
      <div className="date-selector" id="date-tabs">
        {dateTabs.map((d, idx) => (
          <button
            key={d.date}
            type="button"
            className={`date-btn${idx === selectedDateIdx ? ' active' : ''}`}
            onClick={() => setSelectedDateIdx(idx)}
          >
            <div className="date-btn-day">{d.label}</div>
            <div className="date-btn-date">{d.date}</div>
          </button>
        ))}
      </div>

      <div>
        <h3 className="shows-slots-heading">Available Screening Slots</h3>
        <div className="showtime-grid" id="showtimes-grid">
          {SHOWTIMES.map((s) => (
            <a
              key={s.id}
              href={`/seats?movieId=${movie.id}&theatreId=${theatreId}&showId=${s.id}&time=${encodeURIComponent(
                s.time
              )}&price=${s.price}`}
              className="time-slot"
            >
              <div className="time-slot-time">{s.time}</div>
              <div className="time-slot-meta">
                {s.type} &bull; ₹{s.price}
              </div>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
