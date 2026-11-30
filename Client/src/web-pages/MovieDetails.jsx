import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MOVIES_DATA } from '../data/moviesData';
import { useRouter } from '../routes/RouterContext';
import { FALLBACK_BANNER, FALLBACK_POSTER, normalizeAssetPath } from '../utils/assetPath';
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
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);

  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState('9/10');
  const [reviewTag, setReviewTag] = useState('#GreatActing');
  const [reviewComment, setReviewComment] = useState('');
  const [likedReviews, setLikedReviews] = useState({});

  const castTrackRef = useRef(null);
  const reviewsTrackRef = useRef(null);

  const movieIdParam = searchParams.get('id') || searchParams.get('movieId');

  const movie = useMemo(() => {
    if (!movieIdParam) return MOVIES_DATA[0];
    const numId = parseInt(movieIdParam, 10);
    return MOVIES_DATA.find((m) => m.id === numId) || MOVIES_DATA[0];
  }, [movieIdParam]);

  const [customReviews, setCustomReviews] = useState(() => readStoredReviews(movie?.id));

  useEffect(() => {
    setCustomReviews(readStoredReviews(movie?.id));
    setReviewFormOpen(false);
    setReviewComment('');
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

  const relatedMovies = useMemo(
    () => MOVIES_DATA.filter((m) => m.id !== movie?.id).slice(0, 4),
    [movie?.id]
  );

  if (!movie) return null;

  const isUpcoming = movie.status === 'coming_soon';
  const backdropUrl = normalizeAssetPath(movie.backdrop_path || movie.banner_path, FALLBACK_BANNER);
  const formatsText = (movie.format || '2D').replace(/\s*•\s*/g, ', ');
  const genresText = Array.isArray(movie.genre) ? movie.genre.join(', ') : 'Cinema';
  const languagesText = (movie.language || 'Hindi').replace(/\s*•\s*/g, ', ');

  const allReviews = [...customReviews, ...(movie.reviews || [])];
  const crewMembers =
    movie.crew && movie.crew.length > 0
      ? movie.crew
      : [{ name: movie.director || 'Film Director', role: 'Director', photo: '' }];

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
              <span className="bms-sticky-sub">
                ★ {movie.rating}/10 &bull; {movie.certificate || 'UA13+'}
              </span>
            </div>
            {!isUpcoming ? (
              <button
                type="button"
                className="btn btn-primary bms-sticky-book-btn"
                onClick={() => navigate(`/theatres?movieId=${movie.id}`)}
              >
                Book tickets
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary bms-sticky-book-btn"
                onClick={() => setTrailerOpen(true)}
              >
                ▶ Watch Trailer
              </button>
            )}
          </div>
        </div>
      )}

      {/* BookMyShow Full-Bleed Dark Hero Banner */}
      <section
        className="bms-hero-band"
        style={{ backgroundImage: `url('${backdropUrl}')` }}
      >
        <div className="bms-hero-scrim" />
        <div className="container bms-hero-inner">
          {/* Poster Card with Centered Trailer Button & "In cinemas" Bar */}
          <div className="bms-hero-poster-card">
            <img
              src={normalizeAssetPath(movie.poster_path)}
              alt={movie.title}
              className="bms-hero-poster-img"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_POSTER;
              }}
            />
            <button
              type="button"
              id="open-trailer-btn"
              className="bms-poster-trailer-btn"
              onClick={() => setTrailerOpen(true)}
            >
              ▶ Trailer
            </button>
            <div className="bms-poster-cinema-strip">
              {isUpcoming ? `Releasing ${movie.releaseDate || 'Soon'}` : 'In cinemas'}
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
                <strong>{movie.rating}/10</strong>
                <span className="bms-votes-link">({movie.votesLabel || '25K+ Votes'}) ›</span>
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
              <span className="bms-meta-chip">{formatsText}</span>
              <span className="bms-meta-chip">{languagesText}</span>
            </div>

            <p className="bms-specs-line">
              {movie.runtime} &bull; {genresText} &bull; {movie.certificate || 'UA13+'} &bull;{' '}
              {movie.releaseDate || movie.year}
            </p>

            <div className="bms-hero-cta-row">
              {!isUpcoming ? (
                <button
                  type="button"
                  className="btn btn-primary bms-book-btn"
                  onClick={() => navigate(`/theatres?movieId=${movie.id}`)}
                >
                  Book tickets
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary bms-book-btn"
                  onClick={() => setTrailerOpen(true)}
                >
                  ▶ Watch Trailer
                </button>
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
            {(movie.cast || []).map((member, idx) => (
              <div key={`${member.name}-${idx}`} className="bms-person-card">
                <PersonAvatar name={member.name} photo={member.photo} />
                <div className="bms-person-name">{member.name}</div>
                <div className="bms-person-role">as {member.character}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Crew */}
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

          <p className="bms-reviews-summary-note">Summary of audience ratings &amp; reviews</p>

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
                  <img
                    src={normalizeAssetPath(other.poster_path)}
                    alt={other.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_POSTER;
                    }}
                  />
                  <div className="bms-related-stats">
                    <span>★ {other.rating}/10</span>
                    <span>{other.votesLabel}</span>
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
                src={`https://www.youtube.com/embed/${movie.trailer_key || 'Way9Dexny3w'}?autoplay=1`}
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
