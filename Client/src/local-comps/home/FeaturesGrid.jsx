export default function FeaturesGrid() {
  return (
    <section className="features-grid">
      <div className="feature-item">
        <div className="feature-icon-circle">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
          </svg>
        </div>
        <h3 className="feature-title">Book with ease</h3>
        <p className="feature-desc">
          Choose your movie, showtime and seats in just a few taps.
        </p>
      </div>

      <div className="feature-item">
        <div className="feature-icon-circle">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3" />
            <path d="M3 11v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z" />
            <path d="M5 18v2" />
            <path d="M19 18v2" />
          </svg>
        </div>
        <h3 className="feature-title">Pick your perfect seat</h3>
        <p className="feature-desc">
          View seat map and select your favorite spot in real-time.
        </p>
      </div>

      <div className="feature-item">
        <div className="feature-icon-circle">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
            <line x1="1" y1="10" x2="23" y2="10" />
          </svg>
        </div>
        <h3 className="feature-title">Secure checkout</h3>
        <p className="feature-desc">
          Multiple payment options with 100% secure transactions.
        </p>
      </div>

      <div className="feature-item">
        <div className="feature-icon-circle">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
            <line x1="12" y1="18" x2="12.01" y2="18" />
          </svg>
        </div>
        <h3 className="feature-title">Instant e-tickets</h3>
        <p className="feature-desc">
          Get your tickets instantly on phone. No printing. No hassle.
        </p>
      </div>
    </section>
  );
}
