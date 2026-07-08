import { useEffect, useState } from "react";
import { X, Minus, Plus, ShoppingBasket, Trash2, Copy, Send, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useLang, localized } from "@/context/LanguageContext";
import { api } from "@/lib/api";
import { BRAND } from "@/constants/brand";

export default function CartDrawer() {
  const { items, remove, updateQty, clear, total, open, setOpen } = useCart();
  const { t, lang } = useLang();
  const [stores, setStores] = useState([]);
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    delivery_type: "pickup",
    store_id: "",
    address: "",
    preferred_time: lang === "en" ? "As soon as possible" : "Якнайшвидше",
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
    const heading = lang === "en" ? "🛒 ORDER — Produktova Khatka" : "🛒 ЗАМОВЛЕННЯ — Продуктова Хатка";
    const totalL = lang === "en" ? "Total" : "Всього";
    const nameL = lang === "en" ? "Name" : "Ім'я";
    const phoneL = lang === "en" ? "Phone" : "Телефон";
    const typeL = lang === "en" ? "Type" : "Тип";
    const storeL = lang === "en" ? "Store" : "Магазин";
    const addrL = lang === "en" ? "Address" : "Адреса";
    const timeL = lang === "en" ? "Time" : "Час";
    const contL = lang === "en" ? "Contact" : "Зв'язок";
    const commL = lang === "en" ? "Comment" : "Коментар";

    const lines = [
      heading,
      "",
      ...items.map((i) => `• ${i.name} — ${i.quantity} × ${i.price.toFixed(2)} ₴ = ${(i.price * i.quantity).toFixed(2)} ₴`),
      "",
      `${totalL}: ${total.toFixed(2)} ₴`,
      "",
      `${nameL}: ${form.customer_name}`,
      `${phoneL}: ${form.phone}`,
      `${typeL}: ${form.delivery_type === "pickup" ? t("cart.pickup") : t("cart.delivery")}`,
      form.delivery_type === "pickup"
        ? `${storeL}: ${localized(stores.find((s) => s.id === form.store_id), lang) || ""}`
        : `${addrL}: ${form.address}`,
      `${timeL}: ${form.preferred_time}`,
      `${contL}: ${form.contact_method}`,
      form.comment ? `${commL}: ${form.comment}` : "",
    ].filter(Boolean);
    return lines.join("\n");
  };

  const validate = () => {
    if (!items.length) { toast.error(t("cart.errorEmpty")); return false; }
    if (!form.customer_name.trim()) { toast.error(t("cart.errorName")); return false; }
    if (!form.phone.trim()) { toast.error(t("cart.errorPhone")); return false; }
    if (form.delivery_type === "delivery" && !form.address.trim()) {
      toast.error(t("cart.errorAddress")); return false;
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
      toast.success(t("cart.orderSent"), { description: t("cart.orderSentDesc") });
      clear();
      setOpen(false);
    } catch (e) {
      toast.error(t("cart.orderError"), { description: t("cart.orderErrorDesc") });
    } finally {
      setSubmitting(false);
    }
  };

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderText());
      toast.success(t("cart.copied"));
    } catch {
      toast.error(t("cart.copyError"));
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
      <aside className="absolute right-0 top-0 h-full w-full sm:w-[480px] hatka-surface shadow-2xl flex flex-col animate-fade-up">
        <div className="px-5 py-4 border-b hatka-border flex items-center justify-between hatka-surface">
          <div className="flex items-center gap-2">
            <ShoppingBasket className="w-5 h-5 text-[#2A4D3E] dark:text-[#4faa82]" />
            <h2 className="font-display font-black text-xl hatka-text">{t("cart.title")}</h2>
            <span className="pill bg-[#E9C46A] text-[#1E392A]">{items.length}</span>
          </div>
          <button onClick={() => setOpen(false)} className="p-2 hover:bg-[#F7F1E4] dark:hover:bg-[#22322A] rounded-lg" data-testid="cart-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBasket className="w-16 h-16 hatka-muted mx-auto mb-3" />
              <p className="hatka-muted">{t("cart.empty")}</p>
              <p className="text-sm hatka-muted">{t("cart.emptyHint")}</p>
            </div>
          ) : (
            <>
              <ul className="space-y-3 mb-6">
                {items.map((i) => (
                  <li key={i.product_id} className="flex gap-3 p-3 hatka-surface rounded-xl border hatka-border" data-testid={`cart-item-${i.product_id}`}>
                    <img src={i.image} alt="" className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm hatka-text line-clamp-2">{i.name}</p>
                      <p className="text-xs hatka-muted">{i.weight}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 bg-[#F7F1E4] dark:bg-[#22322A] rounded-lg">
                          <button onClick={() => updateQty(i.product_id, i.quantity - 1)} className="p-1.5" data-testid={`cart-decrease-${i.product_id}`}>
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-bold w-6 text-center hatka-text">{i.quantity}</span>
                          <button onClick={() => updateQty(i.product_id, i.quantity + 1)} className="p-1.5" data-testid={`cart-increase-${i.product_id}`}>
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-display font-black text-[#2A4D3E] dark:text-[#4faa82]">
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

              <div className="space-y-3 hatka-surface p-4 rounded-xl border hatka-border">
                <h3 className="font-display font-bold hatka-text">{t("cart.checkout")}</h3>

                <input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  placeholder={t("cart.name")} className="w-full px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30"
                  data-testid="cart-name-input" />
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder={t("cart.phone")} type="tel" className="w-full px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text focus:outline-none focus:ring-2 focus:ring-[#2A4D3E]/30"
                  data-testid="cart-phone-input" />

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { v: "pickup", l: t("cart.pickup") },
                    { v: "delivery", l: t("cart.delivery") },
                  ].map((t2) => (
                    <button key={t2.v} onClick={() => setForm({ ...form, delivery_type: t2.v })}
                      className={`py-2.5 rounded-lg font-bold text-sm border-2 transition-colors ${form.delivery_type === t2.v ? "bg-[#2A4D3E] text-white border-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] dark:border-[#4faa82]" : "hatka-surface hatka-text hatka-border"}`}
                      data-testid={`delivery-${t2.v}`}>
                      {t2.l}
                    </button>
                  ))}
                </div>

                {form.delivery_type === "pickup" ? (
                  <select value={form.store_id} onChange={(e) => setForm({ ...form, store_id: e.target.value })}
                    className="w-full px-3 py-2.5 border hatka-border rounded-lg hatka-surface hatka-text" data-testid="cart-store-select">
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>{localized(s, lang)}</option>
                    ))}
                  </select>
                ) : (
                  <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder={t("cart.address")} className="w-full px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text"
                    data-testid="cart-address-input" />
                )}

                <input value={form.preferred_time} onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
                  placeholder={t("cart.time")} className="w-full px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text"
                  data-testid="cart-time-input" />

                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#8B5E34] dark:text-[#E9C46A] mb-2">{t("cart.contactMethod")}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { v: "phone", l: t("cart.call") },
                      { v: "viber", l: t("cart.viber") },
                      { v: "telegram", l: t("cart.telegram") },
                    ].map((c) => (
                      <button key={c.v} onClick={() => setForm({ ...form, contact_method: c.v })}
                        className={`py-2 rounded-lg text-xs font-bold border-2 ${form.contact_method === c.v ? "bg-[#E9C46A] text-[#1E392A] border-[#E9C46A]" : "hatka-surface hatka-text hatka-border"}`}
                        data-testid={`contact-${c.v}`}>
                        {c.l}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder={t("cart.comment")} rows={2} className="w-full px-3 py-2.5 border hatka-border rounded-lg resize-none bg-transparent hatka-text"
                  data-testid="cart-comment-input" />
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t hatka-border hatka-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm hatka-muted font-semibold">{t("cart.total")}</span>
              <span className="font-display font-black text-2xl text-[#2A4D3E] dark:text-[#4faa82]" data-testid="cart-total">
                {total.toFixed(2)} ₴
              </span>
            </div>
            <button onClick={submit} disabled={submitting}
              className="w-full bg-[#2A4D3E] hover:bg-[#1E392A] dark:bg-[#4faa82] dark:hover:bg-[#3f9a72] dark:text-[#0E1712] disabled:opacity-60 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
              data-testid="cart-submit-button">
              <Send className="w-4 h-4" />
              {submitting ? t("cart.submitting") : t("cart.submit")}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={openViber} className="bg-[#7360F2] hover:bg-[#5f4ce0] text-white py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5" data-testid="cart-viber-button">
                <MessageCircle className="w-4 h-4" /> {t("cart.viber")}
              </button>
              <button onClick={copyOrder} className="bg-[#F7F1E4] hover:bg-[#E9C46A] text-[#1E392A] py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5" data-testid="cart-copy-button">
                <Copy className="w-4 h-4" /> {t("cart.copy")}
              </button>
            </div>
            <p className="text-[10px] text-center hatka-muted">
              {t("header.hotline")}: <a href={`tel:${BRAND.hotline}`} className="font-bold text-[#D9383A]">{BRAND.hotlineDisplay}</a> ({BRAND.hotlineHours})
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
