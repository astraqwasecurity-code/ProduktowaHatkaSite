// Cities where the site can operate. Only Sumy has real stores; others show "delivery from Sumy" info.
export const CITIES = [
  { id: "sumy", name: "Суми", name_en: "Sumy", lat: 50.9077, lng: 34.7981, hasStores: true },
  { id: "kyiv", name: "Київ", name_en: "Kyiv", lat: 50.4501, lng: 30.5234, hasStores: false },
  { id: "kharkiv", name: "Харків", name_en: "Kharkiv", lat: 49.9935, lng: 36.2304, hasStores: false },
  { id: "poltava", name: "Полтава", name_en: "Poltava", lat: 49.5883, lng: 34.5514, hasStores: false },
  { id: "chernihiv", name: "Чернігів", name_en: "Chernihiv", lat: 51.4982, lng: 31.2893, hasStores: false },
  { id: "dnipro", name: "Дніпро", name_en: "Dnipro", lat: 48.4647, lng: 35.0462, hasStores: false },
  { id: "lviv", name: "Львів", name_en: "Lviv", lat: 49.8397, lng: 24.0297, hasStores: false },
  { id: "odesa", name: "Одеса", name_en: "Odesa", lat: 46.4825, lng: 30.7233, hasStores: false },
  { id: "dnipropetrovsk", name: "Дніпропетровськ", name_en: "Dnipropetrovsk", lat: 48.4647, lng: 35.0462, hasStores: false },
  { id: "zaporizhzhia", name: "Запоріжжя", name_en: "Zaporizhzhia", lat: 47.8388, lng: 35.1396, hasStores: false },
  { id: "vinnytsia", name: "Вінниця", name_en: "Vinnytsia", lat: 49.2331, lng: 28.4682, hasStores: false },
  { id: "cherkasy", name: "Черкаси", name_en: "Cherkasy", lat: 49.4444, lng: 32.0598, hasStores: false },
];

// Haversine distance in km
export function distance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestCity(lat, lng) {
  let best = CITIES[0];
  let bestD = Infinity;
  for (const c of CITIES) {
    const d = distance(lat, lng, c.lat, c.lng);
    if (d < bestD) { bestD = d; best = c; }
  }
  return { city: best, distanceKm: bestD };
}
