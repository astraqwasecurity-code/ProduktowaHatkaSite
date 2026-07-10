import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { api } from "@/lib/api";

export default function AdminHomepage() {
  const [h, setH] = useState(null);

  useEffect(() => {
    api.get("/settings/homepage").then((r) => setH(r.data)).catch(() => {});
  }, []);

  if (!h) return <p className="hatka-muted">Завантаження...</p>;

  const save = async () => {
    try {
      await api.put("/admin/settings/homepage", h, { withCredentials: true });
      toast.success("Головна оновлена");
    } catch { toast.error("Помилка"); }
  };

  return (
    <div className="space-y-6 max-w-3xl" data-testid="admin-homepage-page">
      <div>
        <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Контент</p>
        <h1 className="font-display font-black text-3xl">Головна сторінка</h1>
      </div>

      <div className="hatka-surface rounded-2xl border hatka-border p-5 space-y-3">
        <F label="Заголовок героя (1 рядок)" value={h.hero_title} onChange={(v) => setH({ ...h, hero_title: v })} tid="h-title" />
        <F label="Заголовок героя (2 рядок, червоний)" value={h.hero_subtitle} onChange={(v) => setH({ ...h, hero_subtitle: v })} tid="h-subtitle" />
        <F label="Опис під героєм" value={h.hero_description} onChange={(v) => setH({ ...h, hero_description: v })} tid="h-desc" textarea rows={3} />
        <div className="grid sm:grid-cols-2 gap-3">
          <F label="Текст кнопки героя" value={h.hero_button_text} onChange={(v) => setH({ ...h, hero_button_text: v })} tid="h-btn-text" />
          <F label="Посилання кнопки" value={h.hero_button_link} onChange={(v) => setH({ ...h, hero_button_link: v })} tid="h-btn-link" />
        </div>
      </div>

      <div className="hatka-surface rounded-2xl border hatka-border p-5 space-y-3">
        <label className="flex items-center gap-2 text-sm font-semibold hatka-text cursor-pointer">
          <input type="checkbox" checked={h.promo_banner_enabled} onChange={(e) => setH({ ...h, promo_banner_enabled: e.target.checked })} data-testid="h-promo-on" />
          Показувати банер акції
        </label>
        <F label="Текст банера акції" value={h.promo_banner_text} onChange={(v) => setH({ ...h, promo_banner_text: v })} tid="h-promo-text" />
        <F label="Посилання банера" value={h.promo_banner_link} onChange={(v) => setH({ ...h, promo_banner_link: v })} tid="h-promo-link" />
      </div>

      <div className="hatka-surface rounded-2xl border hatka-border p-5 space-y-3">
        <label className="flex items-center gap-2 text-sm font-semibold hatka-text cursor-pointer">
          <input type="checkbox" checked={h.weekly_deals_enabled} onChange={(e) => setH({ ...h, weekly_deals_enabled: e.target.checked })} data-testid="h-weekly-on" />
          Показувати «Акції тижня»
        </label>
        <F label="Заголовок «Акції тижня»" value={h.weekly_deals_title} onChange={(v) => setH({ ...h, weekly_deals_title: v })} tid="h-weekly-title" />
      </div>

      <button onClick={save} className="bg-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] text-white px-6 py-3 rounded-xl font-bold inline-flex items-center gap-2" data-testid="h-save">
        <Save className="w-4 h-4" /> Зберегти
      </button>
    </div>
  );
}
function F({ label, value, onChange, tid, textarea, rows }) {
  return (
    <label className="block text-sm">
      <span className="block text-xs uppercase tracking-widest hatka-muted font-bold mb-1">{label}</span>
      {textarea ? (
        <textarea value={value ?? ""} rows={rows || 2} onChange={(e) => onChange(e.target.value)} data-testid={tid} className="w-full px-3 py-2 border hatka-border rounded-lg bg-transparent hatka-text resize-none" />
      ) : (
        <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} data-testid={tid} className="w-full px-3 py-2 border hatka-border rounded-lg bg-transparent hatka-text" />
      )}
    </label>
  );
}
