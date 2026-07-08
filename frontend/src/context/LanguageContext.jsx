import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { translations } from "@/i18n/translations";

const LanguageContext = createContext(null);
const STORAGE_KEY = "hatka_lang_v1";

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("uk");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "uk" || saved === "en") setLang(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback(
    (key) => translations[lang]?.[key] ?? translations.uk[key] ?? key,
    [lang]
  );

  const toggle = () => setLang((l) => (l === "uk" ? "en" : "uk"));

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggle, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be inside LanguageProvider");
  return ctx;
};

// Helper: get localized name from an entity with .name/.name_en
export const localized = (entity, lang, field = "name") => {
  if (!entity) return "";
  if (lang === "en" && entity[`${field}_en`]) return entity[`${field}_en`];
  return entity[field];
};
