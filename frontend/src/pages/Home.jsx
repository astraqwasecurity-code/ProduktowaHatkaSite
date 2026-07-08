import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Leaf, Home as HomeIcon, Truck, ShieldCheck, Store, Flame } from "lucide-react";
import { api } from "@/lib/api";
import { BRAND } from "@/constants/brand";
import ProductCard from "@/components/ProductCard";
import { useLang, localized } from "@/context/LanguageContext";
import { useCity } from "@/context/CityContext";

export default function Home() {
  const { t, lang } = useLang();
  const { city } = useCity();
  const [promoProducts, setPromoProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [storesCount, setStoresCount] = useState(0);

  useEffect(() => {
    api.get("/products", { params: { promo: true, limit: 8 } }).then((r) => setPromoProducts(r.data));
    api.get("/categories").then((r) => setCategories(r.data));
    api.get("/promotions").then((r) => setPromotions(r.data));
    api.get("/stores").then((r) => setStoresCount(r.data.length));
  }, []);

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="relative overflow-hidden bg-kraft bg-grain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 grid lg:grid-cols-2 gap-10 items-center">
          <div className="animate-fade-up">
            <span className="pill bg-[#2A4D3E] text-[#E9C46A] mb-4">
              <Leaf className="w-3 h-3" /> {lang === "en" ? `Local shop • ${city.name_en}` : `Локальний магазин • ${city.name}`}
            </span>
            <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl hatka-text leading-[1.05] mb-4">
              {t("home.heroTitle1")}<br />
              <span className="text-[#D9383A]">{t("home.heroTitle2")}</span>
            </h1>
            <p className="text-base sm:text-lg hatka-body max-w-xl mb-8 leading-relaxed">
              {t("home.heroDesc")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/catalog" className="inline-flex items-center gap-2 bg-[#2A4D3E] hover:bg-[#1E392A] dark:bg-[#4faa82] dark:hover:bg-[#3f9a72] dark:text-[#0E1712] text-white px-6 py-3.5 rounded-xl font-bold transition-colors" data-testid="hero-catalog-btn">
                {t("header.catalogButton")} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/promotions" className="inline-flex items-center gap-2 bg-[#D9383A] hover:bg-[#B91C1C] text-white px-6 py-3.5 rounded-xl font-bold transition-colors" data-testid="hero-promo-btn">
                <Flame className="w-4 h-4" /> {t("nav.promotions")}
              </Link>
              <Link to="/stores" className="inline-flex items-center gap-2 bg-[#E9C46A] hover:bg-[#D4A373] text-[#1E392A] px-6 py-3.5 rounded-xl font-bold transition-colors" data-testid="hero-stores-btn">
                <Store className="w-4 h-4" /> {t("nav.stores")}
              </Link>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute -top-6 -right-6 w-72 h-72 bg-[#E9C46A]/40 rounded-full blur-3xl" />
            <div className="absolute -bottom-6 -left-6 w-72 h-72 bg-[#2A4D3E]/20 rounded-full blur-3xl" />
            <div className="relative hatka-surface rounded-3xl shadow-[0_30px_60px_rgba(30,57,42,0.15)] p-8 border hatka-border">
              <img src={BRAND.logo} alt="Продуктова Хатка" className="w-72 h-72 mx-auto object-contain drop-shadow-xl" />
              <p className="text-center font-display font-black text-[#D9383A] text-3xl tracking-tight mt-2">
                {t("app.name")}
              </p>
              <p className="text-center text-sm hatka-muted mt-1 mb-4">{t("home.city")}</p>
              <div className="grid grid-cols-3 gap-3 mt-6 text-center border-t hatka-border pt-6">
                <div>
                  <p className="font-display font-black text-2xl text-[#2A4D3E] dark:text-[#4faa82]">{storesCount || 8}</p>
                  <p className="text-xs hatka-muted font-semibold">{t("home.stat.stores")}</p>
                </div>
                <div>
                  <p className="font-display font-black text-2xl text-[#2A4D3E] dark:text-[#4faa82]">1200+</p>
                  <p className="text-xs hatka-muted font-semibold">{t("home.stat.products")}</p>
                </div>
                <div>
                  <p className="font-display font-black text-2xl text-[#2A4D3E] dark:text-[#4faa82]">8-21</p>
                  <p className="text-xs hatka-muted font-semibold">{t("home.stat.hours")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES with images */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B5E34] dark:text-[#E9C46A]">{t("home.catalogSection")}</span>
            <h2 className="font-display font-black text-2xl sm:text-3xl lg:text-4xl hatka-text mt-1">
              {t("home.chooseCategory")}
            </h2>
          </div>
          <Link to="/catalog" className="hidden sm:inline-flex items-center gap-1 text-sm font-bold text-[#D9383A] hover:underline">
            {t("common.viewAll")} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {categories.map((c, idx) => (
            <Link
              key={c.id}
              to={`/catalog/${c.id}`}
              className={`group relative overflow-hidden rounded-2xl border hatka-border min-h-[160px] hover:-translate-y-1 transition-transform ${idx === 0 ? "md:col-span-2 md:row-span-2 min-h-[280px]" : ""}`}
              data-testid={`category-tile-${c.id}`}
            >
              {c.image && (
                <img
                  src={c.image}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              )}
              <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(30,57,42,0.75) 100%)` }} />
              <div className="relative h-full min-h-[160px] p-4 sm:p-5 flex flex-col justify-between text-white">
                <span className="pill bg-white/20 backdrop-blur-sm text-white w-fit border border-white/30">
                  {t("common.category")}
                </span>
                <div>
                  <h3 className="font-display font-bold text-lg sm:text-xl leading-tight mb-1">
                    {localized(c, lang)}
                  </h3>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PROMO strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {promotions.slice(0, 2).map((p) => (
            <div
              key={p.id}
              className="relative overflow-hidden rounded-2xl p-6 sm:p-8 text-white min-h-[180px] flex flex-col justify-between"
              style={{ backgroundColor: p.color }}
              data-testid={`promo-banner-${p.id}`}
            >
              <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `url(${p.image})`, backgroundSize: "cover", backgroundPosition: "center" }} />
              <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
              <div className="relative">
                <span className="pill bg-white text-[#1E392A] mb-3">{p.badge}</span>
                <h3 className="font-display font-black text-2xl mb-1">{p.title}</h3>
                <p className="text-sm text-white/90 max-w-sm">{p.description}</p>
              </div>
              <Link to="/promotions" className="relative mt-4 inline-flex w-fit items-center gap-1 bg-white text-[#1E392A] px-4 py-2 rounded-lg font-bold text-sm hover:bg-[#E9C46A]">
                {t("home.viewAllPromos")} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* HOT DEALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B5E34] dark:text-[#E9C46A]">{t("home.promoSection")}</span>
            <h2 className="font-display font-black text-2xl sm:text-3xl lg:text-4xl hatka-text mt-1 flex items-center gap-2">
              <Flame className="w-7 h-7 text-[#D9383A]" /> {t("home.hotDeals")}
            </h2>
          </div>
          <Link to="/promotions" className="hidden sm:inline-flex items-center gap-1 text-sm font-bold text-[#D9383A] hover:underline">
            {t("home.viewAllPromos")} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {promoProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* BENEFITS — dark section (works well in both themes) */}
      <section className="bg-[#1E392A] dark:bg-[#0E1712] text-[#FDFBF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="font-display font-black text-2xl sm:text-3xl lg:text-4xl mb-8 text-[#E9C46A]">
            {t("home.whyUs")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Leaf, title: t("home.benefit1.title"), text: t("home.benefit1.text") },
              { icon: HomeIcon, title: t("home.benefit2.title"), text: t("home.benefit2.text") },
              { icon: Truck, title: t("home.benefit3.title"), text: t("home.benefit3.text") },
              { icon: ShieldCheck, title: t("home.benefit4.title"), text: t("home.benefit4.text") },
            ].map((b) => (
              <div key={b.title} className="bg-[#FDFBF7]/5 rounded-2xl p-6 border border-[#FDFBF7]/10">
                <div className="w-11 h-11 rounded-xl bg-[#E9C46A] text-[#1E392A] grid place-items-center mb-4">
                  <b.icon className="w-5 h-5" />
                </div>
                <h4 className="font-display font-bold text-lg mb-2">{b.title}</h4>
                <p className="text-sm text-[#FDFBF7]/70 leading-relaxed">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="relative overflow-hidden rounded-3xl bg-[#E9C46A] bg-grain p-8 sm:p-12 text-center">
          <Sparkles className="w-7 h-7 text-[#D9383A] mx-auto mb-3" />
          <h3 className="font-display font-black text-2xl sm:text-3xl text-[#1E392A] mb-3">
            {t("home.ctaTitle")}
          </h3>
          <p className="text-[#1E392A]/80 max-w-xl mx-auto mb-6">
            {t("home.ctaText")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/catalog" className="bg-[#2A4D3E] hover:bg-[#1E392A] text-white px-6 py-3 rounded-xl font-bold" data-testid="cta-catalog">
              {t("home.ctaCatalog")}
            </Link>
            <a href={`tel:${BRAND.hotline}`} className="bg-[#D9383A] hover:bg-[#B91C1C] text-white px-6 py-3 rounded-xl font-bold" data-testid="cta-call">
              {t("home.ctaCall")}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
