import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { api } from "@/lib/api";
import { useLang, localized } from "@/context/LanguageContext";

export default function SearchInput({
  placeholder,
  initialValue = "",
  variant = "header", // 'header' | 'catalog' | 'mobile'
  onSelectClose,
  onSubmit,
  testIdPrefix = "search",
}) {
  const { t, lang } = useLang();
  const [q, setQ] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => setQ(initialValue), [initialValue]);

  // Debounced fetch of suggestions
  useEffect(() => {
    if (!q || q.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const handle = setTimeout(() => {
      api
        .get("/products", { params: { search: q.trim(), limit: 6 } })
        .then((r) => setSuggestions(r.data.slice(0, 6)))
        .catch(() => setSuggestions([]));
    }, 180);
    return () => clearTimeout(handle);
  }, [q]);

  // Outside click closes suggestions
  useEffect(() => {
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const goToSearch = (query) => {
    if (!query || !query.trim()) return;
    setOpen(false);
    setSuggestions([]);
    setHighlight(-1);
    if (onSubmit) onSubmit(query.trim());
    else navigate(`/catalog?search=${encodeURIComponent(query.trim())}`);
    if (onSelectClose) onSelectClose();
  };

  const goToProduct = (p) => {
    // For demo — navigate to catalog with that product's category filtered by search
    setQ(localized(p, lang));
    goToSearch(localized(p, lang));
  };

  const onKeyDown = (e) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => (h + 1) % suggestions.length); }
    if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => (h - 1 + suggestions.length) % suggestions.length); }
    if (e.key === "Enter" && highlight >= 0) { e.preventDefault(); goToProduct(suggestions[highlight]); }
    if (e.key === "Escape") { setOpen(false); }
  };

  const paddingCls = variant === "header"
    ? "pl-12 pr-10 py-3"
    : variant === "catalog"
    ? "pl-11 pr-10 py-3"
    : "pl-10 pr-8 py-2";

  return (
    <div ref={wrapRef} className="relative w-full" data-testid={`${testIdPrefix}-wrap`}>
      <form onSubmit={(e) => { e.preventDefault(); goToSearch(q); }} className="relative w-full">
        <Search className={`absolute ${variant === "mobile" ? "left-3" : "left-4"} top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B5E34] dark:text-[#B57E4D]`} />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHighlight(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder || t("header.searchPlaceholder")}
          className={`w-full ${paddingCls} hatka-surface hatka-text border hatka-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30 focus:border-[#2A4D3E]`}
          data-testid={`${testIdPrefix}-input`}
          autoComplete="off"
        />
        {q && (
          <button
            type="button"
            onClick={() => { setQ(""); setSuggestions([]); setOpen(false); }}
            className={`absolute ${variant === "mobile" ? "right-2" : "right-3"} top-1/2 -translate-y-1/2 p-1`}
            data-testid={`${testIdPrefix}-clear`}
          >
            <X className="w-4 h-4 hatka-muted" />
          </button>
        )}
      </form>

      {open && suggestions.length > 0 && (
        <div
          className="absolute top-full mt-2 left-0 right-0 z-[55] hatka-surface hatka-border border rounded-xl shadow-2xl overflow-hidden animate-fade-up"
          data-testid={`${testIdPrefix}-suggestions`}
        >
          <div className="max-h-80 overflow-y-auto">
            {suggestions.map((p, idx) => {
              const name = localized(p, lang);
              const desc = localized(p, lang, "description");
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goToProduct(p)}
                  onMouseEnter={() => setHighlight(idx)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${highlight === idx ? "bg-[#F7F1E4] dark:bg-[#22322A]" : "hover:bg-[#F7F1E4] dark:hover:bg-[#22322A]"}`}
                  data-testid={`${testIdPrefix}-suggestion-${p.id}`}
                >
                  <img
                    src={p.image}
                    alt=""
                    className="w-10 h-10 rounded-lg object-cover shrink-0 bg-[#F7F1E4]"
                    loading="lazy"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold hatka-text truncate">{name}</p>
                    <p className="text-xs hatka-muted truncate">{p.weight} · {desc}</p>
                  </div>
                  <span className="text-sm font-display font-black text-[#2A4D3E] dark:text-[#4faa82] shrink-0">
                    {p.price.toFixed(2)} ₴
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => goToSearch(q)}
            className="w-full px-3 py-2.5 text-xs font-bold border-t hatka-border hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] text-[#D9383A] uppercase tracking-widest"
            data-testid={`${testIdPrefix}-see-all`}
          >
            {t("search.seeAll")}
          </button>
        </div>
      )}
    </div>
  );
}
