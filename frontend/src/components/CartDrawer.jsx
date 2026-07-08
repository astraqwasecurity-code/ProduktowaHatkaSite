import { useEffect, useState } from "react";
import { X, Minus, Plus, ShoppingBasket, Trash2, Copy, Send, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { api } from "@/lib/api";
import { BRAND } from "@/constants/brand";

export default function CartDrawer() {
  const { items, remove, updateQty, clear, total, open, setOpen } = useCart();
  const [stores, setStores] = useState([]);
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    delivery_type: "pickup",
    store_id: "",
    address: "",
    preferred_time: "Якнайшвидше",
    contact_method: "phone",
    comment: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/stores").then((r) => {
      setStores(r.data);
      setForm((f) => ({ ...f, store_id: r.data[0]?.id || "" }));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const orderText = () => {
    const lines = [
      "🛒 ЗАМОВЛЕННЯ — Продуктова Хатка",
      "",
      ...items.map(
        (i) => `• ${i.name} — ${i.quantity} × ${i.price.toFixed(2)} ₴ = ${(i.price * i.quantity).toFixed(2)} ₴`
      ),
      "",
      `Всього: ${total.toFixed(2)} ₴`,
      "",
      `Імʼя: ${form.customer_name}`,
      `Телефон: ${form.phone}`,
      `Тип: ${form.delivery_type === "pickup" ? "Самовивіз" : "Доставка"}`,
      form.delivery_type === "pickup"
        ? `Магазин: ${stores.find((s) => s.id === form.store_id)?.name || ""}`
        : `Адреса: ${form.address}`,
      `Час: ${form.preferred_time}`,
      `Зв'язок: ${form.contact_method}`,
      form.comment ? `Коментар: ${form.comment}` : "",
    ].filter(Boolean);
    return lines.join("\n");
  };

  const validate = () => {
    if (!items.length) { toast.error("Кошик порожній"); return false; }
    if (!form.customer_name.trim()) { toast.error("Вкажіть ім'я"); return false; }
    if (!form.phone.trim()) { toast.error("Вкажіть телефон"); return false; }
    if (form.delivery_type === "delivery" && !form.address.trim()) {
      toast.error("Вкажіть адресу доставки"); return false;
    }
    return true;
  };

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await api.post("/orders", {
        ...form,
        items: items.map(({ product_id, name, price, quantity, weight }) => ({
          product_id, name, price, quantity, weight,
        })),
        total,
      });
      toast.success("Заявку відправлено!", { description: "Ми звʼяжемось з вами найближчим часом." });
      clear();
      setOpen(false);
    } catch (e) {
      toast.error("Помилка відправки", { description: "Спробуйте ще раз або зателефонуйте на гарячу лінію" });
    } finally {
      setSubmitting(false);
    }
  };

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderText());
      toast.success("Замовлення скопійовано");
    } catch {
      toast.error("Не вдалося скопіювати");
    }
  };

  const openViber = () => {
    if (!validate()) return;
    window.location.href = BRAND.viberDeepLink(orderText());
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70]" data-testid="cart-drawer">
      <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <aside className="absolute right-0 top-0 h-full w-full sm:w-[480px] bg-[#FDFBF7] shadow-2xl flex flex-col animate-fade-up">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E7E0D0] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <ShoppingBasket className="w-5 h-5 text-[#2A4D3E]" />
            <h2 className="font-display font-black text-xl text-[#1E392A]">Ваш кошик</h2>
            <span className="pill bg-[#E9C46A] text-[#1E392A]">{items.length}</span>
          </div>
          <button onClick={() => setOpen(false)} className="p-2 hover:bg-[#F7F1E4] rounded-lg" data-testid="cart-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBasket className="w-16 h-16 text-[#E7E0D0] mx-auto mb-3" />
              <p className="text-[#64748B]">Ваш кошик поки порожній.</p>
              <p className="text-sm text-[#64748B]">Оберіть смачненьке з каталогу.</p>
            </div>
          ) : (
            <>
              <ul className="space-y-3 mb-6">
                {items.map((i) => (
                  <li key={i.product_id} className="flex gap-3 p-3 bg-white rounded-xl border border-[#E7E0D0]" data-testid={`cart-item-${i.product_id}`}>
                    <img src={i.image} alt="" className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-[#1E392A] line-clamp-2">{i.name}</p>
                      <p className="text-xs text-[#64748B]">{i.weight}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 bg-[#F7F1E4] rounded-lg">
                          <button onClick={() => updateQty(i.product_id, i.quantity - 1)} className="p-1.5" data-testid={`cart-decrease-${i.product_id}`}>
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-bold w-6 text-center">{i.quantity}</span>
                          <button onClick={() => updateQty(i.product_id, i.quantity + 1)} className="p-1.5" data-testid={`cart-increase-${i.product_id}`}>
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-display font-black text-[#2A4D3E]">
                          {(i.price * i.quantity).toFixed(2)} ₴
                        </span>
                      </div>
                    </div>
                    <button onClick={() => remove(i.product_id)} className="text-[#D9383A] p-1 self-start" data-testid={`cart-remove-${i.product_id}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Checkout form */}
              <div className="space-y-3 bg-white p-4 rounded-xl border border-[#E7E0D0]">
                <h3 className="font-display font-bold text-[#1E392A]">Оформити замовлення</h3>

                <input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  placeholder="Ваше ім'я *" className="w-full px-3 py-2.5 border border-[#E7E0D0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30"
                  data-testid="cart-name-input" />
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Телефон *" type="tel" className="w-full px-3 py-2.5 border border-[#E7E0D0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30"
                  data-testid="cart-phone-input" />

                <div className="grid grid-cols-2 gap-2">
                  {["pickup", "delivery"].map((t) => (
                    <button key={t} onClick={() => setForm({ ...form, delivery_type: t })}
                      className={`py-2.5 rounded-lg font-bold text-sm border-2 transition-colors ${form.delivery_type === t ? "bg-[#2A4D3E] text-white border-[#2A4D3E]" : "bg-white text-[#1E392A] border-[#E7E0D0]"}`}
                      data-testid={`delivery-${t}`}>
                      {t === "pickup" ? "Самовивіз" : "Доставка"}
                    </button>
                  ))}
                </div>

                {form.delivery_type === "pickup" ? (
                  <select value={form.store_id} onChange={(e) => setForm({ ...form, store_id: e.target.value })}
                    className="w-full px-3 py-2.5 border border-[#E7E0D0] rounded-lg bg-white" data-testid="cart-store-select">
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                ) : (
                  <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Адреса доставки" className="w-full px-3 py-2.5 border border-[#E7E0D0] rounded-lg"
                    data-testid="cart-address-input" />
                )}

                <input value={form.preferred_time} onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
                  placeholder="Бажаний час (напр., сьогодні 18:00)" className="w-full px-3 py-2.5 border border-[#E7E0D0] rounded-lg"
                  data-testid="cart-time-input" />

                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#8B5E34] mb-2">Спосіб зв'язку</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { v: "phone", l: "Дзвінок" },
                      { v: "viber", l: "Viber" },
                      { v: "telegram", l: "Telegram" },
                    ].map((c) => (
                      <button key={c.v} onClick={() => setForm({ ...form, contact_method: c.v })}
                        className={`py-2 rounded-lg text-xs font-bold border-2 ${form.contact_method === c.v ? "bg-[#E9C46A] text-[#1E392A] border-[#E9C46A]" : "bg-white text-[#1E392A] border-[#E7E0D0]"}`}
                        data-testid={`contact-${c.v}`}>
                        {c.l}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder="Коментар (необов'язково)" rows={2} className="w-full px-3 py-2.5 border border-[#E7E0D0] rounded-lg resize-none"
                  data-testid="cart-comment-input" />
              </div>
            </>
          )}
        </div>

        {/* Sticky footer */}
        {items.length > 0 && (
          <div className="border-t border-[#E7E0D0] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#64748B] font-semibold">Всього:</span>
              <span className="font-display font-black text-2xl text-[#2A4D3E]" data-testid="cart-total">
                {total.toFixed(2)} ₴
              </span>
            </div>
            <button onClick={submit} disabled={submitting}
              className="w-full bg-[#2A4D3E] hover:bg-[#1E392A] disabled:opacity-60 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
              data-testid="cart-submit-button">
              <Send className="w-4 h-4" />
              {submitting ? "Відправка..." : "Оформити заявку"}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={openViber} className="bg-[#7360F2] hover:bg-[#5f4ce0] text-white py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5" data-testid="cart-viber-button">
                <MessageCircle className="w-4 h-4" /> Viber
              </button>
              <button onClick={copyOrder} className="bg-[#F7F1E4] hover:bg-[#E9C46A] text-[#1E392A] py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5" data-testid="cart-copy-button">
                <Copy className="w-4 h-4" /> Скопіювати
              </button>
            </div>
            <p className="text-[10px] text-center text-[#64748B]">
              {"Гаряча лінія: "}<a href={`tel:${BRAND.hotline}`} className="font-bold text-[#D9383A]">{BRAND.hotlineDisplay}</a>{` (${BRAND.hotlineHours})`}
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
