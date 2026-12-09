import { useEffect, useState } from 'react';
import { useRouter } from '../../routes/RouterContext';
import {
  formatMovieRating,
  formatMovieReleaseDate,
  getMovieBannerPath,
  getMovieRatingSortValue,
} from '../../data/moviesData';
import { normalizeAssetPath } from '../../utils/assetPath';

export default function HeroBanner({ movies = [] }) {
  const { navigate } = useRouter();
  const nowShowing = movies
    .filter((movie) => movie.status === 'now_showing' && getMovieBannerPath(movie))
    .sort((a, b) => getMovieRatingSortValue(b) - getMovieRatingSortValue(a));
  const comingSoon = movies
    .filter((movie) => movie.status === 'coming_soon' && getMovieBannerPath(movie))
    .sort((a, b) => String(a.releaseDate).localeCompare(String(b.releaseDate)));
  const slides = [];
  const slideCount = Math.max(nowShowing.length, comingSoon.length);
  for (let i = 0; i < slideCount && slides.length < 6; i += 1) {
    if (nowShowing[i]) slides.push(nowShowing[i]);
    if (comingSoon[i] && slides.length < 6) slides.push(comingSoon[i]);
  }
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const count = slides.length;
  const activeIndex = count > 0 ? index % count : 0;
  const activeMovie = slides[activeIndex];
  const bannerPath = activeMovie ? getMovieBannerPath(activeMovie) : '';
  const imageUrl = bannerPath
    ? normalizeAssetPath(bannerPath, '')
    : '';
  const isUpcoming = activeMovie?.status === 'coming_soon';
  const releaseDate = isUpcoming
    ? formatMovieReleaseDate(activeMovie.releaseDate)
    : '';
  const languagesAndFormats = isUpcoming
    ? [activeMovie.language, Array.isArray(activeMovie.genre) ? activeMovie.genre.slice(0, 2).join(' • ') : '']
        .filter(Boolean)
        .join(' • ')
    : [activeMovie?.language, activeMovie?.format]
        .filter(Boolean)
        .join(' • ');

  useEffect(() => {
    if (count <= 1 || paused) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(id);
  }, [count, paused]);

  useEffect(() => {
    setBackdropFailed(false);
  }, [activeMovie?.id]);

  if (count === 0) return null;

  const step = (delta) => setIndex((i) => (i + delta + count) % count);

  return (
    <section
      className="home-hero"
      aria-label="Featured Releases"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="home-hero-frame">
        {imageUrl && !backdropFailed && (
          <img
            key={activeMovie.id}
            src={imageUrl}
            alt={activeMovie.title}
            className="home-hero-bg"
            onError={() => setBackdropFailed(true)}
          />
        )}
        <div className="home-hero-scrim" />

        <div className="home-hero-content">
          <div className="home-hero-meta">
            <span className="home-pill-accent">
              {activeMovie.status === 'coming_soon'
                ? 'Coming Soon'
                : activeMovie.status === 'now_showing'
                  ? 'Now Showing'
                  : 'In Catalogue'}
            </span>
            {activeMovie.rating != null && (
              <span className="home-pill-rating">
                ★ {formatMovieRating(activeMovie)}
              </span>
            )}
            {isUpcoming && releaseDate && (
              <span className="home-pill-muted">Releasing {releaseDate}</span>
            )}
            {languagesAndFormats && (
              <span className="home-pill-muted">{languagesAndFormats}</span>
            )}
          </div>

          <h1 className="home-hero-title">{activeMovie.title}</h1>
          <p className="home-hero-tagline">
            {activeMovie.overview || activeMovie.tagline || ''}
          </p>

          <div className="home-hero-actions">
            {activeMovie.status === 'now_showing' && !activeMovie.bookingUnavailable && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate(`/theatres?movieId=${activeMovie.id}`)}
              >
                Book Tickets →
              </button>
            )}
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
