import { useMemo, useState } from 'react';

const FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500';

const CATEGORY_TABS = [
  { key: 'all', label: 'All Releases' },
  { key: 'bollywood', label: 'Bollywood' },
  { key: 'hollywood', label: 'Hollywood' },
  { key: 'regional', label: 'Regional' },
];

function normalizeAssetPath(path) {
  if (!path) return FALLBACK_POSTER;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
    return path;
  }
  return `/${path}`;
}

export default function NowShowingGrid({ movies = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredMovies = useMemo(() => {
    const nowShowing = movies.filter((m) => m.status === 'now_showing');
    if (selectedCategory === 'all') return nowShowing;
    return nowShowing.filter((m) => m.category === selectedCategory);
  }, [movies, selectedCategory]);

  return (
    <section className="section">
      <div className="section-header home-section-header">
        <div>
          <h2 className="section-title">Now Showing in Cinemas</h2>
          <p className="home-section-subtitle">
            Explore official releases playing across theaters
          </p>
        </div>

        <div className="home-category-tabs" id="home-category-tabs">
          {CATEGORY_TABS.map((tab) => {
            const isActive = selectedCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                className={`home-cat-tab btn ${isActive ? 'active btn-secondary' : 'btn-outline'}`}
                onClick={() => setSelectedCategory(tab.key)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <a href="/movies" className="view-all-btn">
          View all movies &rarr;
        </a>
      </div>

      <div className="movie-grid-carousel" id="now-showing-grid">
        {filteredMovies.map((movie) => (
          <div key={movie.id} className="movie-card">
            <div className="poster-wrapper">
              <span className="badge badge-tag tag-badge-top">
                {movie.category ? movie.category.toUpperCase() : 'NOW SHOWING'}
              </span>
              <span className="movie-rating-pill">★ {movie.rating}</span>
              <img
                src={normalizeAssetPath(movie.poster_path)}
                alt={movie.title}
                className="poster-img"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_POSTER;
                }}
              />
            </div>

            <div className="card-details">
              <div className="card-genres">
                {Array.isArray(movie.genre) ? movie.genre.join(', ') : 'Cinema'} &bull;{' '}
                {movie.language || 'Hindi'}
              </div>
              <h3 className="card-title">{movie.title}</h3>
              <a
                className="btn btn-dark card-action-btn"
                href={`/movie-details?id=${movie.id}`}
              >
                More Details
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
