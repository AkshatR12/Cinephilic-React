import Home from '../web-pages/Home';
import Movies from '../web-pages/Movies';
import MovieDetails from '../web-pages/MovieDetails';
import Theatres from '../web-pages/Theatres';
import Shows from '../web-pages/Shows';
import Seats from '../web-pages/Seats';
import Checkout from '../web-pages/Checkout';
import Confirmation from '../web-pages/Confirmation';
import PassViewer from '../web-pages/PassViewer';
import Auth from '../web-pages/Auth';
import Profile from '../web-pages/Profile';
import Info from '../web-pages/Info';
import {
  About,
  Contact,
  FAQs,
  HelpCenter,
  Press,
  Privacy,
  Terms,
} from '../web-pages/InformationPages';
import { useRouter } from './RouterContext';

export const routesConfig = [
  { path: '/', component: Home, name: 'Home' },
  { path: '/movies', component: Movies, name: 'Movies' },
  { path: '/movie-details', component: MovieDetails, name: 'MovieDetails' },
  { path: '/theatres', component: Theatres, name: 'Theatres' },
  { path: '/shows', component: Shows, name: 'Shows' },
  { path: '/seats', component: Seats, name: 'Seats' },
  { path: '/checkout', component: Checkout, name: 'Checkout' },
  { path: '/confirmation', component: Confirmation, name: 'Confirmation' },
  { path: '/pass', component: PassViewer, name: 'PassViewer' },
  { path: '/auth', component: Auth, name: 'Auth' },
  { path: '/profile', component: Profile, name: 'Profile' },
  { path: '/info', component: Info, name: 'Info' },
  { path: '/help-center', component: HelpCenter, name: 'HelpCenter' },
  { path: '/faqs', component: FAQs, name: 'FAQs' },
  { path: '/contact', component: Contact, name: 'Contact' },
  { path: '/terms', component: Terms, name: 'Terms' },
  { path: '/about', component: About, name: 'About' },
  { path: '/press', component: Press, name: 'Press' },
  { path: '/privacy', component: Privacy, name: 'Privacy' },
];

export default function AppRoutes({ onSeatsInfoChange }) {
  const { pathname } = useRouter();
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const route = routesConfig.find((item) => item.path === cleanPath);

  if (!route) return <Home />;

  const Page = route.component;
  return route.path === '/seats' ? (
    <Page onSeatsInfoChange={onSeatsInfoChange} />
  ) : (
    <Page />
  );
}
