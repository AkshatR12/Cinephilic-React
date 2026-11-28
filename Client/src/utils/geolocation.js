const THEATRE_CITY_COORDS = {
  'Delhi NCR': { lat: 28.6139, lon: 77.209 },
  Mumbai: { lat: 19.076, lon: 72.8777 },
  Bengaluru: { lat: 12.9716, lon: 77.5946 },
  Chandigarh: { lat: 30.7333, lon: 76.7794 },
  Hyderabad: { lat: 17.385, lon: 78.4867 },
  Pune: { lat: 18.5204, lon: 73.8567 },
};

const CITY_ALIASES = {
  delhi: 'Delhi NCR',
  'new delhi': 'Delhi NCR',
  noida: 'Delhi NCR',
  'greater noida': 'Delhi NCR',
  gurugram: 'Delhi NCR',
  gurgaon: 'Delhi NCR',
  ghaziabad: 'Delhi NCR',
  faridabad: 'Delhi NCR',
  'navi mumbai': 'Mumbai',
  thane: 'Mumbai',
  bangalore: 'Bengaluru',
  mohali: 'Chandigarh',
  panchkula: 'Chandigarh',
  zirakpur: 'Chandigarh',
  secunderabad: 'Hyderabad',
  'pimpri-chinchwad': 'Pune',
  pimpri: 'Pune',
};

export const SUGGESTED_CITIES = [
  'Delhi NCR',
  'New Delhi',
  'Noida',
  'Gurugram',
  'Mumbai',
  'Bengaluru',
  'Chandigarh',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Lucknow',
  'Kochi',
  'Indore',
  'Surat',
  'Bhopal',
  'Nagpur',
  'Patna',
  'Dehradun',
  'Amritsar',
  'Ludhiana',
  'Vadodara',
];

function getBrowserCoords() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('GPS geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }),
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Location permission denied. Please allow GPS access in your browser.'));
        } else if (err.code === err.TIMEOUT) {
          reject(new Error('Location request timed out. Please try again.'));
        } else {
          reject(new Error('Unable to determine your GPS location.'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

async function reverseWithNominatim(lat, lon) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lon)}&addressdetails=1`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Nominatim reverse geocode failed');
  const data = await res.json();
  const addr = data?.address || {};

  const city =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.municipality ||
    addr.state_district ||
    addr.county ||
    '';
  const landmark = addr.neighbourhood || addr.suburb || addr.quarter || addr.hamlet || '';
  const addressParts = [addr.house_number, addr.road, addr.suburb || addr.neighbourhood].filter(
    Boolean
  );

  return {
    latitude: lat,
    longitude: lon,
    city: city.trim(),
    state: (addr.state || '').trim(),
    pincode: (addr.postcode || '').trim(),
    landmark: landmark.trim(),
    addressLine: addressParts.join(', '),
  };
}

async function reverseWithBigDataCloud(lat, lon) {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lon)}&localityLanguage=en`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Reverse geocode failed');
  const data = await res.json();

  return {
    latitude: lat,
    longitude: lon,
    city: (data.city || data.locality || '').trim(),
    state: (data.principalSubdivision || '').trim(),
    pincode: (data.postcode || '').trim(),
    landmark: (data.locality || '').trim(),
    addressLine: [data.locality, data.city].filter(Boolean).join(', '),
  };
}

export async function detectGpsLocation() {
  const { latitude, longitude } = await getBrowserCoords();

  try {
    return await reverseWithNominatim(latitude, longitude);
  } catch {
    return await reverseWithBigDataCloud(latitude, longitude);
  }
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function matchNearestTheatreCity(detectedCity, lat, lon, supportedCities) {
  const lower = (detectedCity || '').trim().toLowerCase();
  if (lower) {
    const direct = supportedCities.find((c) => c.toLowerCase() === lower);
    if (direct) return direct;
    const alias = CITY_ALIASES[lower];
    if (alias && supportedCities.includes(alias)) return alias;
  }

  let bestCity = supportedCities[0] || 'Delhi NCR';
  let bestDist = Infinity;
  for (const city of supportedCities) {
    const coords = THEATRE_CITY_COORDS[city];
    if (!coords) continue;
    const d = haversineKm(lat, lon, coords.lat, coords.lon);
    if (d < bestDist) {
      bestDist = d;
      bestCity = city;
    }
  }
  return bestCity;
}
