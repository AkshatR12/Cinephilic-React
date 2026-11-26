import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="/" className="logo">
              <svg
                className="logo-icon ticket-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path
                  className="ticket-body"
                  d="M2 9a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V9z"
                />
                <line
                  className="ticket-stub-line"
                  x1="9"
                  y1="7"
                  x2="9"
                  y2="17"
                  strokeDasharray="1.5 2"
                />
                <polygon
                  className="ticket-play"
                  points="12 9 17 12 12 15 12 9"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
              <span className="logo-brand">CINEPHILIC</span>
            </a>
            <p>The movies you love. The experience you deserve.</p>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li><a href="/movies">Movies</a></li>
              <li><a href="/theatres">Theatres</a></li>
              <li><a href="/info">Offers</a></li>
              <li><a href="/info">Gift Cards</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <ul>
              <li><a href="/info">Help Center</a></li>
              <li><a href="/info">FAQs</a></li>
              <li><a href="/info">Contact Us</a></li>
              <li><a href="/info">Terms &amp; Conditions</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><a href="/info">About Us</a></li>
              <li><a href="/info">Press</a></li>
              <li><a href="/info">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Cinephilic</p>
        </div>
      </div>
    </footer>
  );
}
