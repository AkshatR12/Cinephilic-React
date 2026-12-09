import { useMemo, useState } from 'react';
import { useRouter } from '../../routes/RouterContext';
import { formatMovieRating, formatMovieReleaseDate } from '../../data/moviesData';
import { normalizeAssetPath } from '../../utils/assetPath';

const CATEGORIES = [
  { key: 'all', label: 'Featured' },
  { key: 'bollywood', label: 'Bollywood' },
  { key: 'hollywood', label: 'Hollywood' },
  { key: 'regional', label: 'Regional' },
];

export default function NowShowingGrid({ movies = [] }) {
  const { navigate } = useRouter();
  const [category, setCategory] = useState('all');

  const visibleMovies = useMemo(() => {
    const active = movies.filter(
      (movie) =>
        movie.status === 'now_showing' || movie.homeNowShowingReplacement
    );
    const filtered =
      category === 'all' ? active : active.filter((movie) => movie.category === category);
    return filtered;
  }, [movies, category]);
  const nowShowingCount = movies.filter(
    (movie) => movie.status === 'now_showing' || movie.homeNowShowingReplacement
  ).length;

  const renderMovieCards = (items, isUpcoming) =>
    items.map((movie) => (
      <article key={movie.id} className="home-movie-card">
        <a
          href={`/movie-details?id=${movie.id}`}
          className="home-poster-link"
          onClick={(event) => {
            event.preventDefault();
            navigate(`/movie-details?id=${movie.id}`);
          }}
        >
          <div className="home-poster-box">
            {movie.poster_path && (
              <img
                src={normalizeAssetPath(movie.poster_path, '')}
                alt={movie.title}
                className="home-poster-img"
                onError={(event) => {
                  event.currentTarget.hidden = true;
                }}
              />
            )}
            <div className="home-poster-fade" />
            {movie.rating != null && (
              <span className="home-card-rating">
                ★ {movie.ratingScale === 5 ? formatMovieRating(movie) : movie.rating}
              </span>
            )}
            {movie.category && (
              <span className="home-card-cat">{movie.category.toUpperCase()}</span>
            )}
          </div>
        </a>

        <div className="home-card-body">
          <p className="home-card-meta">
            {Array.isArray(movie.genre) ? movie.genre.slice(0, 2).join(' • ') : ''}{' '}
            {movie.language ? `· ${movie.language}` : ''}
          </p>
          <h3 className="home-card-title">{movie.title}</h3>
          {isUpcoming && (
            <p className="home-card-meta">
              {formatMovieReleaseDate(movie.releaseDate) || 'Release date unavailable'}
            </p>
          )}
          <button
            type="button"
            className="btn btn-dark home-card-btn"
            onClick={() =>
              navigate(
                isUpcoming || movie.status !== 'now_showing'
                  || movie.bookingUnavailable
                  ? `/movie-details?id=${movie.id}`
                  : `/theatres?movieId=${movie.id}`
              )
            }
          >
            {isUpcoming || movie.status !== 'now_showing' || movie.bookingUnavailable
              ? 'View Details'
              : 'Book Now'}
          </button>
        </div>
      </article>
    ));

  return (
    <section className="home-catalog">
      <div className="home-catalog-head">
        <div>
          <h2 className="section-title">Now Showing</h2>
          <p className="home-subtitle">Handpicked theatrical releases near you</p>
        </div>

        <div className="home-tabs-wrap">
          <div className="home-filter-pills" role="tablist" aria-label="Filter releases">
            {CATEGORIES.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`home-filter-pill${category === tab.key ? ' active' : ''}`}
                onClick={() => setCategory(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <a
            href="/movies"
            className="home-view-all"
            onClick={(e) => {
              e.preventDefault();
              navigate('/movies');
            }}
          >
            View all ({nowShowingCount}) →
          </a>
        </div>
      </div>

      <div className="home-movie-grid" id="now-showing-grid">
        {renderMovieCards(visibleMovies, false)}
      </div>

    </section>
  );
}
