export const SHOW_FORMATS = ['2D', '3D', 'IMAX 3D', '4DX'];

export const SHOWTIME_SLOTS = [
  { id: 'st-1', time: '10:30 AM', type: '2D Standard', format: '2D', price: 200, status: 'available' },
  { id: 'st-2', time: '01:45 PM', type: 'IMAX 3D', format: 'IMAX 3D', price: 280, status: 'filling_fast' },
  { id: 'st-3', time: '05:15 PM', type: 'Dolby Atmos', format: '3D', price: 250, status: 'available' },
  { id: 'st-4', time: '08:30 PM', type: 'IMAX 3D', format: 'IMAX 3D', price: 290, status: 'available' },
  { id: 'st-5', time: '11:00 PM', type: '4DX Experience', format: '4DX', price: 260, status: 'available' },
];

export const SHOWTIMES = SHOWTIME_SLOTS;

export default SHOWTIME_SLOTS;
