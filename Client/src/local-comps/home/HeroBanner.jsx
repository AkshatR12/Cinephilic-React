import { useCallback, useEffect, useRef, useState } from 'react';

const FALLBACK_BANNER =
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1200';

function normalizeAssetPath(path) {
  if (!path) return FALLBACK_BANNER;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  return `/${path}`;
}

export default function HeroBanner({ movies = [], featuredMovies = [] }) {
  const source = movies.length > 0 ? movies : featuredMovies;
  const slides = source.filter((m) => m.banner_path).slice(0, 8);
  const totalSlides = slides.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);

  const nextSlide = useCallback(() => {
    if (totalSlides === 0) return;
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    if (totalSlides === 0) return;
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return undefined;
    const timer = setInterval(nextSlide, 4500);
    return () => clearInterval(timer);
  }, [totalSlides, isPaused, nextSlide]);

  if (totalSlides === 0) return null;

  const handleTouchStart = (e) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };

  const handleTouchEnd = (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const delta = touchStartX.current - touchEndX;
    if (delta > 40) {
      nextSlide();
    } else if (delta < -40) {
      prevSlide();
    }
  };

  return (
    <section className="banner-slider-section" id="hero-section">
      <div
        className="banner-slider-container"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className="banner-slider-track"
          id="banner-slider-track"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {slides.map((movie) => (
            <a
              key={movie.id}
              href={`/movie-details?id=${movie.id}`}
              className="banner-slide"
              title={`View details for ${movie.title}`}
            >
              <img
                src={normalizeAssetPath(movie.banner_path)}
                alt={movie.title}
                className="banner-slide-bg"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_BANNER;
                }}
              />
              <div className="banner-slide-overlay" />
              <div className="banner-slide-content">
                <div className="banner-badge-row">
                  <span className="banner-tag">
                    {movie.status === 'coming_soon' ? 'Coming Soon' : 'Now Showing'}
                  </span>
                  <span className="banner-rating-pill">★ {movie.rating} / 10</span>
                  <span className="banner-lang-badge">{movie.language}</span>
                </div>
                <h1 className="banner-title">{movie.title}</h1>
                <p className="banner-tagline">&ldquo;{movie.tagline}&rdquo;</p>
                <div className="banner-cta-btn">
                  <span>More Details</span>
                  <span className="banner-cta-arrow">&rarr;</span>
                </div>
              </div>
            </a>
          ))}
        </div>

        <button
          type="button"
          className="banner-nav-btn prev-btn"
          id="banner-prev-btn"
          aria-label="Previous Slide"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            prevSlide();
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <button
          type="button"
          className="banner-nav-btn next-btn"
          id="banner-next-btn"
          aria-label="Next Slide"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            nextSlide();
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        <div className="banner-dots-container" id="banner-dots-container">
          {slides.map((movie, idx) => (
            <button
              key={movie.id}
              type="button"
              className={`banner-dot ${idx === currentIndex ? 'active' : ''}`}
              aria-label={`Slide ${idx + 1}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
