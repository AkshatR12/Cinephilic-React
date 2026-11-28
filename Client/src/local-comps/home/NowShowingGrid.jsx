import { useMemo, useState } from 'react';
import { useRouter } from '../../routes/RouterContext';
import { FALLBACK_POSTER, normalizeAssetPath } from '../../utils/assetPath';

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
    const active = movies.filter((m) => m.status === 'now_showing');
    const filtered =
      category === 'all' ? active : active.filter((m) => m.category === category);
    return filtered.slice(0, 8);
  }, [movies, category]);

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
            View all ({movies.length}) →
          </a>
        </div>
      </div>

      <div className="home-movie-grid" id="now-showing-grid">
        {visibleMovies.map((movie) => (
          <article key={movie.id} className="home-movie-card">
            <a
              href={`/movie-details?id=${movie.id}`}
              className="home-poster-link"
              onClick={(e) => {
                e.preventDefault();
                navigate(`/movie-details?id=${movie.id}`);
              }}
            >
              <div className="home-poster-box">
                <img
                  src={normalizeAssetPath(movie.poster_path, FALLBACK_POSTER)}
                  alt={movie.title}
                  className="home-poster-img"
                  loading="lazy"
                  onError={(e) => {
                    if (e.currentTarget.src !== FALLBACK_POSTER) {
                      e.currentTarget.src = FALLBACK_POSTER;
                    }
                  }}
                />
                <div className="home-poster-fade" />
                <span className="home-card-rating">★ {movie.rating}</span>
                {movie.category && (
                  <span className="home-card-cat">{movie.category.toUpperCase()}</span>
                )}
              </div>
            </a>

            <div className="home-card-body">
              <p className="home-card-meta">
                {Array.isArray(movie.genre) ? movie.genre.slice(0, 2).join(' • ') : 'Cinema'} ·{' '}
                {movie.language || 'Hindi'}
              </p>
              <h3 className="home-card-title">{movie.title}</h3>
              <button
                type="button"
                className="btn btn-dark home-card-btn"
                onClick={() => navigate(`/theatres?movieId=${movie.id}`)}
              >
                Book Now
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
