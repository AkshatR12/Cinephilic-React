import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  formatMovieRating,
  formatMovieReleaseDate,
  getMovieBannerPath,
  MovieService,
} from '../data/moviesData';
import { useRouter } from '../routes/RouterContext';
import { normalizeAssetPath } from '../utils/assetPath';
import './MovieDetails.css';

function PersonAvatar({ name, photo }) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = (name || 'C')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  if (!photo || imgFailed) {
    return (
      <div className="bms-person-avatar is-initials" aria-hidden="true">
        {initials}
      </div>
    );
  }

  return (
    <img
      src={photo}
      alt={name}
      className="bms-person-avatar"
      onError={() => setImgFailed(true)}
    />
  );
}

function deduplicateCastMembers(cast) {
  const uniqueMembers = new Map();

  (Array.isArray(cast) ? cast : []).forEach((member) => {
    const name = member?.name?.trim();
    if (!name) return;

    const personId =
      member.personId ?? member.person_id ?? member.tmdbPersonId ?? member.tmdb_person_id;
    const key =
      personId !== undefined && personId !== null
        ? `person:${personId}`
        : `name:${name.toLocaleLowerCase()}`;
    const existing = uniqueMembers.get(key);

    if (!existing) {
      uniqueMembers.set(key, { ...member, name });
      return;
    }

    const characters = [existing.character, member.character]
      .filter(Boolean)
      .map((character) => character.trim());
    const uniqueCharacters = characters.filter(
      (character, index) =>
        characters.findIndex(
          (other) => other.toLocaleLowerCase() === character.toLocaleLowerCase()
        ) === index
    );

    uniqueMembers.set(key, {
      ...existing,
      photo:
        existing.photo ||
        member.photo ||
        existing.profile_path ||
        member.profile_path ||
        '',
      character: uniqueCharacters.join(' / '),
    });
  });

  return [...uniqueMembers.values()];
}

const REVIEWS_STORAGE_KEY = 'cinephilic_user_reviews_v1';

function readStoredReviews(movieId) {
  try {
    const map = JSON.parse(localStorage.getItem(REVIEWS_STORAGE_KEY) || '{}');
    return Array.isArray(map[String(movieId)]) ? map[String(movieId)] : [];
  } catch {
    return [];
  }
}

export default function MovieDetails() {
  const { searchParams, navigate } = useRouter();
  const auth = useAuth();
  const [movie, setMovie] = useState(null);
  const [relatedMovies, setRelatedMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState('9/10');
  const [reviewTag, setReviewTag] = useState('#GreatActing');
  const [reviewComment, setReviewComment] = useState('');
  const [likedReviews, setLikedReviews] = useState({});

  const castTrackRef = useRef(null);
  const reviewsTrackRef = useRef(null);

  const movieIdParam = searchParams.get('id') || searchParams.get('movieId');

  useEffect(() => {
    let cancelled = false;
    setMovie(null);
    setRelatedMovies([]);
    setLoadError('');
    setLoading(true);

    if (!movieIdParam || !/^\d+$/.test(movieIdParam)) {
      setLoadError('A valid movie ID is required.');
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    MovieService.getMoviePageData(movieIdParam)
      .then(({ movie: detail, movies }) => {
        if (cancelled) return;
        setMovie(detail);
        setRelatedMovies(movies.filter((item) => item.id !== detail.id).slice(0, 4));
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error.message || 'Unable to load movie details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [movieIdParam]);

  const [customReviews, setCustomReviews] = useState(() => readStoredReviews(movie?.id));
  const uniqueCast = useMemo(
    () => deduplicateCastMembers(movie?.cast),
    [movie?.cast]
  );

  useEffect(() => {
    setCustomReviews(readStoredReviews(movie?.id));
    setReviewFormOpen(false);
    setReviewComment('');
    setTrailerOpen(false);
    setBackdropFailed(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [movie?.id]);

  useEffect(() => {
    const onScroll = () => setStickyVisible(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!trailerOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setTrailerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [trailerOpen]);

  if (loading || (movie && String(movie.id) !== movieIdParam)) {
    return (
      <main className="bms-details-page container" role="status">
        Loading movie details...
      </main>
    );
  }
  if (loadError) {
    return (
      <main className="bms-details-page container">
        <p className="empty-state" role="alert">
          Movie details could not be loaded: {loadError}
        </p>
      </main>
    );
  }
  if (!movie) {
    return (
      <main className="bms-details-page container">
        <p className="empty-state" role="alert">Movie not found.</p>
      </main>
    );
  }

  const isUpcoming = movie.status === 'coming_soon';
  const isBookable = movie.status === 'now_showing' && !movie.bookingUnavailable;
  const heroBannerPath = getMovieBannerPath(movie);
  const heroImageUrl = heroBannerPath
    ? normalizeAssetPath(heroBannerPath, '')
    : '';
  const posterUrl = movie.poster_path ? normalizeAssetPath(movie.poster_path, '') : '';
  const formatsText = (movie.format || '').replace(/\s*•\s*/g, ', ');
  const genresText = Array.isArray(movie.genre) ? movie.genre.join(', ') : '';
  const languagesText = (movie.language || '').replace(/\s*•\s*/g, ', ');
  const releaseDateText = formatMovieReleaseDate(movie.releaseDate) || movie.year || '';
  const specsText = [
    movie.runtime,
    genresText,
    movie.certificate,
    releaseDateText,
  ]
    .filter(Boolean)
    .join(' • ');

  const allReviews = [...customReviews, ...(movie.reviews || [])];
  const crewMembers =
    movie.crew && movie.crew.length > 0
      ? movie.crew
      : movie.director
        ? [{ name: movie.director, role: 'Director', photo: '' }]
        : [];

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    const newEntry = {
      author: auth?.user?.name || 'Cinephile Member',
      rating: reviewRating,
      headline: reviewTag,
      comment: reviewComment.trim(),
      likes: 1,
      date: 'Just now',
    };

    const next = [newEntry, ...customReviews];
    setCustomReviews(next);
    try {
      const existing = JSON.parse(localStorage.getItem(REVIEWS_STORAGE_KEY) || '{}');
      existing[String(movie.id)] = next;
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(existing));
    } catch {
      // Ignore storage quota issues
    }
    setReviewComment('');
    setReviewFormOpen(false);
  };

  const scrollTrack = (ref, delta) => {
    ref.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <main className="bms-details-page">
      {/* BookMyShow Sticky Header Bar on Scroll */}
      {stickyVisible && (
        <div className="bms-sticky-bar">
          <div className="container bms-sticky-inner">
            <div>
              <strong>{movie.title}</strong>
              {(movie.rating != null || movie.certificate) && (
                <span className="bms-sticky-sub">
                  {movie.rating != null
                    ? `★ ${formatMovieRating(movie)}`
                    : ''}
                  {movie.rating != null && movie.certificate ? ' • ' : ''}
                  {movie.certificate || ''}
                </span>
              )}
            </div>
            {isBookable ? (
              <button
                type="button"
                className="btn btn-primary bms-sticky-book-btn"
                onClick={() => navigate(`/theatres?movieId=${movie.id}`)}
              >
                Book tickets
              </button>
            ) : isUpcoming && movie.trailer_key ? (
              <button
                type="button"
                className="btn btn-secondary bms-sticky-book-btn"
                onClick={() => setTrailerOpen(true)}
              >
                ▶ Watch Trailer
              </button>
            ) : null}
          </div>
        </div>
      )}

      {/* BookMyShow Full-Bleed Dark Hero Banner */}
      <section className="bms-hero-band">
        {heroImageUrl && !backdropFailed && (
          <img
            key={`${movie.id}-${heroImageUrl}`}
            src={heroImageUrl}
            alt=""
            aria-hidden="true"
            className="bms-hero-backdrop"
            onError={() => setBackdropFailed(true)}
          />
        )}
        <div className="bms-hero-scrim" />
        <div className="container bms-hero-inner">
          {/* Poster Card with Centered Trailer Button & "In cinemas" Bar */}
          <div className="bms-hero-poster-card">
            {posterUrl && (
              <img
                src={posterUrl}
                alt={movie.title}
                className="bms-hero-poster-img"
                onError={(event) => {
                  event.currentTarget.hidden = true;
                }}
              />
            )}
            {movie.trailer_key && (
              <button
                type="button"
                id="open-trailer-btn"
                className="bms-poster-trailer-btn"
                onClick={() => setTrailerOpen(true)}
              >
                ▶ Trailer
              </button>
            )}
            <div className="bms-poster-cinema-strip">
              {isUpcoming
                ? `Releasing ${releaseDateText || 'Soon'}`
                : isBookable
                  ? 'In cinemas'
                  : releaseDateText
                    ? `Released ${releaseDateText}`
                    : 'Release date unavailable'}
            </div>
          </div>

          {/* Right Movie Metadata */}
          <div className="bms-hero-info">
            <h1 className="bms-hero-title">{movie.title}</h1>

            <div className="bms-rating-box">
              <button
                type="button"
                className="bms-rating-left"
                onClick={() =>
                  document.getElementById('top-reviews')?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                <span className="bms-rating-star">★</span>
                <strong>
                  {movie.rating != null
                    ? formatMovieRating(movie)
                    : 'Not rated'}
                </strong>
                {(movie.votesLabel || movie.votesCount != null) && (
                  <span className="bms-votes-link">
                    ({movie.votesLabel || `${movie.votesCount} Votes`}) ›
                  </span>
                )}
              </button>
              <button
                type="button"
                className="bms-rate-now-btn"
                onClick={() => {
                  setReviewFormOpen(true);
                  document.getElementById('top-reviews')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Rate now
              </button>
            </div>
            <div className="bms-chip-meta-row">
              {formatsText && <span className="bms-meta-chip">{formatsText}</span>}
              {languagesText && <span className="bms-meta-chip">{languagesText}</span>}
            </div>

            {specsText && <p className="bms-specs-line">{specsText}</p>}

            <div className="bms-hero-cta-row">
              {isBookable ? (
                <button
                  type="button"
                  className="btn btn-primary bms-book-btn"
                  onClick={() => navigate(`/theatres?movieId=${movie.id}`)}
                >
                  Book tickets
                </button>
              ) : isUpcoming && movie.trailer_key ? (
                <button
                  type="button"
                  className="btn btn-primary bms-book-btn"
                  onClick={() => setTrailerOpen(true)}
                >
                  ▶ Watch Trailer
                </button>
              ) : null}
              {movie.bookingUnavailable && (
                <p className="bms-booking-unavailable-note" role="status">
                  Tickets are not available to book in Cinephilic yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Details Content Body */}
      <div className="container bms-details-body">
        {/* About the Movie */}
        <section className="bms-section">
          <h2 className="bms-section-heading">About the movie</h2>
          <p className="bms-about-copy">{movie.overview}</p>
        </section>

        {/* Top Offers For You */}
        <section className="bms-section">
          <h2 className="bms-section-heading">Top offers for you</h2>
          <div className="bms-offers-row">
            <div className="bms-offer-card">
              <span className="bms-offer-icon">%</span>
              <div>
                <strong>Cinephilic Flat ₹50 Off • Code: CINE50</strong>
                <p>Apply at checkout for instant ₹50 savings on any screening.</p>
              </div>
            </div>
            <div className="bms-offer-card">
              <span className="bms-offer-icon">★</span>
              <div>
                <strong>IMAX &amp; VIP Recliner Perk • Code: VIP25</strong>
                <p>Save ₹50 on orders above ₹300 for IMAX 3D, 4DX &amp; Luxe shows.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Cast & Characters */}
        <section className="bms-section">
          <div className="bms-section-row-head">
            <h2 className="bms-section-heading">Cast</h2>
            <button
              type="button"
              className="bms-scroll-arrow-btn"
              aria-label="Scroll cast"
              onClick={() => scrollTrack(castTrackRef, 320)}
            >
              ›
            </button>
          </div>
          <div className="bms-people-track" id="cast-grid" ref={castTrackRef}>
            {uniqueCast.map((member) => (
              <div
                key={member.personId || member.person_id || member.name}
                className="bms-person-card"
              >
                <PersonAvatar name={member.name} photo={member.photo} />
                <div className="bms-person-name">{member.name}</div>
                {member.character && (
                  <div className="bms-person-role">as {member.character}</div>
                )}
              </div>
            ))}
          </div>
        </section>

        {crewMembers.length > 0 && (
          <section className="bms-section">
            <h2 className="bms-section-heading">Crew</h2>
            <div className="bms-people-track">
              {crewMembers.map((member, idx) => (
                <div key={`${member.name}-${idx}`} className="bms-person-card">
                  <PersonAvatar name={member.name} photo={member.photo} />
                  <div className="bms-person-name">{member.name}</div>
                  <div className="bms-person-role">{member.role}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Top Reviews */}
        <section className="bms-section" id="top-reviews">
          <div className="bms-section-row-head">
            <h2 className="bms-section-heading">Top reviews</h2>
            <div className="bms-reviews-head-right">
              <span className="bms-total-reviews-link">
                {movie.totalReviewsLabel || `${allReviews.length} reviews`}
              </span>
              <button
                type="button"
                className="bms-write-review-btn"
                onClick={() => setReviewFormOpen((prev) => !prev)}
              >
                {reviewFormOpen ? 'Close' : '+ Write a review'}
              </button>
            </div>
          </div>

          {movie.ratingKind !== 'demo' && (
            <p className="bms-reviews-summary-note">
              Summary of audience ratings &amp; reviews
            </p>
          )}

          {Array.isArray(movie.reviewTags) && movie.reviewTags.length > 0 && (
            <div className="bms-review-tags-row">
              {movie.reviewTags.map((item) => (
                <span key={item.tag} className="bms-review-hashtag-pill">
                  <span>{item.tag}</span>
                  <strong>{item.count}</strong>
                </span>
              ))}
            </div>
          )}

          {reviewFormOpen && (
            <form className="bms-write-review-box" onSubmit={handleReviewSubmit}>
              <div className="bms-write-review-controls">
                <label>
                  Rating
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(e.target.value)}
                  >
                    <option value="10/10">10/10</option>
                    <option value="9/10">9/10</option>
                    <option value="8/10">8/10</option>
                    <option value="7/10">7/10</option>
                    <option value="6/10">6/10</option>
                  </select>
                </label>
                <label>
                  Highlight Tag
                  <select value={reviewTag} onChange={(e) => setReviewTag(e.target.value)}>
                    <option value="#GreatActing">#GreatActing</option>
                    <option value="#AwesomeStory">#AwesomeStory</option>
                    <option value="#SuperDirection">#SuperDirection</option>
                    <option value="#Blockbuster">#Blockbuster</option>
                    <option value="#WowMusic">#WowMusic</option>
                  </select>
                </label>
              </div>
              <textarea
                rows={3}
                required
                placeholder={`Share your review for ${movie.title}...`}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
              <button type="submit" className="btn btn-primary bms-submit-review-btn">
                Post Review
              </button>
            </form>
          )}

          <div className="bms-reviews-wrap">
            <div className="bms-reviews-track" ref={reviewsTrackRef}>
              {allReviews.map((rev, idx) => {
                const reviewKey = `${movie.id}-${idx}`;
                const isLiked = Boolean(likedReviews[reviewKey]);
                const likeCount = (rev.likes || 0) + (isLiked ? 1 : 0);

                return (
                  <article key={reviewKey} className="bms-review-card">
                    <div className="bms-review-card-top">
                      <div className="bms-reviewer-meta">
                        <span className="bms-reviewer-avatar" aria-hidden="true">
                          {(rev.author || 'U')[0].toUpperCase()}
                        </span>
                        <div>
                          <div className="bms-reviewer-name">{rev.author}</div>
                          <div className="bms-reviewer-verified">
                            Booked on <span className="bms-brand-chip">Cinephilic</span>
                          </div>
                        </div>
                      </div>
                      <span className="bms-review-score">
                        <span className="bms-rating-star">★</span> {rev.rating}
                      </span>
                    </div>

                    <div className="bms-review-headline">{rev.headline}</div>
                    <p className="bms-review-text">{rev.comment}</p>

                    <div className="bms-review-card-foot">
                      <button
                        type="button"
                        className={`bms-helpful-btn${isLiked ? ' active' : ''}`}
                        onClick={() =>
                          setLikedReviews((prev) => ({ ...prev, [reviewKey]: !prev[reviewKey] }))
                        }
                      >
                        👍 {likeCount}
                      </button>
                      <span className="bms-review-date">{rev.date}</span>
                    </div>
                  </article>
                );
              })}
            </div>

            {allReviews.length > 2 && (
              <button
                type="button"
                className="bms-reviews-next-btn"
                aria-label="Scroll reviews"
                onClick={() => scrollTrack(reviewsTrackRef, 360)}
              >
                ›
              </button>
            )}
          </div>
        </section>

        {/* You Might Also Like */}
        <section className="bms-section">
          <div className="bms-section-row-head">
            <h2 className="bms-section-heading">You might also like</h2>
            <button
              type="button"
              className="bms-view-all-link"
              onClick={() => navigate('/movies')}
            >
              View All ›
            </button>
          </div>
          <div className="bms-related-grid">
            {relatedMovies.map((other) => (
              <a
                key={other.id}
                href={`/movie-details?id=${other.id}`}
                className="bms-related-card"
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/movie-details?id=${other.id}`);
                }}
              >
                <div className="bms-related-poster-wrap">
                  {other.poster_path && (
                    <img
                      src={normalizeAssetPath(other.poster_path, '')}
                      alt={other.title}
                      onError={(event) => {
                        event.currentTarget.hidden = true;
                      }}
                    />
                  )}
                  <div className="bms-related-stats">
                    {other.rating != null && (
                      <span>★ {formatMovieRating(other)}</span>
                    )}
                  </div>
                </div>
                <h3>{other.title}</h3>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* Trailer Modal */}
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
                src={`https://www.youtube.com/embed/${movie.trailer_key}?autoplay=1`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="bms-trailer-modal-foot">
              <span>{movie.title} &bull; Official Trailer</span>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  `${movie.title} ${movie.year || 2026} official trailer`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open on YouTube ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
