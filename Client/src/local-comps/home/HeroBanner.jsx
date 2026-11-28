import { useEffect, useState } from 'react';
import { useRouter } from '../../routes/RouterContext';
import { FALLBACK_BANNER, normalizeAssetPath } from '../../utils/assetPath';

export default function HeroBanner({ movies = [] }) {
  const { navigate } = useRouter();
  const slides = movies.filter((m) => m.banner_path).slice(0, 6);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const activeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(id);
  }, [count, paused]);

  if (count === 0) return null;

  const activeMovie = slides[activeIndex];
  const step = (delta) => setIndex((i) => (i + delta + count) % count);

  return (
    <section
      className="home-hero"
      aria-label="Featured Releases"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="home-hero-frame">
        <img
          key={activeMovie.id}
          src={normalizeAssetPath(activeMovie.banner_path, FALLBACK_BANNER)}
          alt={activeMovie.title}
          className="home-hero-bg"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_BANNER) {
              e.currentTarget.src = FALLBACK_BANNER;
            }
          }}
        />
        <div className="home-hero-scrim" />

        <div className="home-hero-content">
          <div className="home-hero-meta">
            <span className="home-pill-accent">
              {activeMovie.status === 'coming_soon' ? 'Coming Soon' : 'Now Showing'}
            </span>
            <span className="home-pill-rating">★ {activeMovie.rating} / 10</span>
            <span className="home-pill-muted">
              {activeMovie.language} • {activeMovie.format || 'IMAX'}
            </span>
          </div>

          <h1 className="home-hero-title">{activeMovie.title}</h1>
          {activeMovie.tagline && <p className="home-hero-tagline">{activeMovie.tagline}</p>}

          <div className="home-hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/theatres?movieId=${activeMovie.id}`)}
            >
              Book Tickets →
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(`/movie-details?id=${activeMovie.id}`)}
            >
              Details
            </button>
          </div>
        </div>

        {count > 1 && (
          <div className="home-hero-controls">
            <div className="home-hero-dots" role="tablist" aria-label="Featured slides">
              {slides.map((movie, i) => (
                <button
                  key={movie.id}
                  type="button"
                  aria-label={`Slide ${i + 1}: ${movie.title}`}
                  className={`home-hero-dot${i === activeIndex ? ' active' : ''}`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <div className="home-hero-arrows">
              <button
                type="button"
                className="home-arrow-btn"
                aria-label="Previous slide"
                onClick={() => step(-1)}
              >
                ‹
              </button>
              <button
                type="button"
                className="home-arrow-btn"
                aria-label="Next slide"
                onClick={() => step(1)}
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
