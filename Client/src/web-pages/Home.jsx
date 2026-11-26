import HeroBanner from '../local-comps/home/HeroBanner';
import NowShowingGrid from '../local-comps/home/NowShowingGrid';
import ExperienceCard from '../local-comps/home/ExperienceCard';
import FeaturesGrid from '../local-comps/home/FeaturesGrid';
import PromoBanner from '../local-comps/home/PromoBanner';
import { MOVIES_DATA } from '../data/moviesData';
import './Home.css';

export default function Home() {
  return (
    <main className="container home-page">
      <HeroBanner movies={MOVIES_DATA} />
      <NowShowingGrid movies={MOVIES_DATA} />
      <ExperienceCard />
      <FeaturesGrid />
      <PromoBanner />
    </main>
  );
}
