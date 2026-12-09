import { useEffect, useState } from 'react';
import HeroBanner from '../local-comps/home/HeroBanner';
import NowShowingGrid from '../local-comps/home/NowShowingGrid';
import { MovieService } from '../data/moviesData';
import { useRouter } from '../routes/RouterContext';
import './Home.css';

const PERKS = [
  { title: 'Instant Booking', desc: 'Pick seats and confirm in seconds' },
  { title: 'Live Seat Maps', desc: 'Real-time hall availability' },
  { title: 'Encrypted Pay', desc: 'UPI, Cards & Netbanking protected' },
  { title: 'QR E-Tickets', desc: 'Server-verified digital gate passes' },
];

export default function Home() {
  const { navigate } = useRouter();
  const [movies, setMovies] = useState([]);
  const [catalogError, setCatalogError] = useState('');
  const [loading, setLoading] = useState(true);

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

  return (
    <main className="container home-page">
      {catalogError && (
        <p className="empty-state" role="alert">
          Movie catalogue could not be loaded: {catalogError}
        </p>
      )}
      {loading ? (
        <p className="home-subtitle" role="status">Loading movie catalogue...</p>
      ) : (
        <>
          <HeroBanner movies={movies} />
          <NowShowingGrid movies={movies} />
        </>
      )}

      <section className="home-bento-row" aria-label="Cinema Highlights">
        <div className="home-spotlight-card is-imax">
          <div className="home-spotlight-scrim" />
          <div className="home-spotlight-body">
            <span className="badge badge-red">LASER IMAX &amp; DOLBY ATMOS</span>
            <h2>More than a movie. It&apos;s an experience.</h2>
            <p>Plush recliners, 4K laser projection, and enveloping spatial audio.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/theatres')}
            >
              Explore Theatres
            </button>
          </div>
        </div>

        <div className="home-spotlight-card is-offer">
          <div className="home-spotlight-scrim" />
          <div className="home-spotlight-body">
            <span className="badge badge-red">LIMITED TIME • CODE: CINE50</span>
            <h2>Movies are better together.</h2>
            <p>Instant promo savings and seamless group seat reservations.</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/movies')}
            >
              Grab Offer
            </button>
          </div>
        </div>
      </section>

      <section className="home-perks-strip" aria-label="Platform Features">
        {PERKS.map((perk, idx) => (
          <div key={perk.title} className="home-perk-tile">
            <span className="home-perk-index">0{idx + 1}</span>
            <div>
              <h3>{perk.title}</h3>
              <p>{perk.desc}</p>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
