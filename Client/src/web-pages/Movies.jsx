import { useEffect, useMemo, useState } from 'react';
import { MOVIES_DATA } from '../data/moviesData';
import { useRouter } from '../routes/RouterContext';
import { FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
import './Movies.css';

const CATEGORY_TABS = [
  { key: 'all', label: 'All Releases' },
  { key: 'bollywood', label: 'Bollywood (Hindi)' },
  { key: 'hollywood', label: 'Hollywood' },
  { key: 'regional', label: 'Regional (South & North)' },
];

const STATUS_TABS = [
  { key: 'all', label: 'All Movies' },
  { key: 'now_showing', label: 'Now Showing' },
];

const GENRE_OPTIONS = [
  'Action',
  'Crime',
  'Horror',
  'Sci-Fi',
  'Adventure',
  'Drama',
  'Comedy',
  'Romance',
  'Mythology',
  'Devotional',
  'Historical',
  'War',
  'Animation',
  'Fantasy',
  'Mystery',
];

const LANGUAGE_OPTIONS = [
  'Hindi',
  'Punjabi',
  'Haryanvi',
  'English',
  'Malayalam',
  'Tibetan',
  'Telugu',
  'Tamil',
];

export default function Movies() {
  const { searchParams } = useRouter();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [sortBy, setSortBy] = useState('rating-desc');

  useEffect(() => {
    const tab = searchParams.get('tab') || searchParams.get('status');
    const cat = searchParams.get('category');

    if (tab === 'upcoming' || tab === 'coming_soon') {
      setStatusFilter('coming_soon');
    } else if (tab === 'now_showing') {
      setStatusFilter('now_showing');
    }

    if (cat) {
      setCategoryFilter(cat.toLowerCase());
    }
  }, [searchParams]);

  const filteredMovies = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    const list = MOVIES_DATA.filter((movie) => {
      const matchSearch =
        !q ||
        movie.title.toLowerCase().includes(q) ||
        (movie.overview && movie.overview.toLowerCase().includes(q)) ||
        (movie.director && movie.director.toLowerCase().includes(q));

      const matchCategory = categoryFilter === 'all' || movie.category === categoryFilter;
      const matchStatus = statusFilter === 'all' || movie.status === statusFilter;
      const matchGenre =
        genreFilter === 'all' ||
        (Array.isArray(movie.genre) &&
          movie.genre.some((g) => g.toLowerCase() === genreFilter.toLowerCase()));

      let matchLang = true;
      if (languageFilter !== 'all') {
        const selectedLower = languageFilter.toLowerCase();
        const movieLangLower = (movie.language || '').toLowerCase();
        matchLang =
          movieLangLower.includes(selectedLower) ||
          (selectedLower === 'en' && movieLangLower === 'english') ||
          (selectedLower === 'english' && movieLangLower === 'en') ||
          (selectedLower === 'hi' && movieLangLower === 'hindi') ||
          (selectedLower === 'hindi' && movieLangLower === 'hi');
      }

      return matchSearch && matchCategory && matchStatus && matchGenre && matchLang;
    });

    if (sortBy === 'rating-desc') {
      return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    if (sortBy === 'title-asc') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.price || 280) - (b.price || 280));
    }
    return list;
  }, [searchQuery, categoryFilter, statusFilter, genreFilter, languageFilter, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setGenreFilter('all');
    setLanguageFilter('all');
    setSortBy('rating-desc');
    setStatusFilter('all');
    setCategoryFilter('all');
  };

  return (
    <main className="container movies-page">
      <div className="movies-header">
        <div className="movies-header-badge">{MOVIES_DATA.length} Blockbusters In Cinemas</div>
        <h1>Explore Movies Catalog</h1>
        <p>
          Discover trending hits, filter by language or genre, and reserve your cinema tickets
          instantly.
        </p>
      </div>

      <div className="category-filter-wrapper">
        <div className="category-tabs-group" id="category-tabs">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`category-tab-btn${categoryFilter === tab.key ? ' active' : ''}`}
              onClick={() => setCategoryFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="status-tabs-group">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`status-tab-btn${statusFilter === tab.key ? ' active' : ''}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box-wrap">
          <span className="search-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            id="search-input"
            className="search-input"
            placeholder="Search by movie title, director, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          id="genre-filter"
          className="filter-select"
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
        >
          <option value="all">All Genres</option>
          {GENRE_OPTIONS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          id="language-filter"
          className="filter-select"
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
        >
          <option value="all">All Languages</option>
          {LANGUAGE_OPTIONS.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>

        <select
          id="sort-filter"
          className="filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="rating-desc">Sort by Rating</option>
          <option value="title-asc">Sort by Title</option>
          <option value="price-asc">Sort by Price</option>
        </select>
      </div>

      {filteredMovies.length > 0 ? (
        <div className="movie-grid" id="movies-catalog-grid">
          {filteredMovies.map((m) => {
            const isUpcoming = m.status === 'coming_soon';
            const categoryLabel = (m.category || 'CINEMA').toUpperCase();
            const genresText = m.genre ? m.genre.slice(0, 2).join(' • ') : 'Cinema';

            return (
              <div key={m.id} className="movie-card">
                <a href={`/theatres?movieId=${m.id}`} className="movie-poster-wrap">
                  <img
                    src={normalizeAssetPath(m.poster_path)}
                    alt={m.title}
                    className="movie-poster"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_POSTER;
                    }}
                  />
                  <div className="poster-gradient-overlay" />
                  <span className="category-badge-top">{categoryLabel}</span>
                  <span className={`movie-rating-badge${isUpcoming ? ' upcoming' : ''}`}>
                    {isUpcoming ? 'Soon' : `★ ${m.rating}`}
                  </span>
                </a>

                <div className="movie-card-info">
                  <div className="movie-card-genres">{genresText}</div>
                  <a href={`/theatres?movieId=${m.id}`} className="movie-card-title">
                    {m.title}
                  </a>
                  <div className="movie-card-meta-row">
                    <span>{m.language || 'Hindi'}</span>
                    <span className="movie-card-price">
                      {isUpcoming ? m.releaseDate || 'Coming Soon' : `₹${m.price || 280}`}
                    </span>
                  </div>
                  <div className="movie-card-actions">
                    <a href={`/movie-details?id=${m.id}`} className="btn-card-info">
                      Details
                    </a>
                    {!isUpcoming ? (
                      <a href={`/theatres?movieId=${m.id}`} className="btn-card-book">
                        Book
                      </a>
                    ) : (
                      <a href={`/movie-details?id=${m.id}`} className="btn-card-info">
                        Notify
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state" id="empty-state">
          <div className="empty-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="2" y1="7" x2="7" y2="7" />
              <line x1="2" y1="17" x2="7" y2="17" />
              <line x1="17" y1="17" x2="22" y2="17" />
              <line x1="17" y1="7" x2="22" y2="7" />
            </svg>
          </div>
          <h3>No movies found</h3>
          <p>Try searching for a different title or clearing your active filters.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="btn btn-secondary movies-reset-btn"
          >
            Reset Filters
          </button>
        </div>
      )}
    </main>
  );
}
