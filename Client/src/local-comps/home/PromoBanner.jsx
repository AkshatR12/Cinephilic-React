export default function PromoBanner() {
  return (
    <section className="promo-banner-card">
      <div className="promo-banner-overlay" />
      <div className="promo-banner-body">
        <span className="badge badge-red">LIMITED TIME OFFER</span>
        <h2 className="promo-banner-title">
          Movies are better
          <br />
          together
        </h2>
        <p className="promo-banner-desc">
          Get up to 25% off on group bookings.
          <br />
          Because every story is better shared.
        </p>
        <a href="/movies" className="btn btn-secondary">
          Grab the Offer
        </a>
      </div>
    </section>
  );
}
