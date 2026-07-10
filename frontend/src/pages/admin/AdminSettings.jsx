import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { api } from "@/lib/api";

export default function AdminSettings() {
  const [s, setS] = useState(null);

  useEffect(() => {
    api.get("/settings/store").then((r) => setS(r.data)).catch(() => {});
  }, []);

  if (!s) return <p className="hatka-muted">Завантаження...</p>;

  const save = async () => {
    try {
      await api.put("/admin/settings/store", s, { withCredentials: true });
      toast.success("Налаштування збережено");
    } catch { toast.error("Помилка"); }
  };

  return (
    <div className="space-y-6 max-w-3xl" data-testid="admin-settings-page">
      <div>
        <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Магазин</p>
        <h1 className="font-display font-black text-3xl">Налаштування магазину</h1>
      </div>

      <div className="hatka-surface rounded-2xl border hatka-border p-5 grid sm:grid-cols-2 gap-4">
        <F label="Назва магазину" value={s.shop_name} onChange={(v) => setS({ ...s, shop_name: v })} tid="s-name" />
        <F label="Телефон" value={s.phone} onChange={(v) => setS({ ...s, phone: v })} tid="s-phone" />
        <F label="Адреса" value={s.address} onChange={(v) => setS({ ...s, address: v })} tid="s-address" />
        <F label="Графік роботи" value={s.hours} onChange={(v) => setS({ ...s, hours: v })} tid="s-hours" />
        <F label="Мінімальна сума замовлення (₴)" type="number" value={s.min_order} onChange={(v) => setS({ ...s, min_order: parseFloat(v) || 0 })} tid="s-minorder" />
        <F label="Вартість доставки (₴)" type="number" value={s.delivery_cost} onChange={(v) => setS({ ...s, delivery_cost: parseFloat(v) || 0 })} tid="s-delivery" />
        <F label="Безкоштовна доставка від (₴)" type="number" value={s.free_delivery_from} onChange={(v) => setS({ ...s, free_delivery_from: parseFloat(v) || 0 })} tid="s-free" />
        <F label="Райони доставки (через кому)" value={(s.delivery_zones || []).join(", ")} onChange={(v) => setS({ ...s, delivery_zones: v.split(",").map((x) => x.trim()).filter(Boolean) })} tid="s-zones" />
      </div>
      <div className="hatka-surface rounded-2xl border hatka-border p-5 space-y-2">
        <Toggle label="Дозволити самовивіз" value={s.pickup_enabled} onChange={(v) => setS({ ...s, pickup_enabled: v })} tid="s-pickup" />
        <Toggle label="Дозволити доставку" value={s.delivery_enabled} onChange={(v) => setS({ ...s, delivery_enabled: v })} tid="s-delivery-enabled" />
        <Toggle label="Показувати перемикач EN мови" value={s.show_en_language} onChange={(v) => setS({ ...s, show_en_language: v })} tid="s-en" />
      </div>
      <button onClick={save} className="bg-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] text-white px-6 py-3 rounded-xl font-bold inline-flex items-center gap-2" data-testid="s-save">
        <Save className="w-4 h-4" /> Зберегти
      </button>
    </div>
  );
}

function F({ label, value, onChange, tid, type = "text" }) {
  return (
    <label className="text-sm">
      <span className="block text-xs uppercase tracking-widest hatka-muted font-bold mb-1">{label}</span>
      <input type={type} value={value ?? ""} onChange={(e) => onChange(e.target.value)} data-testid={tid} className="w-full px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text" />
    </label>
  );
}
function Toggle({ label, value, onChange, tid }) {
  return (
    <label className="flex items-center gap-2 py-1.5 text-sm font-semibold hatka-text cursor-pointer">
      <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4" data-testid={tid} />
      {label}
    </label>
  );
}
