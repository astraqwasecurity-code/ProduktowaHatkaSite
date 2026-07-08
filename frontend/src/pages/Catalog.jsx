import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";

export default function Catalog() {
  const { categoryId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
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
    if (sort === "name") arr.sort((a, b) => a.name.localeCompare(b.name, "uk"));
    return arr;
  }, [products, sort]);

  const currentCategory = categories.find((c) => c.id === categoryId);

  const doSearch = (e) => {
    e.preventDefault();
    setSearchParams(q.trim() ? { search: q.trim() } : {});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="catalog-page">
      {/* Title */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B5E34] font-bold uppercase tracking-widest mb-2">
          <Link to="/" className="hover:text-[#D9383A]">Головна</Link>
          <span>›</span>
          <Link to="/catalog" className="hover:text-[#D9383A]">Каталог</Link>
          {currentCategory && (<><span>›</span><span>{currentCategory.name}</span></>)}
        </div>
        <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#1E392A]">
          {searchQuery ? `Пошук: "${searchQuery}"` : currentCategory?.name || "Каталог товарів"}
        </h1>
      </div>

      {/* Search & sort */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={doSearch} className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B5E34]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Пошук у каталозі..."
            className="w-full pl-11 pr-10 py-3 bg-white border border-[#E7E0D0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30"
            data-testid="catalog-search-input"
          />
          {q && (
            <button type="button" onClick={() => { setQ(""); setSearchParams({}); }} className="absolute right-3 top-1/2 -translate-y-1/2 p-1" data-testid="catalog-search-clear">
              <X className="w-4 h-4 text-[#64748B]" />
            </button>
          )}
        </form>
        <div className="flex gap-2">
          <button
            onClick={() => setPromoOnly((v) => !v)}
            className={`px-4 py-3 rounded-xl font-bold text-sm border-2 transition-colors ${promoOnly ? "bg-[#D9383A] text-white border-[#D9383A]" : "bg-white text-[#1E392A] border-[#E7E0D0]"}`}
            data-testid="filter-promo-only"
          >
            Тільки акції
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-3 rounded-xl border-2 border-[#E7E0D0] bg-white font-semibold text-sm"
            data-testid="catalog-sort"
          >
            <option value="default">Сортування</option>
            <option value="price_asc">Ціна ↑</option>
            <option value="price_desc">Ціна ↓</option>
            <option value="name">Назва А-Я</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px,1fr] gap-6">
        {/* Sidebar categories */}
        <aside className="lg:sticky lg:top-32 self-start">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B5E34] mb-3">
            <SlidersHorizontal className="w-4 h-4" /> Категорії
          </p>
          <div className="flex lg:flex-col gap-2 scroll-x lg:overflow-visible">
            <Link
              to="/catalog"
              className={`shrink-0 px-4 py-2.5 rounded-xl font-semibold text-sm border-2 transition-colors ${!categoryId ? "bg-[#2A4D3E] text-white border-[#2A4D3E]" : "bg-white text-[#1E392A] border-[#E7E0D0] hover:border-[#2A4D3E]"}`}
              data-testid="cat-all"
            >
              Усі товари
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/catalog/${c.id}`}
                className={`shrink-0 px-4 py-2.5 rounded-xl font-semibold text-sm border-2 transition-colors text-left ${categoryId === c.id ? "bg-[#2A4D3E] text-white border-[#2A4D3E]" : "bg-white text-[#1E392A] border-[#E7E0D0] hover:border-[#2A4D3E]"}`}
                data-testid={`cat-${c.id}`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </aside>

        {/* Products */}
        <div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-[#E7E0D0] aspect-[3/4] animate-pulse" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="bg-white border border-[#E7E0D0] rounded-2xl p-12 text-center">
              <p className="font-display font-bold text-xl text-[#1E392A] mb-2">Нічого не знайдено</p>
              <p className="text-[#64748B] text-sm">Спробуйте змінити фільтри або пошуковий запит.</p>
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
