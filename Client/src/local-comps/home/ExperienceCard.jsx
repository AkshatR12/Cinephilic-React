export default function ExperienceCard() {
  return (
    <section className="experience-banner-card">
      <div className="exp-banner-overlay" />
      <div className="exp-banner-body">
        <span className="badge badge-red">PREMIUM EXPERIENCE</span>
        <h2 className="exp-banner-title">
          More than a movie.
          <br />
          It&apos;s an experience.
        </h2>
        <p className="exp-banner-desc">
          From comfy recliners to Dolby Atmos sound,
          <br />
          we take care of the details.
        </p>
        <a href="/theatres" className="btn btn-primary">
          Explore Theatres
        </a>
      </div>
    </section>
  );
}
