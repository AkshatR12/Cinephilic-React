import Home from '../web-pages/Home';
import Movies from '../web-pages/Movies';
import MovieDetails from '../web-pages/MovieDetails';
import Theatres from '../web-pages/Theatres';
import Shows from '../web-pages/Shows';
import Seats from '../web-pages/Seats';
import Checkout from '../web-pages/Checkout';
import Confirmation from '../web-pages/Confirmation';
import Auth from '../web-pages/Auth';
import Profile from '../web-pages/Profile';
import Info from '../web-pages/Info';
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
  { path: '/auth', component: Auth, name: 'Auth' },
  { path: '/profile', component: Profile, name: 'Profile' },
  { path: '/info', component: Info, name: 'Info' },
];

export default function AppRoutes({ onSeatsInfoChange }) {
  const { pathname } = useRouter();
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  switch (cleanPath) {
    case '/':
      return <Home />;
    case '/movies':
      return <Movies />;
    case '/movie-details':
      return <MovieDetails />;
    case '/theatres':
      return <Theatres />;
    case '/shows':
      return <Shows />;
    case '/seats':
      return <Seats onSeatsInfoChange={onSeatsInfoChange} />;
    case '/checkout':
      return <Checkout />;
    case '/confirmation':
      return <Confirmation />;
    case '/auth':
      return <Auth />;
    case '/profile':
      return <Profile />;
    case '/info':
      return <Info />;
    default:
      return <Home />;
  }
}
