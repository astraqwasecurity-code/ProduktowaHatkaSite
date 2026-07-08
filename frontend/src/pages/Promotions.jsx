import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Sparkles, ArrowRight, Clock } from "lucide-react";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import { useLang } from "@/context/LanguageContext";

export default function Promotions() {
  const { t, lang } = useLang();
  const [promotions, setPromotions] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get("/promotions").then((r) => setPromotions(r.data));
    api.get("/products", { params: { promo: true } }).then((r) => setProducts(r.data));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="promotions-page">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B5E34] dark:text-[#E9C46A]">{t("promos.badge")}</span>
        <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl hatka-text mt-1 flex items-center gap-3">
          <Flame className="w-9 h-9 text-[#D9383A]" /> {t("promos.title")}
        </h1>
        <p className="hatka-body mt-3 max-w-2xl">{t("promos.desc")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
        {promotions.map((p, idx) => (
          <div
            key={p.id}
            className={`relative overflow-hidden rounded-2xl text-white p-6 sm:p-8 min-h-[240px] flex flex-col justify-between ${idx === 0 ? "md:col-span-2" : ""}`}
            style={{ backgroundColor: p.color }}
            data-testid={`promo-card-${p.id}`}
          >
            <div className="absolute inset-0 opacity-25" style={{ backgroundImage: `url(${p.image})`, backgroundSize: "cover", backgroundPosition: "center" }} />
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/20 to-transparent" />
            <div className="relative flex-1">
              <div className="flex items-center gap-2 mb-3">
                <span className="pill bg-white text-[#1E392A]">{p.badge}</span>
                <span className="pill bg-black/30 text-white flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {t("promos.until")} {new Date(p.valid_until).toLocaleDateString(lang === "en" ? "en-GB" : "uk-UA")}
                </span>
              </div>
              <p className="text-xs uppercase tracking-widest opacity-80 font-bold mb-1">{p.subtitle}</p>
              <h3 className="font-display font-black text-2xl sm:text-3xl mb-2">{p.title}</h3>
              <p className="text-sm sm:text-base text-white/90 max-w-md leading-relaxed">{p.description}</p>
            </div>
            <Link to="/catalog?promo=true" className="relative w-fit mt-4 inline-flex items-center gap-1 bg-white text-[#1E392A] px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#E9C46A]">
              {t("promos.viewProducts")} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>

      <div className="mb-6 flex items-end justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B5E34] dark:text-[#E9C46A]">{t("promos.onSale")}</span>
          <h2 className="font-display font-black text-2xl sm:text-3xl hatka-text mt-1 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#E9C46A]" /> {t("promos.weeklyPicks")}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
