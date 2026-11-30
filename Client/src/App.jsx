import { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { RouterProvider, useRouter } from './routes/RouterContext';
import AppRoutes from './routes/AppRoutes';
import Navbar from './global-comps/Navbar/Navbar';
import Footer from './global-comps/Footer/Footer';

function AppShell() {
  const { pathname, navigate } = useRouter();
  const [seatsInfo, setSeatsInfo] = useState({
    movieTitle: 'Mirzapur: The Movie',
    theatreName: 'Cinephilic IMAX 4K - Grand Plaza',
    showTime: '06:45 PM',
  });

  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  // Auth and scannable QR Pass pages render standalone
  if (cleanPath === '/auth' || cleanPath === '/pass') {
    return <AppRoutes onSeatsInfoChange={setSeatsInfo} />;
  }

  let navbarVariant = 'default';
  if (cleanPath === '/checkout') navbarVariant = 'checkout';
  else if (cleanPath === '/confirmation') navbarVariant = 'confirmation';
  else if (cleanPath === '/seats') navbarVariant = 'seats';

  const showFooter = cleanPath !== '/checkout' && cleanPath !== '/seats';

  return (
    <div className="page-wrapper">
      <Navbar
        variant={navbarVariant}
        activePath={cleanPath}
        seatsInfo={seatsInfo}
        onNavigate={navigate}
      />
      <AppRoutes onSeatsInfoChange={setSeatsInfo} />
      {showFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <RouterProvider>
        <AppShell />
      </RouterProvider>
    </AuthProvider>
  );
}

export default App;
