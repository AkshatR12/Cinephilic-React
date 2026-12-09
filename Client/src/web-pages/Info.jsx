import { useState } from 'react';
import { INFO_FAQ_ITEMS } from './faqData';
import SupportContactForm from './SupportContactForm';
import './Info.css';

export default function Info() {
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  return (
    <main className="container info-page">
      <section className="info-hero">
        <span className="badge badge-gold info-hero-badge">
          Cinephilic Help &amp; Knowledge Base
        </span>
        <h1>Everything You Need To Know</h1>
        <p>
          Discover our cinema formats, explore the booking guide, find answers to frequently asked
          questions, or get instant support from our team.
        </p>
      </section>

      <div className="info-formats-header">
        <h2 className="section-title">Cinema Experiences &amp; Formats</h2>
        <p>We deliver state-of-the-art visual and acoustic technology across our screens.</p>
      </div>

      <div className="info-features-grid">
        <div className="feature-card">
          <div className="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
            </svg>
          </div>
          <h3>IMAX&reg; 4K with Laser</h3>
          <p>
            Crystal-clear 4K dual laser projection with next-generation high-contrast imagery and
            custom precision-tuned acoustic sound.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          </div>
          <h3>Dolby Atmos&trade; 360&deg;</h3>
          <p>
            Immersive spatial audio that moves completely around you with pinpoint acoustic precision
            for unparalleled movie realism.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="6" cy="8" r="2" />
              <circle cx="18" cy="8" r="2" />
              <path d="M2 12h20M2 17h20M5 12v5M19 12v5M12 12v5" />
            </svg>
          </div>
          <h3>4DX Motion Experience</h3>
          <p>
            Synchronized motorized motion seats with environmental effects including wind, fog,
            lightning, water, and cinema scents.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
            </svg>
          </div>
          <h3>VIP Luxe Recliners</h3>
          <p>
            Ultra-luxurious plush recliners with personal service call buttons, premium gourmet
            dining, and zero convenience fees.
          </p>
        </div>
      </div>

      <div className="booking-steps-card">
        <h2 className="section-title booking-steps-title">How Ticket Booking Works</h2>
        <div className="booking-steps-grid">
          <div className="booking-step-item">
            <span>STEP 1</span>
            <h4>Select Movie &amp; Theatre</h4>
            <p>Browse current blockbusters and choose your nearest premium multiplex.</p>
          </div>
          <div className="booking-step-item">
            <span>STEP 2</span>
            <h4>Choose Date &amp; Show</h4>
            <p>Pick your preferred screening time and format (IMAX, 3D, 2D).</p>
          </div>
          <div className="booking-step-item">
            <span>STEP 3</span>
            <h4>Pick Your Seats</h4>
            <p>Interactive real-time seating map allows you to choose your perfect spot.</p>
          </div>
          <div className="booking-step-item">
            <span>STEP 4</span>
            <h4>Instant QR E-Ticket</h4>
            <p>Pay securely via Card or UPI and receive your gate-scannable QR code.</p>
          </div>
        </div>
      </div>

      <div className="faq-section-header" id="faq">
        <h2 className="section-title">Frequently Asked Questions</h2>
        <p>Got questions? We&apos;ve got answers.</p>
      </div>

      <div className="faq-container">
        {INFO_FAQ_ITEMS.map((item, idx) => {
          const isActive = openFaqIdx === idx;
          return (
            <div key={item.q} className={`faq-item${isActive ? ' active' : ''}`}>
              <div
                className="faq-question"
                onClick={() => setOpenFaqIdx(isActive ? -1 : idx)}
              >
                <span>{item.q}</span>
                <span className="faq-icon">+</span>
              </div>
              <div className="faq-answer">{item.a}</div>
            </div>
          );
        })}
      </div>

      <div className="contact-section" id="contact">
        <div className="contact-grid">
          <div>
            <span className="badge badge-red contact-badge">24/7 Cinephilic Helpdesk</span>
            <h2 className="contact-heading">Need Further Assistance?</h2>
            <p className="contact-desc">
              Our dedicated concierge team is here to assist with special bookings, wheelchair
              seating, group events, or any ticketing queries.
            </p>
            <div className="contact-details-list">
              <div>
                Email: <strong>support@cinephilic.com</strong>
              </div>
              <div>
                Helpline: <strong>1800-246-3744 (Toll-Free)</strong>
              </div>
              <div>
                Corporate Office: <strong>Cinephilic Towers, Sector 18, Cyber City</strong>
              </div>
            </div>
          </div>

          <SupportContactForm />
        </div>
      </div>
    </main>
  );
}
