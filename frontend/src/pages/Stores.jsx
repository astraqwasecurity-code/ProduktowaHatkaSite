import { useEffect, useState } from "react";
import { MapPin, Clock, Phone, Navigation } from "lucide-react";
import { api } from "@/lib/api";
import { BRAND } from "@/constants/brand";
import { useLang, localized } from "@/context/LanguageContext";

export default function Stores() {
  const { t, lang } = useLang();
  const [stores, setStores] = useState([]);

  useEffect(() => {
    api.get("/stores").then((r) => setStores(r.data));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="stores-page">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B5E34] dark:text-[#E9C46A]">{t("stores.badge")}</span>
        <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl hatka-text mt-1">
          {t("stores.title")}
        </h1>
        <p className="hatka-body mt-3 max-w-2xl">{t("stores.desc")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          {stores.map((s) => (
            <div key={s.id} className="hatka-surface rounded-2xl border hatka-border p-6 hover:shadow-[0_20px_40px_rgb(0,0,0,0.06)] transition-shadow" data-testid={`store-card-${s.id}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-display font-bold text-lg hatka-text mb-2">{localized(s, lang)}</h3>
                  <p className="flex items-start gap-2 text-sm hatka-body mb-1.5">
                    <MapPin className="w-4 h-4 text-[#D9383A] shrink-0 mt-0.5" />
                    {lang === "en" && s.address_en ? s.address_en : s.address}
                  </p>
                  <p className="flex items-center gap-2 text-sm hatka-body mb-1.5">
                    <Clock className="w-4 h-4 text-[#2A4D3E] dark:text-[#4faa82]" />
                    {s.hours}
                  </p>
                  <a href={`tel:${s.phone}`} className="flex items-center gap-2 text-sm font-bold hatka-text hover:text-[#D9383A]" data-testid={`store-phone-${s.id}`}>
                    <Phone className="w-4 h-4" />
                    {BRAND.hotlineDisplay}
                  </a>
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`}
                  target="_blank" rel="noreferrer"
                  className="shrink-0 bg-[#2A4D3E] hover:bg-[#1E392A] dark:bg-[#4faa82] dark:hover:bg-[#3f9a72] dark:text-[#0E1712] text-white p-3 rounded-xl inline-flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-widest"
                  data-testid={`store-route-${s.id}`}
                >
                  <Navigation className="w-4 h-4" />
                  {t("stores.route")}
                </a>
              </div>
            </div>
          ))}

          <div className="bg-[#D9383A] text-white rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest opacity-80 font-bold mb-1">{t("stores.hotline")}</p>
              <p className="font-display font-black text-2xl">{BRAND.hotlineDisplay}</p>
              <p className="text-sm opacity-90">{t("stores.daily")} {BRAND.hotlineHours}</p>
            </div>
            <a href={`tel:${BRAND.hotline}`} className="bg-white text-[#D9383A] px-5 py-3 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-[#E9C46A] hover:text-[#1E392A]" data-testid="stores-hotline-call">
              <Phone className="w-4 h-4" /> {t("stores.call")}
            </a>
          </div>
        </div>

        <div className="relative hatka-surface rounded-2xl border hatka-border overflow-hidden min-h-[500px] sticky top-32" data-testid="stores-map">
          <iframe
            title="Мапа магазинів"
            src="https://www.openstreetmap.org/export/embed.html?bbox=34.72,50.87,34.85,50.94&layer=mapnik&marker=50.9077,34.7981"
            className="absolute inset-0 w-full h-full border-0"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}
