import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBasket, Menu, Search, Phone, X, ChevronDown, Sun, Moon, Globe, MapPin, Check } from "lucide-react";
import { BRAND } from "@/constants/brand";
import { useCart } from "@/context/CartContext";
import { useLang, localized } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useCity } from "@/context/CityContext";
import { api } from "@/lib/api";

export default function Header() {
  const { count, setOpen } = useCart();
  const { t, lang, toggle: toggleLang } = useLang();
  const { theme, toggle: toggleTheme } = useTheme();
  const { city, cities, setCity, setPickerOpen } = useCity();
  const [cityCompactOpen, setCityCompactOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/categories").then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const doSearch = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/catalog?search=${encodeURIComponent(q.trim())}`);
  };

  const navLinks = [
    { to: "/", label: t("nav.home"), key: "home" },
    { to: "/catalog", label: t("nav.catalog"), key: "catalog" },
    { to: "/promotions", label: t("nav.promotions"), key: "promotions" },
    { to: "/stores", label: t("nav.stores"), key: "stores" },
  ];

  return (
    <>
      {/* Demo banner */}
      <div
        className="w-full bg-[#1E392A] dark:bg-[#0E1712] text-[#FDFBF7] text-xs sm:text-sm py-2 px-4 text-center font-medium"
        data-testid="demo-banner"
      >
        <span className="pill bg-[#E9C46A] text-[#1E392A] mr-2">DEMO</span>
        {t("header.demoBanner")}
      </div>

      {/* City-not-served banner */}
      {!city.hasStores && (
        <div className="w-full bg-[#E9C46A] text-[#1E392A] text-xs sm:text-sm py-1.5 px-4 text-center font-semibold" data-testid="city-notice">
          <MapPin className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
          {t("city.deliveryFromSumy")}
        </div>
      )}

      <header className="header-glass sticky top-0 z-50" data-testid="site-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 py-3">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0" data-testid="header-logo-link">
              <img
                src={BRAND.logo}
                alt="Продуктова Хатка"
                className="h-14 w-14 sm:h-16 sm:w-16 object-contain drop-shadow-sm"
              />
              <div className="flex flex-col leading-tight">
                <div className="hidden sm:block">
                  <span className="font-display font-black text-[#D9383A] text-lg tracking-tight block">
                    {lang === "en" ? "Produktova" : "Продуктова"}
                  </span>
                  <span className="font-display font-black text-[#D9383A] text-lg tracking-tight block -mt-1">
                    {lang === "en" ? "Khatka" : "Хатка"}
                  </span>
                </div>
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCityCompactOpen((v) => !v); }}
                  className="hidden sm:inline-flex items-center gap-1 mt-1 text-[10px] uppercase tracking-widest font-bold hatka-muted hover:text-[#D9383A] transition-colors relative"
                  data-testid="header-city-button"
                >
                  <MapPin className="w-3 h-3" />
                  {lang === "en" ? city.name_en : city.name}
                  <ChevronDown className={`w-3 h-3 transition-transform ${cityCompactOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Compact city dropdown */}
                {cityCompactOpen && (
                  <>
                    <div className="fixed inset-0 z-[45]" onClick={() => setCityCompactOpen(false)} />
                    <div
                      className="hidden sm:block absolute top-[70px] left-16 z-[46] w-56 hatka-surface rounded-xl shadow-2xl border hatka-border overflow-hidden animate-fade-up"
                      onClick={(e) => e.stopPropagation()}
                      data-testid="city-compact-dropdown"
                    >
                      <div className="px-3 py-2 border-b hatka-border">
                        <p className="text-[10px] uppercase tracking-widest hatka-muted font-bold">{t("city.yourCity")}</p>
                      </div>
                      <div className="max-h-64 overflow-y-auto py-1">
                        {cities.slice(0, 6).map((c) => {
                          const active = c.id === city.id;
                          return (
                            <button
                              key={c.id}
                              onClick={() => {
                                setCity(c.id);
                                setCityCompactOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-3 py-2 text-left text-sm font-semibold ${active ? "bg-[#F7F1E4] dark:bg-[#22322A] text-[#D9383A]" : "hatka-text hover:bg-[#F7F1E4] dark:hover:bg-[#22322A]"}`}
                              data-testid={`compact-city-${c.id}`}
                            >
                              <span className="flex items-center gap-2">
                                {lang === "en" ? c.name_en : c.name}
                                {c.hasStores && <span className="w-1.5 h-1.5 rounded-full bg-[#E9C46A]" />}
                              </span>
                              {active && <Check className="w-3.5 h-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        onClick={() => { setCityCompactOpen(false); setPickerOpen(true); }}
                        className="w-full px-3 py-2.5 text-xs font-bold border-t hatka-border hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] text-[#D9383A] uppercase tracking-widest"
                        data-testid="city-compact-more"
                      >
                        {t("city.moreOptions")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </Link>

            {/* Catalog + Search (desktop) */}
            <div className="hidden lg:flex items-center gap-3 flex-1 max-w-3xl">
              <button
                onClick={() => setCatOpen((v) => !v)}
                className="inline-flex items-center gap-2 bg-[#2A4D3E] hover:bg-[#1E392A] dark:bg-[#4faa82] dark:hover:bg-[#3f9a72] dark:text-[#0E1712] text-[#FDFBF7] px-5 py-3 rounded-xl font-bold transition-colors"
                data-testid="catalog-menu-button"
              >
                <Menu className="w-5 h-5" />
                {t("header.catalogButton")}
                <ChevronDown className={`w-4 h-4 transition-transform ${catOpen ? "rotate-180" : ""}`} />
              </button>

              <form onSubmit={doSearch} className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B5E34] dark:text-[#B57E4D]" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t("header.searchPlaceholder")}
                  className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#1B2A22] hatka-text border hatka-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30 focus:border-[#2A4D3E]"
                  data-testid="header-search-input"
                />
              </form>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Language toggle */}
              <button
                onClick={toggleLang}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl hatka-surface hatka-border border hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] font-bold text-xs uppercase tracking-widest"
                data-testid="lang-toggle"
                title={t("settings.language")}
              >
                <Globe className="w-4 h-4" />
                <span>{lang === "uk" ? "UA" : "EN"}</span>
              </button>

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl hatka-surface hatka-border border hover:bg-[#F7F1E4] dark:hover:bg-[#22322A]"
                data-testid="theme-toggle"
                title={t("settings.theme")}
                aria-label={t("settings.theme")}
              >
                {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>

              <a
                href={`tel:${BRAND.hotline}`}
                className="hidden md:flex items-center gap-2 hover:text-[#D9383A] transition-colors ml-1"
                data-testid="header-hotline"
              >
                <div className="w-9 h-9 rounded-full bg-[#D9383A] text-white grid place-items-center">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-xs hatka-muted font-medium">{t("header.hotline")}</span>
                  <span className="font-bold text-sm hatka-text">{BRAND.hotlineDisplay}</span>
                </div>
              </a>

              <button
                onClick={() => setOpen(true)}
                className="relative bg-[#E9C46A] hover:bg-[#D4A373] text-[#1E392A] p-3 rounded-xl transition-colors"
                data-testid="header-cart-button"
                aria-label={t("header.cart")}
              >
                <ShoppingBasket className="w-5 h-5" />
                {count > 0 && (
                  <span
                    className="absolute -top-1 -right-1 bg-[#D9383A] text-white text-xs font-bold rounded-full min-w-[20px] h-5 grid place-items-center px-1"
                    data-testid="cart-badge"
                  >
                    {count}
                  </span>
                )}
              </button>

              <button
                onClick={() => setMenuOpen(true)}
                className="lg:hidden p-3 rounded-xl bg-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] text-white"
                aria-label={t("header.menu")}
                data-testid="mobile-menu-button"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Desktop nav row */}
          <nav className="hidden lg:flex items-center gap-1 pb-3">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                    isActive
                      ? "bg-[#2A4D3E] text-[#FDFBF7] dark:bg-[#4faa82] dark:text-[#0E1712]"
                      : "hatka-text hover:bg-[#F7F1E4] dark:hover:bg-[#22322A]"
                  }`
                }
                data-testid={`nav-${l.key}`}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Categories dropdown (desktop) — WITH IMAGES */}
        {catOpen && (
          <div
            className="hidden lg:block absolute left-0 right-0 top-full hatka-surface hatka-border border-t shadow-xl"
            data-testid="catalog-dropdown"
          >
            <div className="max-w-7xl mx-auto px-8 py-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/catalog/${c.id}`}
                  onClick={() => setCatOpen(false)}
                  className="group flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] transition-colors border hatka-border"
                  data-testid={`catalog-dropdown-item-${c.id}`}
                >
                  <div
                    className="w-12 h-12 rounded-lg overflow-hidden shrink-0"
                    style={{ background: c.color + "40" }}
                  >
                    {c.image && (
                      <img src={c.image} alt="" className="w-full h-full object-cover" loading="lazy" />
                    )}
                  </div>
                  <span className="font-semibold text-sm hatka-text group-hover:text-[#D9383A] leading-tight">
                    {localized(c, lang)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/40"
          onClick={() => setMenuOpen(false)}
          data-testid="mobile-menu-overlay"
        >
          <div
            className="absolute right-0 top-0 h-full w-[85vw] max-w-sm hatka-surface shadow-2xl p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <span className="font-display font-black text-[#D9383A] text-xl">
                {t("header.menu").toUpperCase()}
              </span>
              <button onClick={() => setMenuOpen(false)} className="p-2" data-testid="mobile-menu-close">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lang + Theme toggles */}
            <div className="flex gap-2 mb-3">
              <button
                onClick={toggleLang}
                className="flex-1 py-2 rounded-lg border hatka-border font-bold text-xs uppercase tracking-widest inline-flex items-center justify-center gap-1"
                data-testid="mobile-lang-toggle"
              >
                <Globe className="w-4 h-4" /> {lang === "uk" ? "UA" : "EN"}
              </button>
              <button
                onClick={toggleTheme}
                className="flex-1 py-2 rounded-lg border hatka-border font-bold text-xs uppercase tracking-widest inline-flex items-center justify-center gap-1"
                data-testid="mobile-theme-toggle"
              >
                {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                {theme === "light" ? t("settings.dark") : t("settings.light")}
              </button>
            </div>

            {/* City button */}
            <button
              onClick={() => { setPickerOpen(true); setMenuOpen(false); }}
              className="w-full mb-4 flex items-center justify-between px-3 py-2.5 rounded-lg border hatka-border font-semibold text-sm hatka-text"
              data-testid="mobile-city-button"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D9383A]" />
                <span className="text-[10px] uppercase tracking-widest hatka-muted">{t("city.yourCity")}:</span>
                <span>{lang === "en" ? city.name_en : city.name}</span>
              </span>
              <ChevronDown className="w-4 h-4" />
            </button>

            <form onSubmit={doSearch} className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B5E34]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("common.search")}
                className="w-full pl-10 pr-3 py-2 bg-white dark:bg-[#1B2A22] hatka-text border hatka-border rounded-lg"
                data-testid="mobile-search-input"
              />
            </form>
            <nav className="flex flex-col gap-1 mb-6">
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 rounded-lg hatka-surface border hatka-border font-bold hatka-text"
                  data-testid={`mobile-nav-${l.key}`}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div>
              <p className="text-xs uppercase tracking-widest text-[#8B5E34] font-bold mb-2">
                {t("header.categories")}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    to={`/catalog/${c.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] border hatka-border"
                    data-testid={`mobile-cat-${c.id}`}
                  >
                    {c.image && <img src={c.image} alt="" className="w-8 h-8 rounded object-cover" />}
                    <span className="text-xs font-semibold hatka-text leading-tight">
                      {localized(c, lang)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            <a
              href={`tel:${BRAND.hotline}`}
              className="mt-6 flex items-center justify-center gap-2 bg-[#D9383A] text-white py-3 rounded-xl font-bold"
              data-testid="mobile-hotline"
            >
              <Phone className="w-4 h-4" />
              {BRAND.hotlineDisplay}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
