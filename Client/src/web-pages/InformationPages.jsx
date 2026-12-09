import { useState } from 'react';
import { FAQ_CATEGORIES } from './faqData';
import SupportContactForm from './SupportContactForm';
import './Info.css';
import './InformationPages.css';

function PageIntro({ label, title, children }) {
  return (
    <header className="info-hero">
      <span className="badge badge-gold info-hero-badge">{label}</span>
      <h1>{title}</h1>
      <p>{children}</p>
    </header>
  );
}

function InfoCard({ title, children }) {
  return (
    <article className="information-card">
      <h2>{title}</h2>
      {children}
    </article>
  );
}

function ConfirmationNotice({ children }) {
  return (
    <div className="terms-card-content">
      <p className="terms-pending">
        <span className="terms-pending-label">Policy pending confirmation</span>
        {children}
      </p>
    </div>
  );
}

const DEVELOPERS = [
  { name: 'Akshat Rajput', role: 'Project Lead', initials: 'AR' },
  { name: 'Prince', role: 'Development Team', initials: 'P' },
  { name: 'Deepanshu', role: 'Development Team', initials: 'D' },
];

function DeveloperCard({ developer }) {
  return (
    <article className="developer-card">
      <header className="developer-card-header">
        <div className="developer-avatar" aria-hidden="true">
          {developer.initials}
        </div>
        <div>
          <h3>{developer.name}</h3>
          <p className="developer-role">{developer.role}</p>
        </div>
      </header>
    </article>
  );
}

export function HelpCenter() {
  return (
    <main className="container info-page information-page">
      <PageIntro label="Cinephilic Support" title="How can we help?">
        Find guidance for booking, your account, payments, and tickets. For an issue that needs
        personal assistance, send us a message.
      </PageIntro>
      <div className="information-grid">
        <InfoCard title="Booking assistance">
          <p>Browse movies, choose an available show, select seats, and review your booking details.</p>
          <a href="/movies">Explore movies</a>
        </InfoCard>
        <InfoCard title="Account and login">
          <p>Use the account page to sign in or register. Contact support if you cannot access your account.</p>
          <a href="/auth">Go to sign in</a>
        </InfoCard>
        <InfoCard title="Payments and tickets">
          <p>Check your booking and ticket details in your profile. Review the information shown during checkout.</p>
          <a href="/profile">View your profile</a>
        </InfoCard>
      </div>
      <nav className="information-actions" aria-label="Help links">
        <a className="btn btn-primary" href="/faqs">Browse FAQs</a>
        <a className="btn btn-outline" href="/contact">Contact Us</a>
      </nav>
    </main>
  );
}

export function FAQs() {
  const [openItem, setOpenItem] = useState(null);

  return (
    <main className="container info-page information-page">
      <PageIntro label="Help & Answers" title="Frequently Asked Questions">
        Browse answers by topic. Policy-related answers carried over from the existing Help &amp; Info
        page should be confirmed before being relied on.
      </PageIntro>
      <div className="faq-container information-faqs">
        {FAQ_CATEGORIES.map((category) => (
          <section className="information-faq-category" key={category.title}>
            <h2>{category.title}</h2>
            {category.items.map((item) => {
              const isOpen = openItem === item.q;
              return (
                <div className={`faq-item${isOpen ? ' active' : ''}`} key={item.q}>
                  <button
                    className="faq-question information-faq-question"
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenItem(isOpen ? null : item.q)}
                  >
                    <span>{item.q}</span>
                    <span className="faq-icon" aria-hidden="true">+</span>
                  </button>
                  {isOpen && <div className="faq-answer information-faq-answer">{item.a}</div>}
                </div>
              );
            })}
          </section>
        ))}
      </div>
      <p className="information-footer-note">
        Still need help? <a href="/contact">Contact Us</a>.
      </p>
    </main>
  );
}

export function Contact() {
  return (
    <main className="container info-page information-page">
      <PageIntro label="Cinephilic Support" title="Contact Us">
        Send a message about a booking, your account, a payment, or a ticket. Required fields are
        validated before submission.
      </PageIntro>
      <section className="contact-section information-contact">
        <div className="contact-grid">
          <div>
            <span className="badge badge-red contact-badge">Support</span>
            <h2 className="contact-heading">Tell us how we can help</h2>
            <p className="contact-desc">
              Use the form to share the details of your question. Please do not include passwords,
              payment-card numbers, or other sensitive authentication information.
            </p>
            <p className="contact-desc">
              The project does not currently provide verified public phone or office details.
            </p>
            <p><a href="/help-center">Visit the Help Center</a> or <a href="/faqs">browse FAQs</a>.</p>
          </div>
          <SupportContactForm />
        </div>
      </section>
    </main>
  );
}

export function Terms() {
  return (
    <main className="container info-page information-page">
      <PageIntro label="Cinephilic Information" title="Terms & Conditions">
        This page summarizes features visible in Cinephilic today. Policy details that are not
        verified in the project are marked as pending confirmation.
      </PageIntro>
      <div className="information-grid information-grid-single terms-content">
        <InfoCard title="Bookings">
          <div className="terms-card-content">
            <p>
              The booking flow lets you choose a movie, an available theatre and showtime, and
              seats, then review the selection in checkout. Sign-in is required to complete a
              booking.
            </p>
            <ul>
              <li>Check the movie, theatre, showtime, and seats selected before confirming.</li>
              <li>Review the order total displayed at checkout.</li>
            </ul>
            <p className="terms-pending">
              <span className="terms-pending-label">Policy pending confirmation</span>
              Booking eligibility and rules for changing a confirmed booking or its seats have not
              been verified.
            </p>
          </div>
        </InfoCard>
        <InfoCard title="Tickets and cancellations">
          <div className="terms-card-content">
            <p>
              After confirmation, the app displays an e-ticket with booking details and a QR code.
              The confirmation page provides the available ticket actions, including print or save;
              a server-ticket download appears when server verification is available.
            </p>
            <p>
              A cancellation control is shown in My Bookings for bookings where the app makes it
              available. The app displays the cancellation result and any amount returned by that
              flow.
            </p>
            <p className="terms-pending">
              <span className="terms-pending-label">Policy pending confirmation</span>
              Cancellation eligibility, deadlines, fees, refund eligibility, and refund timing have
              not been verified.
            </p>
          </div>
        </InfoCard>
        <InfoCard title="Payments">
          <div className="terms-card-content">
            <p>
              Checkout currently presents credit or debit card, UPI, and netbanking as payment
              selections. Before confirmation, the order summary shows the ticket subtotal,
              convenience fee and taxes, any applied promo discount, and the total payable.
            </p>
            <p className="terms-pending">
              <span className="terms-pending-label">Policy pending confirmation</span>
              Payment processing terms, method availability, failed-payment handling, and refund
              routing have not been verified.
            </p>
          </div>
        </InfoCard>
        <InfoCard title="User responsibilities">
          <div className="terms-card-content">
            <p>
              Before confirming, review the movie, theatre, showtime, seats, and total shown in
              checkout. After confirmation, use the booking reference and ticket options shown in
              the app to access your booking.
            </p>
            <p>
              For help with an account or booking, use the <a href="/contact">Contact Us</a> form.
            </p>
            <p className="terms-pending">
              <span className="terms-pending-label">Policy pending confirmation</span>
              Formal account responsibilities and acceptable-use terms have not been verified.
            </p>
          </div>
        </InfoCard>
      </div>
    </main>
  );
}

export function About() {
  return (
    <main className="container info-page information-page">
      <PageIntro label="About Cinephilic" title="Movies, made easier to enjoy">
        Cinephilic is a movie discovery and cinema-booking application, bringing movie listings,
        participating theatres, showtimes, seat selection, and ticket information together.
      </PageIntro>
      <div className="information-grid">
        <InfoCard title="Discover">
          <p>Explore the available movie catalogue and find titles to watch.</p>
          <a href="/movies">Browse movies</a>
        </InfoCard>
        <InfoCard title="Plan a visit">
          <p>View theatres and available showtimes, then continue through the existing booking flow.</p>
          <a href="/theatres">Explore theatres</a>
        </InfoCard>
        <InfoCard title="Manage tickets">
          <p>Sign in to view your account and booking information.</p>
          <a href="/profile">Open your profile</a>
        </InfoCard>
      </div>
      <section className="developer-section" aria-labelledby="developer-section-title">
        <header className="developer-section-heading">
          <h2 className="section-title" id="developer-section-title">Meet the Developers</h2>
        </header>
        <div className="developer-grid">
          {DEVELOPERS.map((developer) => (
            <DeveloperCard key={developer.name} developer={developer} />
          ))}
        </div>
      </section>
    </main>
  );
}

export function Press() {
  return (
    <main className="container info-page information-page">
      <PageIntro label="Cinephilic Newsroom" title="Press & Media">
        This page is reserved for verified company news and media resources.
      </PageIntro>
      <section className="information-grid information-grid-single">
        <InfoCard title="Announcements">
          <p>There are no published press releases or media announcements available in the project at this time.</p>
        </InfoCard>
        <InfoCard title="Media enquiries">
          <p>No dedicated press contact has been confirmed. Please use the Contact Us form and identify your enquiry as press-related.</p>
          <a href="/contact">Contact Cinephilic</a>
        </InfoCard>
      </section>
    </main>
  );
}

export function Privacy() {
  return (
    <main className="container info-page information-page">
      <PageIntro label="Cinephilic Information" title="Privacy Policy">
        This summary reflects observable behavior in the current frontend. Data handling, retention,
        and legal terms require review by the service owner before publication.
      </PageIntro>
      <div className="information-grid information-grid-single">
        <InfoCard title="Information used by the application">
          <p>
            The frontend handles account details, authentication tokens, city selection, booking and
            ticket information, and movie reviews as part of the application’s existing features.
          </p>
          <p>Some of this information is stored in the browser’s local storage.</p>
        </InfoCard>
        <InfoCard title="Contact form">
          <p>
            Contact form submissions are sent through the existing FormSubmit integration. Its
            processing, storage, and retention terms need to be reviewed and confirmed.
          </p>
        </InfoCard>
        <InfoCard title="Cookies and security">
          <p>
            The current frontend does not directly read or write browser cookies. Hosting and
            third-party cookie use should be checked before this policy is finalized.
          </p>
          <p>
            Authentication tokens are stored in browser local storage. Security controls, token
            lifetime, and deletion behavior should be confirmed by the service owner.
          </p>
        </InfoCard>
        <InfoCard title="Retention and privacy requests">
          <ConfirmationNotice>
            Data retention periods, the responsible data controller, and the process for privacy
            requests or account-data deletion.
          </ConfirmationNotice>
          <p><a href="/contact">Send a question through Contact Us</a>.</p>
        </InfoCard>
      </div>
    </main>
  );
}
