import { useEffect, useMemo, useState } from 'react';
import { MOVIES_DATA } from '../data/moviesData';
import { useRouter } from '../routes/RouterContext';
import { FALLBACK_BANNER, FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
import './MovieDetails.css';

export default function MovieDetails() {
  const { searchParams } = useRouter();
  const [trailerOpen, setTrailerOpen] = useState(false);

  const movieIdParam = searchParams.get('id') || searchParams.get('movieId');

  const movie = useMemo(() => {
    if (!movieIdParam) return MOVIES_DATA[0];
    const numId = parseInt(movieIdParam, 10);
    return MOVIES_DATA.find((m) => m.id === numId) || MOVIES_DATA[0];
  }, [movieIdParam]);

  useEffect(() => {
    if (!trailerOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setTrailerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [trailerOpen]);

  if (!movie) return null;

  const isUpcoming = movie.status === 'coming_soon';
  const backdropUrl = normalizeAssetPath(movie.backdrop_path || movie.banner_path, FALLBACK_BANNER);

  return (
    <main className="container movie-details-page">
      <section
        className="details-hero"
        id="details-hero"
        style={{ backgroundImage: `url('${backdropUrl}')` }}
      >
        <div className="details-hero-overlay" />
        <div className="details-layout" id="details-layout">
          <img
            src={normalizeAssetPath(movie.poster_path)}
            alt={movie.title}
            className="details-poster"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_POSTER;
            }}
          />

          <div className="details-content">
            <p className="details-tagline">&ldquo;{movie.tagline}&rdquo;</p>
            <h1 className="details-title">{movie.title}</h1>
            <div className="details-meta-row">
              <span className="badge badge-gold">★ {movie.rating} / 10</span>
              <span className="badge badge-red">{movie.language}</span>
              <span className="details-meta-text">
                {movie.runtime} &bull; {movie.year}
              </span>
              <span className="details-meta-text">
                Director: <strong className="details-director">{movie.director}</strong>
              </span>
              <span className="badge details-format-badge">{movie.format || 'IMAX 4K'}</span>
            </div>
            <p className="details-overview">{movie.overview}</p>
            <div className="details-actions-row">
              {!isUpcoming ? (
                <a href={`/theatres?movieId=${movie.id}`} className="btn btn-primary details-cta-btn">
                  Book Tickets Now
                </a>
              ) : (
                <button type="button" className="btn details-upcoming-btn">
                  {movie.releaseDate || 'Releasing Soon'}
                </button>
              )}
              <button
                type="button"
                id="open-trailer-btn"
                className="btn btn-secondary details-trailer-btn"
                onClick={() => setTrailerOpen(true)}
              >
                ▶ Watch Trailer
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section details-cast-section">
        <div className="details-cast-header">
          <h2 className="section-title">Starring Cast &amp; Crew</h2>
          <span className="details-cast-subtitle">Lead Performances</span>
        </div>
        <div className="cast-grid" id="cast-grid">
          {(movie.cast || []).map((member, idx) => (
            <div key={`${member.name}-${idx}`} className="cast-card">
              <img
                src={member.photo}
                alt={member.name}
                className="cast-avatar"
                onError={(e) => {
                  e.currentTarget.src = '/assets/images/avatars/avatar_1.png';
                }}
              />
              <div className="cast-name">{member.name}</div>
              <div className="cast-role">{member.character}</div>
            </div>
          ))}
        </div>
      </section>

      {trailerOpen && (
        <div
          className="modal-overlay active"
          id="trailer-modal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTrailerOpen(false);
          }}
        >
          <div className="modal-container">
            <button
              type="button"
              className="modal-close"
              id="close-modal-btn"
              aria-label="Close trailer"
              onClick={() => setTrailerOpen(false)}
            >
              &times;
            </button>
            <div className="trailer-iframe-wrap">
              <iframe
                id="trailer-iframe"
                title={`${movie.title} Trailer`}
                src={`https://www.youtube.com/embed/${movie.trailer_key || 'Way9Dexny3w'}?autoplay=1`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
