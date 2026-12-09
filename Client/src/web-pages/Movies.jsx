import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  formatMovieRating,
  formatMovieReleaseDate,
  getMovieRatingSortValue,
  getMovieBannerPath,
  MovieService,
} from '../data/moviesData';
import { CITY_THEATRES } from '../data/theatresData';
import { useRouter } from '../routes/RouterContext';
import { normalizeAssetPath } from '../utils/assetPath';
import { detectGpsLocation, matchNearestTheatreCity } from '../utils/geolocation';
import './Movies.css';

const CITY_OPTIONS = Object.keys(CITY_THEATRES);
const LANGUAGE_OPTIONS = ['Hindi', 'English', 'Punjabi', 'Tamil', 'Telugu', 'Japanese'];
const GENRE_OPTIONS = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Drama',
  'Family',
  'Fantasy',
  'Horror',
  'Musical',
  'Mythology',
  'Romantic',
  'Sci-Fi',
  'Spy',
  'Thriller',
];
const FORMAT_OPTIONS = ['2D', '3D', 'IMAX 2D', 'IMAX 3D', '4DX', '4DX 3D'];

function toggleListValue(list, value) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export default function Movies() {
  const auth = useAuth();
  const { searchParams, navigate } = useRouter();
  const [cityName, setCityName] = useState(() => {
    const savedLocation = localStorage.getItem('cinephilic_location');
    if (savedLocation && CITY_THEATRES[savedLocation]) return savedLocation;
    if (auth?.user?.city && CITY_THEATRES[auth.user.city]) return auth.user.city;
    return 'Chandigarh';
  });
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState(null);

  const [movies, setMovies] = useState([]);
  const [catalogError, setCatalogError] = useState('');
  const [loading, setLoading] = useState(true);
  const [bannerBackdropFailed, setBannerBackdropFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    MovieService.getAllMovies()
      .then((catalog) => {
        if (!cancelled) setMovies(catalog);
      })
      .catch((error) => {
        if (!cancelled) setCatalogError(error.message || 'Unable to load movies.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const spotlightMovies = useMemo(
    () =>
      movies
        .filter(
          (movie) =>
            getMovieBannerPath(movie) &&
            (movie.status === 'now_showing' ||
              movie.status === 'coming_soon' ||
              movie.homeNowShowingReplacement)
        )
        .slice(0, 5),
    [movies]
  );
  const [bannerIdx, setBannerIdx] = useState(0);

  const [statusFilter, setStatusFilter] = useState('now_showing');
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [selectedFormats, setSelectedFormats] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('votes-desc');

  const [openGroups, setOpenGroups] = useState({
    languages: true,
    genres: false,
    formats: false,
  });

  useEffect(() => {
    if (spotlightMovies.length <= 1) return undefined;
    const timer = setInterval(
      () => setBannerIdx((prev) => (prev + 1) % spotlightMovies.length),
      5000
    );
    return () => clearInterval(timer);
  }, [spotlightMovies.length]);

  const activeBannerMovie =
    spotlightMovies.length > 0
      ? spotlightMovies[bannerIdx % spotlightMovies.length]
      : null;

  useEffect(() => {
    setBannerBackdropFailed(false);
  }, [activeBannerMovie?.id]);

  useEffect(() => {
    const tab = searchParams.get('tab') || searchParams.get('status');
    const lang = searchParams.get('lang') || searchParams.get('language');
    const genre = searchParams.get('genre');

    if (tab === 'upcoming' || tab === 'coming_soon') {
      setStatusFilter('coming_soon');
    } else if (tab === 'all') {
      setStatusFilter('all');
    } else if (tab === 'now_showing') {
      setStatusFilter('now_showing');
    }

    if (lang) setSelectedLanguages([lang]);
    if (genre) setSelectedGenres([genre]);
  }, [searchParams]);

  const comingSoonCount = useMemo(
    () => movies.filter((movie) => movie.status === 'coming_soon').length,
    [movies]
  );

  const filteredMovies = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    const list = movies.filter((movie) => {
      const matchStatus =
        statusFilter === 'all' ||
        movie.status === statusFilter ||
        (statusFilter === 'now_showing' && movie.homeNowShowingReplacement);

      const matchSearch =
        !q ||
        movie.title.toLowerCase().includes(q) ||
        (movie.director && movie.director.toLowerCase().includes(q)) ||
        (Array.isArray(movie.cast) &&
          movie.cast.some(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              (c.character && c.character.toLowerCase().includes(q))
          ));

      const movieLangs = (movie.language || '').toLowerCase();
      const matchLang =
        selectedLanguages.length === 0 ||
        selectedLanguages.some((l) => movieLangs.includes(l.toLowerCase()));

      const movieGenres = Array.isArray(movie.genre)
        ? movie.genre.map((g) => g.toLowerCase())
        : [];
      const matchGenre =
        selectedGenres.length === 0 ||
        selectedGenres.some((g) => movieGenres.includes(g.toLowerCase()));

      const movieFormats = (movie.format || '')
        .split('•')
        .map((f) => f.trim().toLowerCase());
      const matchFormat =
        selectedFormats.length === 0 ||
        selectedFormats.some((f) => movieFormats.includes(f.toLowerCase()));

      return matchStatus && matchSearch && matchLang && matchGenre && matchFormat;
    });

    if (sortBy === 'votes-desc') {
      return [...list].sort((a, b) => (b.votesCount || 0) - (a.votesCount || 0));
    }
    if (sortBy === 'rating-desc') {
      return [...list].sort(
        (a, b) => getMovieRatingSortValue(b) - getMovieRatingSortValue(a)
      );
    }
    if (sortBy === 'title-asc') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.price || 280) - (b.price || 280));
    }
    return list;
  }, [movies, statusFilter, searchQuery, selectedLanguages, selectedGenres, selectedFormats, sortBy]);

  const hasActiveFilters =
    selectedLanguages.length > 0 ||
    selectedGenres.length > 0 ||
    selectedFormats.length > 0 ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedLanguages([]);
    setSelectedGenres([]);
    setSelectedFormats([]);
    setStatusFilter('now_showing');
  };

  const toggleGroup = (key) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleCityChange = (city) => {
    if (!CITY_THEATRES[city]) return;
    setCityName(city);
    localStorage.setItem('cinephilic_location', city);
    if (auth?.user) auth.updateUser({ city });
    setLocationFeedback({ type: 'success', message: `Location set to ${city}.` });
  };

  const handleDetectLocation = async () => {
    setDetectingLocation(true);
    setLocationFeedback(null);

    try {
      const location = await detectGpsLocation();
      const nearestCity = matchNearestTheatreCity(
        location.city,
        location.latitude,
        location.longitude,
        CITY_OPTIONS
      );
      handleCityChange(nearestCity);

      if (location.city && location.city.toLowerCase() !== nearestCity.toLowerCase()) {
        setLocationFeedback({
          type: 'success',
          message: `Detected ${location.city}. Showing the nearest Cinephilic city: ${nearestCity}.`,
        });
      } else {
        setLocationFeedback({
          type: 'success',
          message: `Location detected: ${nearestCity}.`,
        });
      }
    } catch (error) {
      setLocationFeedback({
        type: 'error',
        message:
          error.message || 'Could not detect your location. Please select a city manually.',
      });
    } finally {
      setDetectingLocation(false);
    }
  };

  const bannerPath = activeBannerMovie ? getMovieBannerPath(activeBannerMovie) : '';
  const bannerImageUrl = bannerPath
    ? normalizeAssetPath(bannerPath, '')
    : '';

  return (
    <main className="container movies-page bms-movies-page">
      {catalogError && (
        <p className="empty-state" role="alert">
          Movie catalogue could not be loaded: {catalogError}
        </p>
      )}
      {loading && <p className="bms-count-subtitle" role="status">Loading movie catalogue...</p>}
      {/* Top Spotlight Banner Carousel (BookMyShow Style) */}
      {activeBannerMovie && (
        <section className="bms-promo-carousel" aria-label="Spotlight Movies">
          <div className="bms-promo-slide">
            {bannerImageUrl && !bannerBackdropFailed && (
              <img
                key={activeBannerMovie.id}
                src={bannerImageUrl}
                alt={activeBannerMovie.title}
                className="bms-promo-bg"
                onError={() => setBannerBackdropFailed(true)}
              />
            )}
            <div className="bms-promo-overlay" />

            <div className="bms-promo-content">
              <div className="bms-promo-badges">
                <span className="bms-promo-kicker">TRENDING IN {cityName.toUpperCase()}</span>
                <span className="bms-promo-rating">
                  ★ {formatMovieRating(activeBannerMovie)}
                </span>
                {activeBannerMovie.certificate && (
                  <span className="bms-promo-cert">{activeBannerMovie.certificate}</span>
                )}
              </div>
              <h2>{activeBannerMovie.title}</h2>
              {activeBannerMovie.tagline && <p>{activeBannerMovie.tagline}</p>}
              <div className="bms-promo-actions">
                <button
                  type="button"
                  className="btn btn-primary bms-promo-cta"
                  onClick={() => navigate(`/movie-details?id=${activeBannerMovie.id}`)}
                >
                  View Details &amp; Trailer
                </button>
                {activeBannerMovie.status === 'now_showing' &&
                  !activeBannerMovie.bookingUnavailable && (
                  <button
                    type="button"
                    className="btn btn-secondary bms-promo-book"
                    onClick={() => navigate(`/theatres?movieId=${activeBannerMovie.id}`)}
                  >
                    Book tickets
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              className="bms-promo-arrow is-prev"
              aria-label="Previous spotlight"
              onClick={() =>
                setBannerIdx(
                  (prev) => (prev - 1 + spotlightMovies.length) % spotlightMovies.length
                )
              }
            >
              ‹
            </button>
            <button
              type="button"
              className="bms-promo-arrow is-next"
              aria-label="Next spotlight"
              onClick={() =>
                setBannerIdx((prev) => (prev + 1) % spotlightMovies.length)
              }
            >
              ›
            </button>

            <div className="bms-promo-dots">
              {spotlightMovies.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Spotlight ${idx + 1}`}
                  className={`bms-promo-dot${idx === bannerIdx ? ' active' : ''}`}
                  onClick={() => setBannerIdx(idx)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="bms-layout">
        {/* Left Filters Sidebar */}
        <aside className="bms-sidebar" aria-label="Movie Filters">
          <div className="bms-sidebar-head">
            <h2>Filters</h2>
            {hasActiveFilters && (
              <button type="button" className="bms-clear-all" onClick={resetFilters}>
                Clear All
              </button>
            )}
          </div>

          <div className="bms-filter-card">
            <div className="bms-filter-card-head">
              <button
                type="button"
                className="bms-accordion-toggle"
                onClick={() => toggleGroup('languages')}
              >
                <span className={`bms-chevron${openGroups.languages ? ' open' : ''}`}>⌄</span>
                <span className={openGroups.languages ? 'is-open-label' : ''}>Languages</span>
              </button>
              <button
                type="button"
                className="bms-clear-link"
                onClick={() => setSelectedLanguages([])}
              >
                Clear
              </button>
            </div>
            {openGroups.languages && (
              <div className="bms-chip-list">
                {LANGUAGE_OPTIONS.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={`bms-filter-chip${selectedLanguages.includes(lang) ? ' active' : ''}`}
                    onClick={() =>
                      setSelectedLanguages((prev) => toggleListValue(prev, lang))
                    }
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bms-filter-card">
            <div className="bms-filter-card-head">
              <button
                type="button"
                className="bms-accordion-toggle"
                onClick={() => toggleGroup('genres')}
              >
                <span className={`bms-chevron${openGroups.genres ? ' open' : ''}`}>⌄</span>
                <span className={openGroups.genres ? 'is-open-label' : ''}>Genres</span>
              </button>
              <button
                type="button"
                className="bms-clear-link"
                onClick={() => setSelectedGenres([])}
              >
                Clear
              </button>
            </div>
            {openGroups.genres && (
              <div className="bms-chip-list">
                {GENRE_OPTIONS.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    className={`bms-filter-chip${selectedGenres.includes(genre) ? ' active' : ''}`}
                    onClick={() => setSelectedGenres((prev) => toggleListValue(prev, genre))}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bms-filter-card">
            <div className="bms-filter-card-head">
              <button
                type="button"
                className="bms-accordion-toggle"
                onClick={() => toggleGroup('formats')}
              >
                <span className={`bms-chevron${openGroups.formats ? ' open' : ''}`}>⌄</span>
                <span className={openGroups.formats ? 'is-open-label' : ''}>Format</span>
              </button>
              <button
                type="button"
                className="bms-clear-link"
                onClick={() => setSelectedFormats([])}
              >
                Clear
              </button>
            </div>
            {openGroups.formats && (
              <div className="bms-chip-list">
                {FORMAT_OPTIONS.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className={`bms-filter-chip${selectedFormats.includes(fmt) ? ' active' : ''}`}
                    onClick={() => setSelectedFormats((prev) => toggleListValue(prev, fmt))}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bms-location-card">
            <p className="bms-location-current">
              Current city: <strong>{cityName}</strong>
            </p>
            <button
              type="button"
              className="bms-detect-location-btn"
              disabled={detectingLocation}
              onClick={handleDetectLocation}
            >
              {detectingLocation ? 'Detecting Location...' : 'Detect My Location'}
            </button>
            <label htmlFor="movie-city-select" className="bms-city-select-label">
              Or select a city
            </label>
            <select
              id="movie-city-select"
              className="bms-city-select"
              value={cityName}
              onChange={(event) => handleCityChange(event.target.value)}
            >
              {CITY_OPTIONS.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            {locationFeedback && (
              <p
                className={`bms-location-feedback bms-location-feedback-${locationFeedback.type}`}
                role={locationFeedback.type === 'error' ? 'alert' : 'status'}
                aria-live="polite"
              >
                {locationFeedback.message}
              </p>
            )}
          </div>
        </aside>

        {/* Right Catalog Content */}
        <section className="bms-main">
          <div className="bms-top-header">
            <div>
              <h1>Movies In {cityName}</h1>
              <p className="bms-count-subtitle">
                {filteredMovies.length}{' '}
                {statusFilter === 'coming_soon' ? 'upcoming releases' : 'movies in cinemas'}
              </p>
            </div>

            <div className="bms-tools-row">
              <div className="search-box-wrap bms-search-wrap">
                <span className="search-icon">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </span>
                <input
                  type="text"
                  id="search-input"
                  className="search-input"
                  placeholder="Search movies, cast, characters..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <select
                id="sort-filter"
                className="filter-select bms-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="votes-desc">Popularity</option>
                <option value="rating-desc">Top Rated</option>
                <option value="title-asc">Title (A-Z)</option>
                <option value="price-asc">Price (Low to High)</option>
              </select>
            </div>
          </div>

          {/* Quick Language Chips Strip */}
          <div className="bms-quick-langs" role="group" aria-label="Quick language filter">
            {LANGUAGE_OPTIONS.map((lang) => (
              <button
                key={lang}
                type="button"
                className={`bms-lang-pill${selectedLanguages.includes(lang) ? ' active' : ''}`}
                onClick={() => setSelectedLanguages((prev) => toggleListValue(prev, lang))}
              >
                {lang}
              </button>
            ))}
          </div>

          {/* Coming Soon Banner Strip */}
          <button
            type="button"
            className="bms-coming-soon-banner"
            onClick={() =>
              setStatusFilter((prev) =>
                prev === 'coming_soon' ? 'now_showing' : 'coming_soon'
              )
            }
          >
            <div className="bms-cs-left">
              <strong>{statusFilter === 'coming_soon' ? 'Now Showing' : 'Coming Soon'}</strong>
              <span className="bms-cs-count">
                {statusFilter === 'coming_soon'
                  ? 'Return to movies in cinemas'
                  : `${comingSoonCount} Upcoming Titles`}
              </span>
            </div>
            <span className="bms-cs-action">
              {statusFilter === 'coming_soon'
                ? 'Explore Now Showing ›'
                : 'Explore Upcoming Movies ›'}
            </span>
          </button>

          {loading ? (
            <p className="bms-count-subtitle" role="status">Loading movies...</p>
          ) : filteredMovies.length > 0 ? (
            <div className="bms-movie-grid" id="movies-catalog-grid">
              {filteredMovies.map((m, idx) => {
                const isUpcoming = m.status === 'coming_soon';
                const languagesFormatted = (m.language || '').replace(/\s*•\s*/g, ', ');

                return (
                  <a
                    key={m.id}
                    href={`/movie-details?id=${m.id}`}
                    className="bms-movie-card"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/movie-details?id=${m.id}`);
                    }}
                  >
                    <div className="bms-poster-frame">
                      {idx === 0 && !isUpcoming && (
                        <span className="bms-promoted-pill">PROMOTED</span>
                      )}
                      {m.poster_path && (
                        <img
                          src={normalizeAssetPath(m.poster_path, '')}
                          alt={m.title}
                          className="bms-poster-img"
                          onError={(event) => {
                            event.currentTarget.hidden = true;
                          }}
                        />
                      )}

                      <div className="bms-poster-stats-bar">
                        {!isUpcoming ? (
                          <>
                            {m.rating != null && (
                              <span className="bms-stat-rating">
                                <span className="bms-star">★</span>{' '}
                                {formatMovieRating(m)}
                              </span>
                            )}
                            {m.votesLabel && (
                              <span className="bms-stat-votes">{m.votesLabel}</span>
                            )}
                          </>
                        ) : catalogError ? null : (
                          <span className="bms-stat-votes">
                            {formatMovieReleaseDate(m.releaseDate) || 'Release date unavailable'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bms-card-body">
                      <h3 className="bms-card-title">{m.title}</h3>
                      {m.certificate && <div className="bms-card-cert">{m.certificate}</div>}
                      <div className="bms-card-langs">{languagesFormatted}</div>
                    </div>
                  </a>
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
                </svg>
              </div>
              <h3>No movies match your filters</h3>
              <p>Try clearing one of your selected languages, genres, or formats.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="btn btn-secondary movies-reset-btn"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
