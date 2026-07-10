import { Link, Route, Routes, NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LayoutDashboard, Package, ClipboardList, Upload, LogOut, Plus, Pencil, Trash2,
  Search, Save, X, Download, CircleCheck, Bell, Settings, Tag, BookOpen, PlayCircle, Home as HomeIcon,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { BRAND } from "@/constants/brand";
import { useEffect, useState } from "react";
import AdminNotifications from "@/pages/admin/AdminNotifications";
import AdminSettings from "@/pages/admin/AdminSettings";
import AdminHomepage from "@/pages/admin/AdminHomepage";
import AdminPromocodes from "@/pages/admin/AdminPromocodes";
import AdminHelp from "@/pages/admin/AdminHelp";
import AdminDemoScenario from "@/pages/admin/AdminDemoScenario";

const ORDER_STATUSES = [
  { v: "new", l: "Новий", color: "#0EA5E9" },
  { v: "accepted", l: "Прийнято", color: "#8B5E34" },
  { v: "preparing", l: "Збирається", color: "#E9C46A" },
  { v: "ready", l: "Готовий", color: "#2A4D3E" },
  { v: "delivered", l: "Доставлений", color: "#22c55e" },
  { v: "cancelled", l: "Скасовано", color: "#D9383A" },
];

// ---------- Layout ----------
function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = [
    { to: "/admin", end: true, icon: LayoutDashboard, label: "Огляд" },
    { to: "/admin/products", icon: Package, label: "Товари" },
    { to: "/admin/orders", icon: ClipboardList, label: "Замовлення" },
    { to: "/admin/promocodes", icon: Tag, label: "Промокоди" },
    { to: "/admin/import", icon: Upload, label: "Імпорт CSV" },
    { to: "/admin/homepage", icon: HomeIcon, label: "Головна" },
    { to: "/admin/settings", icon: Settings, label: "Магазин" },
    { to: "/admin/notifications", icon: Bell, label: "Сповіщення" },
    { to: "/admin/demo", icon: PlayCircle, label: "Демо-сценарій" },
    { to: "/admin/help", icon: BookOpen, label: "Інструкція" },
  ];

  return (
    <div className="min-h-screen flex hatka-text" data-testid="admin-layout">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#1E392A] dark:bg-[#0E1712] text-[#FDFBF7] shrink-0">
        <div className="p-6 border-b border-white/10">
          <Link to="/" className="flex items-center gap-3">
            <img src={BRAND.logo} alt="" className="w-11 h-11 object-contain" />
            <div>
              <p className="font-display font-black text-[#D9383A] text-lg leading-none">Хатка</p>
              <p className="text-[10px] uppercase tracking-widest text-[#E9C46A]">Admin</p>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {items.map((i) => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isActive ? "bg-[#E9C46A] text-[#1E392A]" : "text-white/80 hover:bg-white/10 hover:text-white"
                }`
              }
              data-testid={`admin-nav-${i.to.replace("/admin/", "").replace("/admin", "dashboard")}`}
            >
              <i.icon className="w-4 h-4" />
              {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-2">
          <div className="flex items-center gap-2 px-2">
            {user?.picture && <img src={user.picture} alt="" className="w-8 h-8 rounded-full" />}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-white/60 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={async () => { await logout(); navigate("/admin/login"); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 rounded-lg"
            data-testid="admin-logout"
          >
            <LogOut className="w-4 h-4" /> Вийти
          </button>
        </div>
      </aside>

      <main className="flex-1 bg-[#FDFBF7] dark:bg-[#14201A] min-h-screen">
        <div className="lg:hidden flex items-center justify-between p-4 border-b hatka-border hatka-surface">
          <Link to="/" className="flex items-center gap-2">
            <img src={BRAND.logo} alt="" className="w-9 h-9 object-contain" />
            <span className="font-display font-black text-[#D9383A]">Хатка Admin</span>
          </Link>
          <button onClick={logout} className="text-xs font-bold text-[#D9383A]"><LogOut className="w-4 h-4" /></button>
        </div>
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}

// ---------- Overview ----------
function AdminOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    api.get("/admin/stats", { withCredentials: true }).then((r) => setStats(r.data)).catch(() => {});
    api.get("/admin/orders?limit=5", { withCredentials: true }).then((r) => setRecentOrders(r.data)).catch(() => {});
  }, []);

  const cards = [
    { label: "Товарів", value: stats?.products ?? "—", color: "#2A4D3E" },
    { label: "Категорій", value: stats?.categories ?? "—", color: "#8B5E34" },
    { label: "Замовлень усього", value: stats?.orders ?? "—", color: "#E9C46A" },
    { label: "Нових замовлень", value: stats?.new_orders ?? "—", color: "#D9383A" },
  ];

  return (
    <div className="space-y-6" data-testid="admin-overview">
      <div>
        <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Вітаємо</p>
        <h1 className="font-display font-black text-3xl">{user?.name || "Адмін"}</h1>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="hatka-surface rounded-2xl p-5 border hatka-border">
            <p className="text-xs uppercase tracking-widest hatka-muted font-bold mb-1">{c.label}</p>
            <p className="font-display font-black text-3xl" style={{ color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>
      <div className="hatka-surface rounded-2xl border hatka-border p-5">
        <h2 className="font-display font-bold text-lg mb-3">Останні замовлення</h2>
        {recentOrders.length === 0 ? (
          <p className="hatka-muted text-sm">Замовлень поки немає.</p>
        ) : (
          <ul className="divide-y hatka-border">
            {recentOrders.map((o) => (
              <li key={o.id} className="py-2 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm">{o.customer_name} · {o.phone}</p>
                  <p className="text-xs hatka-muted">{new Date(o.created_at).toLocaleString("uk-UA")} · {o.items.length} поз. · {o.total.toFixed(2)} ₴</p>
                </div>
                <span className="pill" style={{ background: (ORDER_STATUSES.find(s => s.v === o.status)?.color || "#64748B") + "22", color: ORDER_STATUSES.find(s => s.v === o.status)?.color || "#64748B" }}>
                  {ORDER_STATUSES.find(s => s.v === o.status)?.l || o.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------- Products ----------
function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null); // product being edited or 'new'

  const load = () => {
    api.get("/products?limit=500").then((r) => setProducts(r.data));
    api.get("/categories").then((r) => setCategories(r.data));
  };
  useEffect(() => { load(); }, []);

  const filtered = products.filter((p) =>
    !q ||
    p.name.toLowerCase().includes(q.toLowerCase()) ||
    (p.brand || "").toLowerCase().includes(q.toLowerCase())
  );

  const del = async (id) => {
    if (!window.confirm("Видалити товар?")) return;
    await api.delete(`/admin/products/${id}`, { withCredentials: true });
    toast.success("Товар видалено");
    load();
  };

  const toggleAvail = async (p) => {
    const payload = { ...p, available: !p.available };
    delete payload.id;
    delete payload.created_at;
    delete payload.popularity;
    await api.put(`/admin/products/${p.id}`, payload, { withCredentials: true });
    load();
  };

  return (
    <div className="space-y-6" data-testid="admin-products-page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Каталог</p>
          <h1 className="font-display font-black text-3xl">Товари</h1>
        </div>
        <button
          onClick={() => setEditing({ new: true })}
          className="bg-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] hover:bg-[#1E392A] text-white px-4 py-2.5 rounded-xl font-bold inline-flex items-center gap-2"
          data-testid="admin-product-new"
        >
          <Plus className="w-4 h-4" /> Додати товар
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 hatka-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Пошук за назвою або брендом..."
          className="w-full pl-10 pr-4 py-2.5 hatka-surface border hatka-border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30"
          data-testid="admin-products-search" />
      </div>

      <div className="hatka-surface rounded-2xl border hatka-border overflow-hidden">
        <div className="grid grid-cols-[64px,1fr,120px,120px,140px,80px] gap-3 px-4 py-3 border-b hatka-border text-xs font-bold uppercase tracking-widest hatka-muted">
          <span></span>
          <span>Назва / Категорія</span>
          <span>Ціна</span>
          <span>Стара ціна</span>
          <span>Наявність</span>
          <span></span>
        </div>
        <div className="max-h-[65vh] overflow-y-auto">
          {filtered.map((p) => {
            const cat = categories.find((c) => c.id === p.category_id);
            return (
              <div key={p.id} className="grid grid-cols-[64px,1fr,120px,120px,140px,80px] gap-3 px-4 py-3 border-b hatka-border items-center" data-testid={`admin-product-row-${p.id}`}>
                <img src={p.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-[#F7F1E4]" />
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{p.name}</p>
                  <p className="text-xs hatka-muted truncate">{cat?.name || p.category_id} · {p.weight}{p.brand ? ` · ${p.brand}` : ""}</p>
                </div>
                <span className="font-display font-black">{p.price.toFixed(2)} ₴</span>
                <span className="text-sm hatka-muted line-through">{p.old_price ? `${p.old_price.toFixed(2)} ₴` : "—"}</span>
                <button onClick={() => toggleAvail(p)} className={`inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${p.available ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"}`} data-testid={`admin-product-toggle-${p.id}`}>
                  <CircleCheck className="w-3.5 h-3.5" /> {p.available ? "Є" : "Немає"}
                </button>
                <div className="flex items-center gap-1 justify-end">
                  <button onClick={() => setEditing(p)} className="p-2 hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] rounded-lg" data-testid={`admin-product-edit-${p.id}`}>
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => del(p.id)} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/30 text-[#D9383A] rounded-lg" data-testid={`admin-product-delete-${p.id}`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <p className="p-8 text-center hatka-muted">Товарів не знайдено</p>}
        </div>
      </div>

      {editing && (
        <ProductEditor
          product={editing.new ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </div>
  );
}

function ProductEditor({ product, categories, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: product?.name || "",
    name_en: product?.name_en || "",
    category_id: product?.category_id || (categories[0]?.id || ""),
    price: product?.price || 0,
    old_price: product?.old_price || "",
    weight: product?.weight || "",
    description: product?.description || "",
    image: product?.image || "",
    brand: product?.brand || "",
    tags: product?.tags?.join(", ") || "",
    available: product?.available ?? true,
    is_promo: product?.is_promo || false,
    is_new: product?.is_new || false,
    is_hit: product?.is_hit || false,
    promo_start: product?.promo_start || "",
    promo_end: product?.promo_end || "",
  });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        old_price: form.old_price ? parseFloat(form.old_price) : null,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        promo_start: form.promo_start || null,
        promo_end: form.promo_end || null,
        is_promo: !!form.old_price,
      };
      if (product) {
        await api.put(`/admin/products/${product.id}`, payload, { withCredentials: true });
        toast.success("Товар оновлено");
      } else {
        await api.post("/admin/products", payload, { withCredentials: true });
        toast.success("Товар створено");
      }
      onSaved();
    } catch (err) {
      toast.error("Помилка збереження");
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" data-testid="admin-product-editor">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <form onSubmit={submit} className="relative w-full max-w-2xl hatka-surface rounded-2xl shadow-2xl max-h-[92vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b hatka-border">
          <h2 className="font-display font-black text-lg">{product ? "Редагувати товар" : "Новий товар"}</h2>
          <button type="button" onClick={onClose} className="p-2 hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-3 overflow-y-auto">
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Назва *" required value={form.name} onChange={(v) => setForm({ ...form, name: v })} testId="pe-name" />
            <Field label="Назва (EN)" value={form.name_en} onChange={(v) => setForm({ ...form, name_en: v })} testId="pe-name-en" />
            <SelectField label="Категорія *" value={form.category_id} onChange={(v) => setForm({ ...form, category_id: v })} options={categories.map((c) => ({ v: c.id, l: c.name }))} testId="pe-category" />
            <Field label="Бренд" value={form.brand} onChange={(v) => setForm({ ...form, brand: v })} testId="pe-brand" />
            <Field label="Ціна *" required type="number" step="0.01" value={form.price} onChange={(v) => setForm({ ...form, price: v })} testId="pe-price" />
            <Field label="Стара ціна (для акції)" type="number" step="0.01" value={form.old_price} onChange={(v) => setForm({ ...form, old_price: v })} testId="pe-old-price" />
            <Field label="Вага/об'єм" value={form.weight} onChange={(v) => setForm({ ...form, weight: v })} placeholder="500 г, 1 л..." testId="pe-weight" />
            <Field label="Фото URL" value={form.image} onChange={(v) => setForm({ ...form, image: v })} testId="pe-image" />
            <Field label="Початок акції" type="datetime-local" value={form.promo_start?.slice(0, 16) || ""} onChange={(v) => setForm({ ...form, promo_start: v })} testId="pe-promo-start" />
            <Field label="Кінець акції" type="datetime-local" value={form.promo_end?.slice(0, 16) || ""} onChange={(v) => setForm({ ...form, promo_end: v })} testId="pe-promo-end" />
          </div>
          <Field label="Опис" value={form.description} onChange={(v) => setForm({ ...form, description: v })} textarea rows={3} testId="pe-description" />
          <Field label="Теги (через кому)" value={form.tags} onChange={(v) => setForm({ ...form, tags: v })} placeholder="хіт, ферма, новинка" testId="pe-tags" />
          <div className="flex flex-wrap gap-4">
            <Toggle label="У наявності" value={form.available} onChange={(v) => setForm({ ...form, available: v })} testId="pe-available" />
            <Toggle label="Новинка" value={form.is_new} onChange={(v) => setForm({ ...form, is_new: v })} testId="pe-is-new" />
            <Toggle label="Популярне" value={form.is_hit} onChange={(v) => setForm({ ...form, is_hit: v })} testId="pe-is-hit" />
          </div>
        </div>
        <div className="p-5 border-t hatka-border flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl border hatka-border font-bold text-sm">Скасувати</button>
          <button type="submit" disabled={saving} className="px-4 py-2.5 rounded-xl bg-[#2A4D3E] text-white dark:bg-[#4faa82] dark:text-[#0E1712] font-bold text-sm inline-flex items-center gap-2 disabled:opacity-60" data-testid="pe-save">
            <Save className="w-4 h-4" /> {saving ? "Збереження..." : "Зберегти"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, testId, textarea, ...props }) {
  return (
    <label className="block text-sm">
      <span className="block text-xs uppercase tracking-widest hatka-muted font-bold mb-1">{label}</span>
      {textarea ? (
        <textarea data-testid={testId} className="w-full px-3 py-2 border hatka-border rounded-lg bg-transparent hatka-text focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30" onChange={(e) => props.onChange(e.target.value)} value={props.value} rows={props.rows} placeholder={props.placeholder} />
      ) : (
        <input data-testid={testId} className="w-full px-3 py-2 border hatka-border rounded-lg bg-transparent hatka-text focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30" onChange={(e) => props.onChange(e.target.value)} value={props.value ?? ""} placeholder={props.placeholder} required={props.required} type={props.type} step={props.step} />
      )}
    </label>
  );
}
function SelectField({ label, value, onChange, options, testId }) {
  return (
    <label className="block text-sm">
      <span className="block text-xs uppercase tracking-widest hatka-muted font-bold mb-1">{label}</span>
      <select data-testid={testId} className="w-full px-3 py-2 border hatka-border rounded-lg hatka-surface hatka-text" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (<option key={o.v} value={o.v}>{o.l}</option>))}
      </select>
    </label>
  );
}
function Toggle({ label, value, onChange, testId }) {
  return (
    <button type="button" onClick={() => onChange(!value)} className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border-2 font-semibold text-sm ${value ? "bg-[#E9C46A] border-[#E9C46A] text-[#1E392A]" : "hatka-border hatka-text"}`} data-testid={testId}>
      <span className={`w-3 h-3 rounded-full ${value ? "bg-[#1E392A]" : "bg-slate-300"}`} /> {label}
    </button>
  );
}

// ---------- Orders ----------
function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const load = () => api.get("/admin/orders", { withCredentials: true }).then((r) => setOrders(r.data));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    await api.patch(`/admin/orders/${id}/status`, { status }, { withCredentials: true });
    toast.success("Статус оновлено");
    load();
  };

  const exportCsv = async () => {
    const params = new URLSearchParams();
    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);
    if (filter !== "all") params.set("status", filter);
    const r = await api.get(`/admin/orders/export.csv?${params}`, { withCredentials: true, responseType: "blob" });
    const url = URL.createObjectURL(new Blob([r.data]));
    const a = document.createElement("a"); a.href = url; a.download = `orders_${new Date().toISOString().slice(0,10)}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Експорт готовий");
  };

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-4" data-testid="admin-orders-page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Замовлення</p>
          <h1 className="font-display font-black text-3xl">Список заявок</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 border hatka-border rounded-lg hatka-surface hatka-text text-sm" data-testid="orders-date-from" />
          <span className="hatka-muted">—</span>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 border hatka-border rounded-lg hatka-surface hatka-text text-sm" data-testid="orders-date-to" />
          <button onClick={exportCsv} className="bg-[#E9C46A] text-[#1E392A] px-3 py-2 rounded-lg font-bold text-sm inline-flex items-center gap-1.5" data-testid="orders-export-csv">
            <Download className="w-4 h-4" /> Експорт CSV
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilter("all")} className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 ${filter === "all" ? "bg-[#2A4D3E] text-white border-[#2A4D3E]" : "hatka-border hatka-text"}`} data-testid="admin-order-filter-all">Усі ({orders.length})</button>
        {ORDER_STATUSES.map((s) => (
          <button key={s.v} onClick={() => setFilter(s.v)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 ${filter === s.v ? "text-white border-transparent" : "hatka-border hatka-text"}`} style={filter === s.v ? { background: s.color } : {}} data-testid={`admin-order-filter-${s.v}`}>
            {s.l} ({orders.filter((o) => o.status === s.v).length})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((o) => (
          <details key={o.id} className="hatka-surface rounded-2xl border hatka-border overflow-hidden" data-testid={`admin-order-${o.id}`}>
            <summary className="cursor-pointer list-none px-5 py-4 flex flex-wrap items-center gap-3">
              <span className="pill" style={{ background: (ORDER_STATUSES.find(s => s.v === o.status)?.color || "#64748B") + "22", color: ORDER_STATUSES.find(s => s.v === o.status)?.color || "#64748B" }}>
                {ORDER_STATUSES.find(s => s.v === o.status)?.l || o.status}
              </span>
              <span className="font-bold">{o.customer_name}</span>
              <span className="hatka-muted text-sm">{o.phone}</span>
              <span className="ml-auto font-display font-black">{o.total.toFixed(2)} ₴</span>
              <span className="text-xs hatka-muted">{new Date(o.created_at).toLocaleString("uk-UA")}</span>
            </summary>
            <div className="px-5 py-4 border-t hatka-border">
              <div className="grid sm:grid-cols-2 gap-4 mb-4 text-sm">
                <p><b>Тип:</b> {o.delivery_type === "pickup" ? "Самовивіз" : "Доставка"}</p>
                <p><b>Оплата:</b> {o.payment_method === "cash" ? "Готівка" : o.payment_method === "card_on_delivery" ? "Картка при отриманні" : "Онлайн"} · {o.payment_status}</p>
                {o.address && <p><b>Адреса:</b> {o.address}</p>}
                {o.store_id && <p><b>Магазин:</b> {o.store_id}</p>}
                <p><b>Час:</b> {o.preferred_time || "—"}</p>
                <p><b>Зв'язок:</b> {o.contact_method}</p>
                {o.comment && <p className="sm:col-span-2"><b>Коментар:</b> {o.comment}</p>}
              </div>
              <ul className="mb-4 text-sm divide-y hatka-border">
                {o.items.map((i, idx) => (
                  <li key={idx} className="py-1.5 flex items-center justify-between gap-2">
                    <span>{i.name} · {i.weight}</span>
                    <span className="hatka-muted">{i.quantity} × {i.price.toFixed(2)} = <b className="hatka-text">{(i.quantity * i.price).toFixed(2)} ₴</b></span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                {ORDER_STATUSES.map((s) => (
                  <button key={s.v} onClick={() => setStatus(o.id, s.v)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 ${o.status === s.v ? "text-white border-transparent" : "hatka-border hatka-text hover:bg-[#F7F1E4] dark:hover:bg-[#22322A]"}`} style={o.status === s.v ? { background: s.color } : {}} data-testid={`admin-order-status-${o.id}-${s.v}`}>
                    {s.l}
                  </button>
                ))}
              </div>
            </div>
          </details>
        ))}
        {filtered.length === 0 && <p className="text-center hatka-muted py-8">Замовлень не знайдено</p>}
      </div>
    </div>
  );
}

// ---------- Import ----------
function AdminImport() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [uploading, setUploading] = useState(false);

  const submit = async () => {
    if (!file) return;
    setUploading(true); setResult(null);
    try {
      const fd = new FormData(); fd.append("file", file);
      const r = await api.post("/admin/products/import", fd, { withCredentials: true, headers: { "Content-Type": "multipart/form-data" } });
      setResult(r.data);
      toast.success(`Створено: ${r.data.created}, оновлено: ${r.data.updated}`);
    } catch (e) {
      toast.error("Помилка імпорту");
    } finally { setUploading(false); }
  };

  const downloadTemplate = async () => {
    const r = await api.get("/admin/import/template", { withCredentials: true, responseType: "blob" });
    const url = URL.createObjectURL(new Blob([r.data]));
    const a = document.createElement("a"); a.href = url; a.download = "hatka_products_template.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5" data-testid="admin-import-page">
      <div>
        <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Імпорт</p>
        <h1 className="font-display font-black text-3xl">Завантаження товарів з CSV</h1>
      </div>
      <div className="hatka-surface rounded-2xl border hatka-border p-6 space-y-4">
        <p className="text-sm hatka-body">
          Формат: <code className="text-xs bg-[#F7F1E4] dark:bg-[#22322A] px-1.5 py-0.5 rounded">Назва,Категорія,Ціна,Стара ціна,Наявність,Опис,Фото URL,Вага,Бренд</code>
          — товари з існуючою назвою будуть оновлені, нові — створені. Категорія — slug (напр. <code className="text-xs bg-[#F7F1E4] dark:bg-[#22322A] px-1.5 py-0.5 rounded">bakery</code>, <code className="text-xs bg-[#F7F1E4] dark:bg-[#22322A] px-1.5 py-0.5 rounded">dairy</code>).
        </p>
        <button onClick={downloadTemplate} className="inline-flex items-center gap-2 text-sm font-bold text-[#D9383A] hover:underline" data-testid="admin-import-template">
          <Download className="w-4 h-4" /> Завантажити шаблон CSV
        </button>
        <div className="border-2 border-dashed hatka-border rounded-xl p-6 text-center">
          <input id="csv-file" type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} className="hidden" data-testid="admin-import-file" />
          <label htmlFor="csv-file" className="cursor-pointer inline-flex flex-col items-center gap-2">
            <Upload className="w-8 h-8 hatka-muted" />
            <span className="font-bold hatka-text">{file ? file.name : "Оберіть CSV файл"}</span>
            <span className="text-xs hatka-muted">натисніть щоб обрати</span>
          </label>
        </div>
        <button onClick={submit} disabled={!file || uploading} className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] text-white font-bold disabled:opacity-60" data-testid="admin-import-submit">
          {uploading ? "Імпорт..." : "Імпортувати"}
        </button>
      </div>
      {result && (
        <div className="hatka-surface rounded-2xl border hatka-border p-6" data-testid="admin-import-result">
          <p className="font-display font-bold text-lg mb-2">Результат</p>
          <p className="text-sm">Створено: <b>{result.created}</b> · Оновлено: <b>{result.updated}</b> · Пропущено: <b>{result.skipped.length}</b></p>
          {result.skipped.length > 0 && (
            <ul className="mt-3 text-xs hatka-muted">
              {result.skipped.map((s, i) => (<li key={i}>Рядок {s.line}: {s.reason}</li>))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

// ---------- Root ----------
export default function AdminApp() {
  return (
    <AdminLayout>
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="promocodes" element={<AdminPromocodes />} />
        <Route path="import" element={<AdminImport />} />
        <Route path="homepage" element={<AdminHomepage />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="demo" element={<AdminDemoScenario />} />
        <Route path="help" element={<AdminHelp />} />
      </Routes>
    </AdminLayout>
  );
}
