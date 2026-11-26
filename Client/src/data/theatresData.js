export const CITY_THEATRES = {
  'Delhi NCR': [
    {
      id: 'th-1',
      name: 'Cinephilic IMAX 4K - Grand Plaza',
      location: 'Downtown Mall, Sector 18, Noida',
      format: 'IMAX 3D • Dolby Atmos',
      distance: '2.4 km',
      times: ['10:30 AM', '02:15 PM', '06:45 PM', '09:30 PM'],
      execPrice: 280,
      vipPrice: 480,
    },
    {
      id: 'th-2',
      name: 'Cinephilic Luxe Multiplex',
      location: 'Select Citywalk, Saket, New Delhi',
      format: '4DX • Dolby 7.1',
      distance: '4.1 km',
      times: ['11:00 AM', '03:30 PM', '07:15 PM', '10:15 PM'],
      execPrice: 320,
      vipPrice: 550,
    },
    {
      id: 'th-3',
      name: 'Cinephilic Royal Cinema',
      location: 'Connaught Place, Central Delhi',
      format: '2D • Standard',
      distance: '5.8 km',
      times: ['09:45 AM', '01:15 PM', '05:00 PM', '08:45 PM'],
      execPrice: 240,
      vipPrice: 420,
    },
    {
      id: 'th-4',
      name: 'Cinephilic Cineplex PVR',
      location: 'Ambience Mall, NH-8, Gurugram',
      format: 'IMAX 2D • ScreenX',
      distance: '7.2 km',
      times: ['12:30 PM', '04:00 PM', '07:45 PM', '11:00 PM'],
      execPrice: 300,
      vipPrice: 500,
    },
  ],
  Mumbai: [
    {
      id: 'th-5',
      name: 'Cinephilic Phoenix Palladium IMAX',
      location: 'High Street Phoenix, Lower Parel, Mumbai',
      format: 'IMAX Laser • Dolby Atmos',
      distance: '1.8 km',
      times: ['10:15 AM', '01:45 PM', '06:30 PM', '09:45 PM'],
      execPrice: 350,
      vipPrice: 650,
    },
    {
      id: 'th-6',
      name: 'Cinephilic Bandra Luxe',
      location: 'Linking Road, Bandra West, Mumbai',
      format: '4DX • Dolby Atmos',
      distance: '3.2 km',
      times: ['11:30 AM', '03:00 PM', '07:30 PM', '10:45 PM'],
      execPrice: 320,
      vipPrice: 580,
    },
    {
      id: 'th-7',
      name: 'Cinephilic R-City Multiplex',
      location: 'LBS Marg, Ghatkopar West, Mumbai',
      format: '2D • Dolby 7.1',
      distance: '6.5 km',
      times: ['09:30 AM', '01:00 PM', '05:15 PM', '08:30 PM'],
      execPrice: 260,
      vipPrice: 450,
    },
  ],
  Bengaluru: [
    {
      id: 'th-8',
      name: 'Cinephilic Forum IMAX',
      location: 'Hosur Road, Koramangala, Bengaluru',
      format: 'IMAX 3D • Dolby Atmos',
      distance: '2.1 km',
      times: ['10:00 AM', '01:30 PM', '06:00 PM', '09:15 PM'],
      execPrice: 300,
      vipPrice: 520,
    },
    {
      id: 'th-9',
      name: 'Cinephilic Orion Luxe',
      location: 'Brigade Gateway, Rajajinagar, Bengaluru',
      format: '4DX • Dolby 7.1',
      distance: '4.8 km',
      times: ['11:15 AM', '03:45 PM', '07:00 PM', '10:30 PM'],
      execPrice: 310,
      vipPrice: 540,
    },
  ],
  Chandigarh: [
    {
      id: 'th-10',
      name: 'Cinephilic Elante Multiplex',
      location: 'Industrial Area Phase 1, Chandigarh',
      format: 'IMAX 4K • Dolby Atmos',
      distance: '1.5 km',
      times: ['10:30 AM', '02:00 PM', '06:15 PM', '09:30 PM'],
      execPrice: 250,
      vipPrice: 450,
    },
    {
      id: 'th-11',
      name: 'Cinephilic Sector 17 Cineplex',
      location: 'City Centre, Sector 17, Chandigarh',
      format: '2D • Standard',
      distance: '3.0 km',
      times: ['11:00 AM', '03:15 PM', '07:30 PM', '10:00 PM'],
      execPrice: 220,
      vipPrice: 380,
    },
  ],
  Hyderabad: [
    {
      id: 'th-12',
      name: 'Cinephilic Inorbit IMAX',
      location: 'HITEC City, Madhapur, Hyderabad',
      format: 'IMAX Laser • Dolby Atmos',
      distance: '2.8 km',
      times: ['10:45 AM', '02:30 PM', '06:45 PM', '10:15 PM'],
      execPrice: 290,
      vipPrice: 500,
    },
    {
      id: 'th-13',
      name: 'Cinephilic GVK One Luxe',
      location: 'Road No 1, Banjara Hills, Hyderabad',
      format: '4DX • Dolby 7.1',
      distance: '5.2 km',
      times: ['11:30 AM', '03:15 PM', '07:45 PM', '11:00 PM'],
      execPrice: 310,
      vipPrice: 530,
    },
  ],
  Pune: [
    {
      id: 'th-14',
      name: 'Cinephilic Phoenix Marketcity',
      location: 'Viman Nagar, Nagar Road, Pune',
      format: 'IMAX 3D • Dolby Atmos',
      distance: '2.0 km',
      times: ['10:00 AM', '01:45 PM', '06:30 PM', '09:45 PM'],
      execPrice: 270,
      vipPrice: 470,
    },
    {
      id: 'th-15',
      name: 'Cinephilic Westend Mall Cinema',
      location: 'Aundh, Pune',
      format: '4DX • Dolby 7.1',
      distance: '4.5 km',
      times: ['11:00 AM', '03:00 PM', '07:15 PM', '10:30 PM'],
      execPrice: 280,
      vipPrice: 490,
    },
  ],
};

export const CITIES = Object.keys(CITY_THEATRES);

export const THEATRES_DATA = Object.entries(CITY_THEATRES).flatMap(([city, list]) =>
  list.map((t) => ({ ...t, city }))
);

export function findTheatreById(theatreId) {
  return THEATRES_DATA.find((t) => t.id === theatreId) || THEATRES_DATA[0];
}

export default THEATRES_DATA;
