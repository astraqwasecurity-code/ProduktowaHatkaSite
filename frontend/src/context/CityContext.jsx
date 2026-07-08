import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { CITIES, nearestCity } from "@/constants/cities";

const CityContext = createContext(null);
const STORAGE_KEY = "hatka_city_v1";

export function CityProvider({ children }) {
  const [cityId, setCityId] = useState("sumy");
  const [askedGeo, setAskedGeo] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.cityId) setCityId(parsed.cityId);
      if (parsed?.askedGeo) setAskedGeo(true);
    } else {
      // First-time visitor — open picker after brief delay
      setTimeout(() => setPickerOpen(true), 800);
    }
  }, []);

  const persist = useCallback((id, geoAsked = askedGeo) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ cityId: id, askedGeo: geoAsked }));
  }, [askedGeo]);

  const setCity = useCallback((id) => {
    setCityId(id);
    persist(id, true);
    setAskedGeo(true);
  }, [persist]);

  const detectByGeo = useCallback(() => {
    if (!navigator.geolocation) {
      return Promise.reject(new Error("Geolocation is not supported"));
    }
    setDetecting(true);
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const { city, distanceKm } = nearestCity(latitude, longitude);
          setCityId(city.id);
          persist(city.id, true);
          setAskedGeo(true);
          setDetecting(false);
          resolve({ city, distanceKm });
        },
        (err) => {
          setDetecting(false);
          setAskedGeo(true);
          persist(cityId, true);
          reject(err);
        },
        { timeout: 8000, maximumAge: 3_600_000 }
      );
    });
  }, [cityId, persist]);

  const city = CITIES.find((c) => c.id === cityId) || CITIES[0];

  return (
    <CityContext.Provider
      value={{ city, cityId, setCity, detectByGeo, detecting, pickerOpen, setPickerOpen, cities: CITIES, askedGeo }}
    >
      {children}
    </CityContext.Provider>
  );
}

export const useCity = () => {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error("useCity must be inside CityProvider");
  return ctx;
};
