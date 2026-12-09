import { useEffect, useMemo, useRef, useState } from 'react';
import { MOVIES_DATA, MovieService } from '../data/moviesData';
import { CITY_THEATRES } from '../data/theatresData';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../routes/RouterContext';
import { FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
import { detectGpsLocation, matchNearestTheatreCity } from '../utils/geolocation';
import './Booking.css';

const CITY_KEYS = Object.keys(CITY_THEATRES);

const PRICE_RANGES = [
  { id: '0-100', label: '₹0 - ₹100', min: 0, max: 100 },
  { id: '101-200', label: '₹101 - ₹200', min: 101, max: 200 },
  { id: '201-300', label: '₹201 - ₹300', min: 201, max: 300 },
  { id: '301-400', label: '₹301 - ₹400', min: 301, max: 400 },
  { id: '401-500', label: '₹401 - ₹500', min: 401, max: 500 },
  { id: '501-700', label: '₹501 - ₹700', min: 501, max: 700 },
  { id: '701-900', label: '₹701 - ₹900', min: 701, max: 900 },
];

const SPECIAL_FORMATS = ['Luxe', 'IMAX', '4DX', 'Dolby Atmos', '2D'];

const TIME_SLOTS = [
  { id: 'morning', icon: '⛅', label: 'Morning', sub: '12:00 AM - 11:59 AM', min: 0, max: 719 },
  { id: 'afternoon', icon: '☀', label: 'Afternoon', sub: '12:00 PM - 3:59 PM', min: 720, max: 959 },
  { id: 'evening', icon: '🌤', label: 'Evening', sub: '4:00 PM - 6:59 PM', min: 960, max: 1139 },
  { id: 'night', icon: '☾', label: 'Night', sub: '7:00 PM - 11:59 PM', min: 1140, max: 1439 },
];

const SORT_OPTIONS = [
  { id: 'relevance', label: 'Relevance', sub: 'Best options for you first' },
  { id: 'popularity', label: 'Popularity', sub: 'Show most popular first' },
  { id: 'distance', label: 'Distance', sub: 'Show nearest first' },
];

function buildUpcomingDates() {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const base = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    return {
      iso: d.toISOString().slice(0, 10),
      dayName: days[d.getDay()],
      dateNum: String(d.getDate()).padStart(2, '0'),
      monthName: months[d.getMonth()],
      label:
        i === 0
          ? 'Today'
          : i === 1
            ? 'Tomorrow'
            : `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`,
    };
  });
}

function parseMinutesFromTime(timeStr) {
  const m = String(timeStr || '').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return 720;
  let hh = parseInt(m[1], 10);
  const mm = parseInt(m[2], 10);
  const mer = m[3].toUpperCase();
  if (mer === 'PM' && hh !== 12) hh += 12;
  if (mer === 'AM' && hh === 12) hh = 0;
  return hh * 60 + mm;
}

function parseDistanceKm(distStr) {
  const n = parseFloat(String(distStr || '99').replace(/[^0-9.]/g, ''));
  return Number.isNaN(n) ? 99 : n;
}

function toggleItem(list, value) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

export default function Theatres() {
  const { searchParams, navigate } = useRouter();
  const auth = useAuth();
  const toolbarRef = useRef(null);

  const dateOptions = useMemo(() => buildUpcomingDates(), []);

  const [currentCity, setCurrentCity] = useState(() => {
    const savedLocation = localStorage.getItem('cinephilic_location');
    if (savedLocation && CITY_THEATRES[savedLocation]) return savedLocation;
    if (auth?.user?.city && CITY_THEATRES[auth.user.city]) return auth.user.city;
    return 'Chandigarh';
  });

  const [selectedDateIso, setSelectedDateIso] = useState(() => dateOptions[0].iso);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedPriceRanges, setSelectedPriceRanges] = useState([]);
  const [selectedFormats, setSelectedFormats] = useState([]);
  const [cancellableOnly, setCancellableOnly] = useState(false);
  const [selectedTimeSlots, setSelectedTimeSlots] = useState([]);
  const [sortBy, setSortBy] = useState('relevance');
  const [quickFilter, setQuickFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [favorites, setFavorites] = useState({});

  const [detectingLocation, setDetectingLocation] = useState(false);
  const [catalogMovies, setCatalogMovies] = useState(MOVIES_DATA);

  useEffect(() => {
    let cancelled = false;
    MovieService.getAllMovies()
      .then((catalog) => {
        if (!cancelled) setCatalogMovies(catalog);
      })
      .catch(() => {
        if (!cancelled) setCatalogMovies(MOVIES_DATA);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const movieIdParam = searchParams.get('movieId') || searchParams.get('id') || '101';
  const selectedMovie = useMemo(() => {
    const numId = parseInt(movieIdParam, 10);
    return catalogMovies.find((m) => m.id === numId) || catalogMovies[0] || MOVIES_DATA[0];
  }, [catalogMovies, movieIdParam]);

  const movieLanguages = useMemo(
    () =>
      (selectedMovie?.language || 'Hindi')
        .split('•')
        .map((l) => l.trim())
        .filter(Boolean),
    [selectedMovie]
  );

  const activeLanguage = selectedLanguage && movieLanguages.includes(selectedLanguage)
    ? selectedLanguage
    : movieLanguages[0] || 'Hindi';

  const primaryFormat = useMemo(
    () => (selectedMovie?.format || '2D').split('•')[0].trim(),
    [selectedMovie]
  );

  const activeDateObj = useMemo(
    () => dateOptions.find((d) => d.iso === selectedDateIso) || dateOptions[0],
    [dateOptions, selectedDateIso]
  );

  useEffect(() => {
    const onDocClick = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const filteredTheatres = useMemo(() => {
    if (selectedMovie?.bookingUnavailable) return [];
    const cityList = CITY_THEATRES[currentCity] || CITY_THEATRES.Chandigarh;
    const q = searchText.trim().toLowerCase();

    const mapped = cityList
      .map((theatre) => {
        const baseShows =
          Array.isArray(theatre.shows) && theatre.shows.length > 0
            ? theatre.shows
            : (theatre.times || []).map((t) => ({
                time: t,
                format: (theatre.format || '2D').split('•')[0].trim(),
                price: theatre.execPrice || 240,
                vipPrice: theatre.vipPrice || 420,
                fastFilling: false,
              }));

        const visibleShows = baseShows.filter((slot) => {
          const mins = parseMinutesFromTime(slot.time);

          if (selectedTimeSlots.length > 0) {
            const matchesTime = selectedTimeSlots.some((slotId) => {
              const def = TIME_SLOTS.find((s) => s.id === slotId);
              return def ? mins >= def.min && mins <= def.max : true;
            });
            if (!matchesTime) return false;
          }

          if (quickFilter === 'early' && mins >= 690) return false;
          if (quickFilter === 'late' && mins < 1260) return false;

          if (selectedFormats.length > 0) {
            const fmtLower = (slot.format || '').toLowerCase();
            const matchesFormat = selectedFormats.some((fmt) =>
              fmtLower.includes(fmt.toLowerCase())
            );
            if (!matchesFormat) return false;
          }

          if (selectedPriceRanges.length > 0) {
            const slotExec = slot.price;
            const slotVip = slot.vipPrice;
            const matchesPrice = selectedPriceRanges.some((rangeId) => {
              const r = PRICE_RANGES.find((p) => p.id === rangeId);
              if (!r) return true;
              return (
                (slotExec >= r.min && slotExec <= r.max) ||
                (slotVip >= r.min && slotVip <= r.max)
              );
            });
            if (!matchesPrice) return false;
          }

          return true;
        });

        return { ...theatre, baseShows, visibleShows };
      })
      .filter((theatre) => {
        if (theatre.visibleShows.length === 0) return false;
        if ((cancellableOnly || quickFilter === 'cancellable') && !theatre.cancellable) {
          return false;
        }
        if (
          q &&
          !theatre.name.toLowerCase().includes(q) &&
          !theatre.location.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });

    if (sortBy === 'distance') {
      return [...mapped].sort((a, b) => parseDistanceKm(a.distance) - parseDistanceKm(b.distance));
    }
    if (sortBy === 'popularity') {
      return [...mapped].sort((a, b) => (b.popularity || 80) - (a.popularity || 80));
    }
    // Relevance: balanced score of popularity + showtime richness + proximity
    return [...mapped].sort((a, b) => {
      const scoreA = (a.popularity || 80) + a.visibleShows.length * 4 - parseDistanceKm(a.distance);
      const scoreB = (b.popularity || 80) + b.visibleShows.length * 4 - parseDistanceKm(b.distance);
      return scoreB - scoreA;
    });
  }, [
    selectedMovie?.bookingUnavailable,
    currentCity,
    searchText,
    selectedPriceRanges,
    selectedFormats,
    cancellableOnly,
    selectedTimeSlots,
    quickFilter,
    sortBy,
  ]);

  const activeFilterChips = useMemo(() => {
    const chips = [];
    selectedPriceRanges.forEach((id) => {
      const found = PRICE_RANGES.find((p) => p.id === id);
      if (found) chips.push({ type: 'price', id, label: found.label });
    });
    selectedFormats.forEach((fmt) => {
      chips.push({ type: 'format', id: fmt, label: fmt });
    });
    if (cancellableOnly) {
      chips.push({ type: 'cancel', id: 'cancel', label: 'Cancellable' });
    }
    selectedTimeSlots.forEach((id) => {
      const found = TIME_SLOTS.find((s) => s.id === id);
      if (found) chips.push({ type: 'time', id, label: `${found.label} (${found.sub})` });
    });
    if (quickFilter !== 'all') {
      chips.push({
        type: 'quick',
        id: quickFilter,
        label:
          quickFilter === 'late'
            ? 'Late night shows'
            : quickFilter === 'early'
              ? 'Early morning shows'
              : 'Cancellation available',
      });
    }
    if (searchText.trim()) {
      chips.push({ type: 'search', id: 'search', label: `"${searchText.trim()}"` });
    }
    return chips;
  }, [
    selectedPriceRanges,
    selectedFormats,
    cancellableOnly,
    selectedTimeSlots,
    quickFilter,
    searchText,
  ]);

  const removeActiveChip = (chip) => {
    if (chip.type === 'price') setSelectedPriceRanges((prev) => prev.filter((x) => x !== chip.id));
    if (chip.type === 'format') setSelectedFormats((prev) => prev.filter((x) => x !== chip.id));
    if (chip.type === 'cancel') setCancellableOnly(false);
    if (chip.type === 'time') setSelectedTimeSlots((prev) => prev.filter((x) => x !== chip.id));
    if (chip.type === 'quick') setQuickFilter('all');
    if (chip.type === 'search') setSearchText('');
  };

  const resetAllFilters = () => {
    setSelectedPriceRanges([]);
    setSelectedFormats([]);
    setCancellableOnly(false);
    setSelectedTimeSlots([]);
    setQuickFilter('all');
    setSearchText('');
    setSortBy('relevance');
  };

  const handleCityChange = (city) => {
    if (!CITY_THEATRES[city]) return;
    setCurrentCity(city);
    localStorage.setItem('cinephilic_location', city);
    if (auth?.user) {
      auth.updateUser({ city });
    }
  };

  const handleDetectLocation = async () => {
    setDetectingLocation(true);
    try {
      const loc = await detectGpsLocation();
      const nearestHub = matchNearestTheatreCity(loc.city, loc.latitude, loc.longitude, CITY_KEYS);
      handleCityChange(nearestHub);
      const label =
        loc.city && loc.city.toLowerCase() !== nearestHub.toLowerCase()
          ? `${loc.city} (nearest Cinephilic hub: ${nearestHub})`
          : nearestHub;
      alert(`Detected GPS Location: ${label}`);
    } catch (err) {
      alert(err.message || 'Could not detect GPS location.');
    } finally {
      setDetectingLocation(false);
    }
  };

  const goToSeatsForShow = (theatre, preferredShow = null) => {
    if (!theatre || !selectedMovie || selectedMovie.bookingUnavailable) return;
    const picked = preferredShow || theatre.visibleShows?.[0] || theatre.baseShows?.[0];
    const timeVal = picked?.time || theatre.times?.[0] || '06:45 PM';
    const url = `/seats?movieId=${selectedMovie.id}&theatreId=${
      theatre.id
    }&time=${encodeURIComponent(timeVal)}&date=${encodeURIComponent(activeDateObj.iso)}`;
    navigate(url);
  };

  const toggleQuickFilter = (key) =>
    setQuickFilter((prev) => (prev === key ? 'all' : key));

  const toggleDropdown = (name) =>
    setOpenDropdown((prev) => (prev === name ? null : name));

  return (
    <main className="container bms-showtimes-page">
      {/* Top Movie Title & Metadata Pills */}
      {selectedMovie && (
        <header id="selected-movie-banner" className="bms-st-header">
          <div className="bms-st-movie-left">
            <img
              src={normalizeAssetPath(selectedMovie.poster_path)}
              alt={selectedMovie.title}
              className="bms-st-poster-thumb"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_POSTER;
              }}
            />
            <div>
              <h1 className="bms-st-title">
                {selectedMovie.title} - ({activeLanguage})
              </h1>
              <div className="bms-st-pills-row">
                <span className="bms-st-meta-pill">
                  Movie runtime: {selectedMovie.runtime || '2h 30m'}
                </span>
                <span className="bms-st-meta-pill">
                  {selectedMovie.certificate || 'UA13+'}
                </span>
                {(selectedMovie.genre || ['Drama']).map((g) => (
                  <span key={g} className="bms-st-meta-pill">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bms-st-header-actions">
            <select
              id="theatre-city-select"
              className="theatres-city-select"
              value={currentCity}
              onChange={(e) => handleCityChange(e.target.value)}
            >
              {CITY_KEYS.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-outline theatres-detect-btn"
              disabled={detectingLocation}
              onClick={handleDetectLocation}
            >
              {detectingLocation ? 'Detecting...' : 'Detect GPS'}
            </button>
            <a
              href={`/movie-details?id=${selectedMovie.id}`}
              className="btn btn-secondary booking-change-movie-btn"
              onClick={(e) => {
                e.preventDefault();
                navigate(`/movie-details?id=${selectedMovie.id}`);
              }}
            >
              ← Movie Details
            </a>
          </div>
        </header>
      )}

      {selectedMovie?.bookingUnavailable && (
        <section className="empty-state" role="status" aria-live="polite">
          <h2>Tickets are not available to book in Cinephilic yet.</h2>
          <p>No cinema or showtime availability was returned for this movie.</p>
        </section>
      )}

      {/* 7-Day Date Strip + BookMyShow Segmented Dropdown Filters */}
      <section className="bms-st-toolbar" ref={toolbarRef}>
        <div className="bms-date-strip" role="tablist" aria-label="Show dates">
          {dateOptions.map((d) => {
            const isActive = d.iso === selectedDateIso;
            return (
              <button
                key={d.iso}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`bms-date-tile${isActive ? ' active' : ''}`}
                onClick={() => setSelectedDateIso(d.iso)}
              >
                <span className="bms-date-day">{d.dayName}</span>
                <strong className="bms-date-num">{d.dateNum}</strong>
                <span className="bms-date-mon">{d.monthName}</span>
              </button>
            );
          })}
        </div>

        <div className="bms-seg-bar">
          {/* Interactive Language-Format Cell */}
          <div className="bms-seg-dropdown-wrap">
            <button
              type="button"
              className={`bms-seg-btn is-lang-tab${openDropdown === 'lang' ? ' is-open' : ''}`}
              onClick={() => toggleDropdown('lang')}
            >
              <span>
                {activeLanguage} - {primaryFormat}
              </span>
              {movieLanguages.length > 1 && (
                <span className="bms-seg-caret">{openDropdown === 'lang' ? '⌃' : '⌄'}</span>
              )}
            </button>

            {openDropdown === 'lang' && movieLanguages.length > 1 && (
              <div className="bms-popover-menu" role="menu">
                {movieLanguages.map((lang) => (
                  <label key={lang} className="bms-popover-radio-row">
                    <span>
                      {lang} - {primaryFormat}
                    </span>
                    <input
                      type="radio"
                      name="show-lang"
                      checked={activeLanguage === lang}
                      onChange={() => {
                        setSelectedLanguage(lang);
                        setOpenDropdown(null);
                      }}
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Price Range Popover */}
          <div className="bms-seg-dropdown-wrap">
            <button
              type="button"
              className={`bms-seg-btn${openDropdown === 'price' ? ' is-open' : ''}${
                selectedPriceRanges.length > 0 ? ' has-selection' : ''
              }`}
              onClick={() => toggleDropdown('price')}
            >
              <span>
                Price Range{selectedPriceRanges.length > 0 ? ` (${selectedPriceRanges.length})` : ''}
              </span>
              <span className="bms-seg-caret">{openDropdown === 'price' ? '⌃' : '⌄'}</span>
            </button>

            {openDropdown === 'price' && (
              <div className="bms-popover-menu" role="menu">
                {PRICE_RANGES.map((range) => (
                  <label key={range.id} className="bms-popover-check-row">
                    <span>{range.label}</span>
                    <input
                      type="checkbox"
                      checked={selectedPriceRanges.includes(range.id)}
                      onChange={() =>
                        setSelectedPriceRanges((prev) => toggleItem(prev, range.id))
                      }
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Special Formats Popover */}
          <div className="bms-seg-dropdown-wrap">
            <button
              type="button"
              className={`bms-seg-btn${openDropdown === 'formats' ? ' is-open' : ''}${
                selectedFormats.length > 0 ? ' has-selection' : ''
              }`}
              onClick={() => toggleDropdown('formats')}
            >
              <span>
                Special Formats{selectedFormats.length > 0 ? ` (${selectedFormats.length})` : ''}
              </span>
              <span className="bms-seg-caret">{openDropdown === 'formats' ? '⌃' : '⌄'}</span>
            </button>

            {openDropdown === 'formats' && (
              <div className="bms-popover-menu" role="menu">
                {SPECIAL_FORMATS.map((fmt) => (
                  <label key={fmt} className="bms-popover-check-row">
                    <span>{fmt}</span>
                    <input
                      type="checkbox"
                      checked={selectedFormats.includes(fmt)}
                      onChange={() => setSelectedFormats((prev) => toggleItem(prev, fmt))}
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Other Filters Popover */}
          <div className="bms-seg-dropdown-wrap">
            <button
              type="button"
              className={`bms-seg-btn${openDropdown === 'other' ? ' is-open' : ''}${
                cancellableOnly ? ' has-selection' : ''
              }`}
              onClick={() => toggleDropdown('other')}
            >
              <span>Other Filters{cancellableOnly ? ' (1)' : ''}</span>
              <span className="bms-seg-caret">{openDropdown === 'other' ? '⌃' : '⌄'}</span>
            </button>

            {openDropdown === 'other' && (
              <div className="bms-popover-menu" role="menu">
                <label className="bms-popover-check-row">
                  <span>Cancellable</span>
                  <input
                    type="checkbox"
                    checked={cancellableOnly}
                    onChange={(e) => setCancellableOnly(e.target.checked)}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Preferred Time Popover */}
          <div className="bms-seg-dropdown-wrap">
            <button
              type="button"
              className={`bms-seg-btn${openDropdown === 'time' ? ' is-open' : ''}${
                selectedTimeSlots.length > 0 ? ' has-selection' : ''
              }`}
              onClick={() => toggleDropdown('time')}
            >
              <span>
                Preferred Time{selectedTimeSlots.length > 0 ? ` (${selectedTimeSlots.length})` : ''}
              </span>
              <span className="bms-seg-caret">{openDropdown === 'time' ? '⌃' : '⌄'}</span>
            </button>

            {openDropdown === 'time' && (
              <div className="bms-popover-menu is-wide" role="menu">
                {TIME_SLOTS.map((slot) => (
                  <label key={slot.id} className="bms-popover-time-row">
                    <span className="bms-time-icon" aria-hidden="true">
                      {slot.icon}
                    </span>
                    <div className="bms-time-copy">
                      <strong>{slot.label}</strong>
                      <span>{slot.sub}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedTimeSlots.includes(slot.id)}
                      onChange={() =>
                        setSelectedTimeSlots((prev) => toggleItem(prev, slot.id))
                      }
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Sort By Popover */}
          <div className="bms-seg-dropdown-wrap">
            <button
              type="button"
              className={`bms-seg-btn is-sort-active${openDropdown === 'sort' ? ' is-open' : ''}`}
              onClick={() => toggleDropdown('sort')}
            >
              <span>
                Sort By
                {sortBy !== 'relevance'
                  ? `: ${SORT_OPTIONS.find((s) => s.id === sortBy)?.label}`
                  : ''}
              </span>
              <span className="bms-seg-caret">{openDropdown === 'sort' ? '⌃' : '⌄'}</span>
            </button>

            {openDropdown === 'sort' && (
              <div className="bms-popover-menu is-right is-wide" role="menu">
                {SORT_OPTIONS.map((opt) => (
                  <label key={opt.id} className="bms-popover-radio-row">
                    <div className="bms-time-copy">
                      <strong>{opt.label}</strong>
                      <span>{opt.sub}</span>
                    </div>
                    <input
                      type="radio"
                      name="theatre-sort"
                      checked={sortBy === opt.id}
                      onChange={() => {
                        setSortBy(opt.id);
                        setOpenDropdown(null);
                      }}
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Search Icon Toggle */}
          <button
            type="button"
            className="bms-seg-search-btn"
            aria-label="Search theatres"
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </div>
      </section>

      {searchOpen && (
        <div className="bms-inline-search-row">
          <input
            type="text"
            autoFocus
            className="bms-st-search-input is-expanded"
            placeholder="Search cinema name or mall in city..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          {searchText && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSearchText('')}
            >
              Clear
            </button>
          )}
        </div>
      )}

      {/* Active Filter Chips Strip */}
      {activeFilterChips.length > 0 && (
        <div className="bms-active-filters-bar">
          {activeFilterChips.map((chip) => (
            <button
              key={`${chip.type}-${chip.id}`}
              type="button"
              className="bms-active-chip"
              onClick={() => removeActiveChip(chip)}
            >
              <span>{chip.label}</span>
              <span aria-hidden="true">×</span>
            </button>
          ))}
          <button type="button" className="bms-clear-filters-btn" onClick={resetAllFilters}>
            Clear All
          </button>
        </div>
      )}

      {/* Quick Time Toggles + Availability Legend */}
      <div className="bms-st-subbar">
        <div className="bms-quick-toggles">
          <button
            type="button"
            className={`bms-quick-chip${quickFilter === 'late' ? ' active' : ''}`}
            onClick={() => toggleQuickFilter('late')}
          >
            🌙 Late night shows
          </button>
          <button
            type="button"
            className={`bms-quick-chip${quickFilter === 'early' ? ' active' : ''}`}
            onClick={() => toggleQuickFilter('early')}
          >
            ☀ Early morning shows
          </button>
          <button
            type="button"
            className={`bms-quick-chip${quickFilter === 'cancellable' ? ' active' : ''}`}
            onClick={() => toggleQuickFilter('cancellable')}
          >
            ✓ Cancellation available
          </button>
        </div>

        <div className="bms-legend-group">
          <span className="bms-legend-item">
            <span className="bms-dot is-available" /> AVAILABLE
          </span>
          <span className="bms-legend-item">
            <span className="bms-dot is-fast" /> FAST FILLING
          </span>
        </div>
      </div>

      {/* BookMyShow Theatre Showtime Rows */}
      <div id="theatres-list" className="bms-theatres-list">
        {filteredTheatres.length > 0 ? (
          filteredTheatres.map((t) => {
            const isFav = Boolean(favorites[t.id]);

            return (
              <article key={t.id} className="bms-theatre-card">
                <div className="bms-theatre-top">
                  <div className="bms-theatre-identity">
                    <span className="bms-theatre-brand">{t.brand || 'CIN'}</span>
                    <div>
                      <div className="bms-theatre-title-row">
                        <h3>{t.name}</h3>
                        <span className="bms-theatre-dist">{t.distance}</span>
                      </div>
                      <p className="bms-theatre-loc">{t.location}</p>
                      <div className="bms-theatre-perks">
                        <span className={t.cancellable ? 'is-cancel-ok' : 'is-cancel-no'}>
                          {t.cancellable ? 'Cancellation available' : 'Non-cancellable'}
                        </span>
                        <span className="bms-amenity-dot">&bull;</span>
                        <span className="bms-amenity-txt">
                          {(t.amenities || ['M-Ticket']).join(' • ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={isFav ? 'Remove favourite theatre' : 'Favourite theatre'}
                    className={`bms-fav-btn${isFav ? ' active' : ''}`}
                    onClick={() =>
                      setFavorites((prev) => ({ ...prev, [t.id]: !prev[t.id] }))
                    }
                  >
                    {isFav ? '♥' : '♡'}
                  </button>
                </div>

                <div className="bms-showtimes-grid">
                  {t.visibleShows.map((slot) => {
                    const isLate = parseMinutesFromTime(slot.time) >= 1320;

                    return (
                      <button
                        key={slot.time}
                        type="button"
                        className={`bms-showtime-pill ${
                          slot.fastFilling ? 'is-fast' : 'is-available'
                        }`}
                        title={`From ₹${slot.price} • VIP ₹${slot.vipPrice}`}
                        onClick={() => goToSeatsForShow(t, slot)}
                      >
                        <span className="bms-showtime-clock">
                          {slot.time}
                          {isLate && <span className="bms-late-moon"> 🌙</span>}
                        </span>
                        <span className="bms-showtime-fmt">
                          {slot.format} &bull; ₹{slot.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })
        ) : (
          <div className="bms-theatres-empty">
            <h3>No matching showtimes in {currentCity}</h3>
            <p>No cinemas match all selected filters. Try removing a price or format filter.</p>
            <button type="button" className="btn btn-secondary" onClick={resetAllFilters}>
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
