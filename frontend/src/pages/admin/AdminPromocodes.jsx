import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Save, X, Copy } from "lucide-react";
import { api } from "@/lib/api";

const empty = { code: "", kind: "percent", value: 10, start_at: "", end_at: "", min_order: 0, usage_limit: 0, active: true };

export default function AdminPromocodes() {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () => api.get("/admin/promocodes", { withCredentials: true }).then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!window.confirm("Видалити промокод?")) return;
    await api.delete(`/admin/promocodes/${id}`, { withCredentials: true });
    toast.success("Видалено"); load();
  };

  return (
    <div className="space-y-4" data-testid="admin-promocodes-page">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest hatka-muted font-bold">Знижки</p>
          <h1 className="font-display font-black text-3xl">Промокоди</h1>
        </div>
        <button onClick={() => setEditing({ ...empty, new: true })} className="bg-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] text-white px-4 py-2.5 rounded-xl font-bold inline-flex items-center gap-2" data-testid="pc-new">
          <Plus className="w-4 h-4" /> Додати
        </button>
      </div>

      <div className="hatka-surface rounded-2xl border hatka-border overflow-hidden">
        <div className="grid grid-cols-[1fr,120px,140px,140px,120px,120px] gap-3 px-4 py-3 border-b hatka-border text-xs font-bold uppercase tracking-widest hatka-muted">
          <span>Код</span><span>Тип</span><span>Дії</span><span>Мін. сума</span><span>Використано</span><span></span>
        </div>
        {list.length === 0 && <p className="p-8 text-center hatka-muted">Промокодів немає</p>}
        {list.map((p) => (
          <div key={p.id} className="grid grid-cols-[1fr,120px,140px,140px,120px,120px] gap-3 px-4 py-3 border-b hatka-border items-center" data-testid={`pc-row-${p.id}`}>
            <div>
              <p className="font-display font-black text-lg">{p.code}</p>
              <p className="text-xs hatka-muted">{p.active ? "✓ Активний" : "✗ Неактивний"}</p>
            </div>
            <span className="font-bold">{p.kind === "percent" ? `${p.value}%` : `${p.value} ₴`}</span>
            <span className="text-xs hatka-muted">{p.end_at ? `до ${p.end_at.slice(0, 10)}` : "без ліміту"}</span>
            <span>{p.min_order > 0 ? `${p.min_order} ₴` : "—"}</span>
            <span className="text-sm">{p.used_count}{p.usage_limit ? ` / ${p.usage_limit}` : ""}</span>
            <div className="flex justify-end gap-1">
              <button onClick={() => { navigator.clipboard.writeText(p.code); toast.success("Скопійовано"); }} className="p-2 hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] rounded-lg"><Copy className="w-4 h-4" /></button>
              <button onClick={() => setEditing(p)} className="p-2 hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] rounded-lg" data-testid={`pc-edit-${p.id}`}>Ред.</button>
              <button onClick={() => del(p.id)} className="p-2 text-[#D9383A] rounded-lg" data-testid={`pc-delete-${p.id}`}><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {editing && <PromocodeEditor promo={editing.new ? null : editing} initial={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </div>
  );
}

function PromocodeEditor({ promo, initial, onClose, onSaved }) {
  const [form, setForm] = useState({ ...empty, ...initial });
  const submit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, value: parseFloat(form.value), min_order: parseFloat(form.min_order) || 0, usage_limit: parseInt(form.usage_limit) || 0, start_at: form.start_at || null, end_at: form.end_at || null };
      delete payload.new; delete payload.id; delete payload.used_count;
      if (promo) await api.put(`/admin/promocodes/${promo.id}`, payload, { withCredentials: true });
      else await api.post("/admin/promocodes", payload, { withCredentials: true });
      toast.success("Збережено"); onSaved();
    } catch (err) { toast.error(err?.response?.data?.detail || "Помилка"); }
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <form onSubmit={submit} className="relative w-full max-w-lg hatka-surface rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b hatka-border">
          <h2 className="font-display font-black text-lg">{promo ? "Редагувати" : "Новий промокод"}</h2>
          <button type="button" onClick={onClose} className="p-2"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-3">
          <Fld label="Код (напр. HATKA10)" value={form.code} onChange={(v) => setForm({ ...form, code: v.toUpperCase() })} tid="pe-code" required />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm"><span className="block text-xs uppercase tracking-widest hatka-muted font-bold mb-1">Тип</span>
              <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className="w-full px-3 py-2 border hatka-border rounded-lg hatka-surface hatka-text" data-testid="pe-kind">
                <option value="percent">Відсоток (%)</option>
                <option value="fixed">Фіксована сума (₴)</option>
              </select>
            </label>
            <Fld label="Значення" type="number" value={form.value} onChange={(v) => setForm({ ...form, value: v })} tid="pe-value" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Fld label="Початок" type="datetime-local" value={form.start_at?.slice(0, 16) || ""} onChange={(v) => setForm({ ...form, start_at: v })} tid="pe-start" />
            <Fld label="Кінець" type="datetime-local" value={form.end_at?.slice(0, 16) || ""} onChange={(v) => setForm({ ...form, end_at: v })} tid="pe-end" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Fld label="Мін. сума замовлення (₴)" type="number" value={form.min_order} onChange={(v) => setForm({ ...form, min_order: v })} tid="pe-min" />
            <Fld label="Ліміт використань (0 = без ліміту)" type="number" value={form.usage_limit} onChange={(v) => setForm({ ...form, usage_limit: v })} tid="pe-limit" />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} data-testid="pe-active" />Активний
          </label>
        </div>
        <div className="p-5 border-t hatka-border flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border hatka-border rounded-xl font-bold text-sm">Скасувати</button>
          <button type="submit" className="px-4 py-2 bg-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] text-white rounded-xl font-bold text-sm inline-flex items-center gap-2" data-testid="pe-save"><Save className="w-4 h-4" /> Зберегти</button>
        </div>
      </form>
    </div>
  );
}

function Fld({ label, value, onChange, tid, type = "text", required }) {
  return (
    <label className="text-sm block">
      <span className="block text-xs uppercase tracking-widest hatka-muted font-bold mb-1">{label}</span>
      <input type={type} value={value ?? ""} onChange={(e) => onChange(e.target.value)} data-testid={tid} required={required} className="w-full px-3 py-2 border hatka-border rounded-lg bg-transparent hatka-text" />
    </label>
  );
}
