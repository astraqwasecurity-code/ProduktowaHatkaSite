import { useState } from "react";
import { MapPin, X, LocateFixed, Check, Search } from "lucide-react";
import { toast } from "sonner";
import { useCity } from "@/context/CityContext";
import { useLang } from "@/context/LanguageContext";

export default function CityPicker() {
  const { city, setCity, detectByGeo, detecting, pickerOpen, setPickerOpen, cities } = useCity();
  const { t, lang } = useLang();
  const [query, setQuery] = useState("");

  if (!pickerOpen) return null;

  const filtered = cities.filter((c) => {
    const label = (lang === "en" ? c.name_en : c.name).toLowerCase();
    return label.includes(query.toLowerCase());
  });

  const onAutoDetect = async () => {
    try {
      const { city: detected, distanceKm } = await detectByGeo();
      toast.success(t("city.detected"), {
        description: `${lang === "en" ? detected.name_en : detected.name} (~${Math.round(distanceKm)} ${lang === "en" ? "km" : "км"})`,
      });
      setPickerOpen(false);
    } catch (e) {
      toast.error(t("city.detectError"));
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" data-testid="city-picker">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setPickerOpen(false)} />
      <div className="relative w-full max-w-md hatka-surface rounded-2xl shadow-2xl overflow-hidden animate-fade-up max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b hatka-border shrink-0">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#D9383A]" />
            <h2 className="font-display font-black text-lg hatka-text">{t("city.title")}</h2>
          </div>
          <button onClick={() => setPickerOpen(false)} className="p-2 hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] rounded-lg" data-testid="city-picker-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <p className="text-sm hatka-body">{t("city.desc")}</p>

          <button
            onClick={onAutoDetect}
            disabled={detecting}
            className="w-full flex items-center justify-center gap-2 bg-[#2A4D3E] hover:bg-[#1E392A] dark:bg-[#4faa82] dark:hover:bg-[#3f9a72] dark:text-[#0E1712] disabled:opacity-70 text-white py-3 rounded-xl font-bold transition-colors"
            data-testid="city-auto-detect"
          >
            <LocateFixed className={`w-4 h-4 ${detecting ? "animate-pulse" : ""}`} />
            {detecting ? t("city.detecting") : t("city.autoDetect")}
          </button>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 hatka-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("city.searchPlaceholder")}
              className="w-full pl-10 pr-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30"
              data-testid="city-search-input"
            />
          </div>

          <div className="max-h-72 overflow-y-auto -mx-1 pr-1">
            {filtered.length === 0 ? (
              <p className="text-center hatka-muted text-sm py-6">{t("city.notFound")}</p>
            ) : (
              filtered.map((c) => {
                const active = c.id === city.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      setCity(c.id);
                      toast.success(t("city.selected"), { description: lang === "en" ? c.name_en : c.name });
                      setPickerOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors ${active ? "bg-[#F7F1E4] dark:bg-[#22322A]" : "hover:bg-[#F7F1E4] dark:hover:bg-[#22322A]"}`}
                    data-testid={`city-option-${c.id}`}
                  >
                    <span className="font-semibold hatka-text">
                      {lang === "en" ? c.name_en : c.name}
                      {c.hasStores && (
                        <span className="ml-2 pill bg-[#E9C46A] text-[#1E392A] text-[10px]">
                          {t("city.hasStores")}
                        </span>
                      )}
                    </span>
                    {active && <Check className="w-4 h-4 text-[#2A4D3E] dark:text-[#4faa82]" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
