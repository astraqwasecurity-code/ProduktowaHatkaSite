import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBasket, Menu, Search, Phone, X, ChevronDown } from "lucide-react";
import { BRAND } from "@/constants/brand";
import { useCart } from "@/context/CartContext";
import { api } from "@/lib/api";

export default function Header() {
  const { count, setOpen } = useCart();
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

  return (
    <>
      {/* Demo banner */}
      <div
        className="w-full bg-[#1E392A] text-[#FDFBF7] text-xs sm:text-sm py-2 px-4 text-center font-medium"
        data-testid="demo-banner"
      >
        <span className="pill bg-[#E9C46A] text-[#1E392A] mr-2">DEMO</span>
        Це демонстраційний сайт «Продуктова Хатка». Замовлення не обробляються автоматично.
      </div>

      <header className="header-glass sticky top-0 z-50" data-testid="site-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 py-3">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0" data-testid="header-logo-link">
              <img
                src={BRAND.logo}
                alt="Продуктова Хатка"
                className="h-11 w-11 sm:h-12 sm:w-12 object-contain drop-shadow-sm"
              />
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="font-display font-black text-[#D9383A] text-lg tracking-tight">
                  ПРОДУКТОВА
                </span>
                <span className="font-display font-black text-[#D9383A] text-lg tracking-tight -mt-1">
                  ХАТКА
                </span>
              </div>
            </Link>

            {/* Catalog + Search (desktop) */}
            <div className="hidden lg:flex items-center gap-3 flex-1 max-w-3xl">
              <button
                onClick={() => setCatOpen((v) => !v)}
                className="inline-flex items-center gap-2 bg-[#2A4D3E] hover:bg-[#1E392A] text-[#FDFBF7] px-5 py-3 rounded-xl font-bold transition-colors"
                data-testid="catalog-menu-button"
              >
                <Menu className="w-5 h-5" />
                Каталог товарів
                <ChevronDown className={`w-4 h-4 transition-transform ${catOpen ? "rotate-180" : ""}`} />
              </button>

              <form onSubmit={doSearch} className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B5E34]" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Пошук товарів..."
                  className="w-full pl-12 pr-4 py-3 bg-white border border-[#E7E0D0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30 focus:border-[#2A4D3E]"
                  data-testid="header-search-input"
                />
              </form>
            </div>

            {/* Right: hotline + cart */}
            <div className="flex items-center gap-2 sm:gap-3">
              <a
                href={`tel:${BRAND.hotline}`}
                className="hidden md:flex items-center gap-2 text-[#1E392A] hover:text-[#D9383A] transition-colors"
                data-testid="header-hotline"
              >
                <div className="w-9 h-9 rounded-full bg-[#D9383A] text-white grid place-items-center">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-xs text-[#64748B] font-medium">Гаряча лінія</span>
                  <span className="font-bold text-sm">{BRAND.hotlineDisplay}</span>
                </div>
              </a>

              <button
                onClick={() => setOpen(true)}
                className="relative bg-[#E9C46A] hover:bg-[#D4A373] text-[#1E392A] p-3 rounded-xl transition-colors"
                data-testid="header-cart-button"
                aria-label="Кошик"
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
                className="lg:hidden p-3 rounded-xl bg-[#2A4D3E] text-white"
                aria-label="Меню"
                data-testid="mobile-menu-button"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Desktop nav row */}
          <nav className="hidden lg:flex items-center gap-1 pb-3">
            {[
              { to: "/", label: "Головна" },
              { to: "/catalog", label: "Каталог" },
              { to: "/promotions", label: "Акції" },
              { to: "/stores", label: "Магазини" },
            ].map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                    isActive
                      ? "bg-[#2A4D3E] text-[#FDFBF7]"
                      : "text-[#1E392A] hover:bg-[#F7F1E4]"
                  }`
                }
                data-testid={`nav-${l.to.replace("/", "") || "home"}`}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Categories dropdown (desktop) */}
        {catOpen && (
          <div
            className="hidden lg:block absolute left-0 right-0 top-full bg-white border-t border-[#E7E0D0] shadow-xl"
            data-testid="catalog-dropdown"
          >
            <div className="max-w-7xl mx-auto px-8 py-6 grid grid-cols-2 md:grid-cols-3 gap-2">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/catalog/${c.id}`}
                  onClick={() => setCatOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F7F1E4] transition-colors group"
                  data-testid={`catalog-dropdown-item-${c.id}`}
                >
                  <span
                    className="w-10 h-10 rounded-lg grid place-items-center font-bold text-[#1E392A]"
                    style={{ background: c.color + "40" }}
                  >
                    {c.name.charAt(0)}
                  </span>
                  <span className="font-semibold text-[#1E392A] group-hover:text-[#D9383A]">
                    {c.name}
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
            className="absolute right-0 top-0 h-full w-[85vw] max-w-sm bg-[#FDFBF7] shadow-2xl p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <span className="font-display font-black text-[#D9383A] text-xl">МЕНЮ</span>
              <button onClick={() => setMenuOpen(false)} className="p-2" data-testid="mobile-menu-close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={doSearch} className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B5E34]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Пошук..."
                className="w-full pl-10 pr-3 py-2 bg-white border border-[#E7E0D0] rounded-lg"
                data-testid="mobile-search-input"
              />
            </form>
            <nav className="flex flex-col gap-1 mb-6">
              {[
                { to: "/", label: "Головна" },
                { to: "/catalog", label: "Каталог" },
                { to: "/promotions", label: "Акції" },
                { to: "/stores", label: "Магазини" },
              ].map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-3 rounded-lg bg-white border border-[#E7E0D0] font-bold text-[#1E392A]"
                  data-testid={`mobile-nav-${l.to.replace("/", "") || "home"}`}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div>
              <p className="text-xs uppercase tracking-widest text-[#8B5E34] font-bold mb-2">Категорії</p>
              <div className="flex flex-col gap-1">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    to={`/catalog/${c.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 rounded-lg hover:bg-[#F7F1E4] text-sm font-semibold"
                    data-testid={`mobile-cat-${c.id}`}
                  >
                    {c.name}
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
