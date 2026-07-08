import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import { useLang, localized } from "@/context/LanguageContext";

export default function Catalog() {
  const { categoryId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, lang } = useLang();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("default");
  const [promoOnly, setPromoOnly] = useState(false);

  const searchQuery = searchParams.get("search") || "";
  const [q, setQ] = useState(searchQuery);

  useEffect(() => {
    api.get("/categories").then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (categoryId) params.category = categoryId;
    if (searchQuery) params.search = searchQuery;
    if (promoOnly) params.promo = true;
    api.get("/products", { params }).then((r) => {
      setProducts(r.data);
      setLoading(false);
    });
  }, [categoryId, searchQuery, promoOnly]);

  const sorted = useMemo(() => {
    const arr = [...products];
    if (sort === "price_asc") arr.sort((a, b) => a.price - b.price);
    if (sort === "price_desc") arr.sort((a, b) => b.price - a.price);
    if (sort === "name") arr.sort((a, b) => (localized(a, lang)).localeCompare(localized(b, lang), lang === "en" ? "en" : "uk"));
    return arr;
  }, [products, sort, lang]);

  const currentCategory = categories.find((c) => c.id === categoryId);

  const doSearch = (e) => {
    e.preventDefault();
    setSearchParams(q.trim() ? { search: q.trim() } : {});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="catalog-page">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B5E34] dark:text-[#E9C46A] font-bold uppercase tracking-widest mb-2">
          <Link to="/" className="hover:text-[#D9383A]">{t("catalog.crumb.home")}</Link>
          <span>›</span>
          <Link to="/catalog" className="hover:text-[#D9383A]">{t("catalog.crumb.catalog")}</Link>
          {currentCategory && (<><span>›</span><span>{localized(currentCategory, lang)}</span></>)}
        </div>
        <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl hatka-text">
          {searchQuery ? `${t("catalog.searchResult")} "${searchQuery}"` : (currentCategory ? localized(currentCategory, lang) : t("catalog.title"))}
        </h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={doSearch} className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B5E34] dark:text-[#B57E4D]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("catalog.searchIn")}
            className="w-full pl-11 pr-10 py-3 hatka-surface hatka-text border hatka-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30"
            data-testid="catalog-search-input"
          />
          {q && (
            <button type="button" onClick={() => { setQ(""); setSearchParams({}); }} className="absolute right-3 top-1/2 -translate-y-1/2 p-1" data-testid="catalog-search-clear">
              <X className="w-4 h-4 hatka-muted" />
            </button>
          )}
        </form>
        <div className="flex gap-2">
          <button
            onClick={() => setPromoOnly((v) => !v)}
            className={`px-4 py-3 rounded-xl font-bold text-sm border-2 transition-colors ${promoOnly ? "bg-[#D9383A] text-white border-[#D9383A]" : "hatka-surface hatka-text hatka-border"}`}
            data-testid="filter-promo-only"
          >
            {t("catalog.promoOnly")}
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-3 rounded-xl border-2 hatka-border hatka-surface hatka-text font-semibold text-sm"
            data-testid="catalog-sort"
          >
            <option value="default">{t("catalog.sort")}</option>
            <option value="price_asc">{t("catalog.sort.priceAsc")}</option>
            <option value="price_desc">{t("catalog.sort.priceDesc")}</option>
            <option value="name">{t("catalog.sort.name")}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px,1fr] gap-6">
        {/* Sidebar categories WITH images */}
        <aside className="lg:sticky lg:top-32 self-start">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B5E34] dark:text-[#E9C46A] mb-3">
            <SlidersHorizontal className="w-4 h-4" /> {t("catalog.categories")}
          </p>
          <div className="flex lg:flex-col gap-2 scroll-x lg:overflow-visible">
            <Link
              to="/catalog"
              className={`shrink-0 px-4 py-2.5 rounded-xl font-semibold text-sm border-2 transition-colors ${!categoryId ? "bg-[#2A4D3E] text-white border-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] dark:border-[#4faa82]" : "hatka-surface hatka-text hatka-border hover:border-[#2A4D3E]"}`}
              data-testid="cat-all"
            >
              {t("common.all")}
            </Link>
            {categories.map((c) => {
              const active = categoryId === c.id;
              return (
                <Link
                  key={c.id}
                  to={`/catalog/${c.id}`}
                  className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl font-semibold text-sm border-2 transition-colors text-left ${active ? "bg-[#2A4D3E] text-white border-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] dark:border-[#4faa82]" : "hatka-surface hatka-text hatka-border hover:border-[#2A4D3E]"}`}
                  data-testid={`cat-${c.id}`}
                >
                  {c.image && <img src={c.image} alt="" className="w-8 h-8 rounded object-cover shrink-0" loading="lazy" />}
                  <span className="leading-tight">{localized(c, lang)}</span>
                </Link>
              );
            })}
          </div>
        </aside>

        <div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="hatka-surface rounded-2xl border hatka-border aspect-[3/4] animate-pulse" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="hatka-surface border hatka-border rounded-2xl p-12 text-center">
              <p className="font-display font-bold text-xl hatka-text mb-2">{t("catalog.empty")}</p>
              <p className="hatka-muted text-sm">{t("catalog.emptyHint")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5" data-testid="catalog-grid">
              {sorted.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
