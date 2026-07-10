import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Truck, Store as StoreIcon, CreditCard, Banknote, Wallet, ArrowLeft, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useLang, localized } from "@/context/LanguageContext";
import { BRAND } from "@/constants/brand";

export default function Checkout() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { items, total, clear } = useCart();
  const { t, lang } = useLang();
  const [stores, setStores] = useState([]);
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    delivery_type: "pickup",
    store_id: "",
    address: "",
    preferred_time: "",
    contact_method: "phone",
    comment: "",
    payment_method: "cash",
  });
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  // Check for Stripe return (session_id in URL)
  useEffect(() => {
    const session_id = params.get("session_id");
    if (session_id) {
      setStatusMessage({ type: "pending", text: "Перевіряємо оплату..." });
      let attempts = 0;
      const poll = async () => {
        attempts++;
        try {
          const r = await api.get(`/checkout/status/${session_id}`);
          if (r.data.payment_status === "paid") {
            setStatusMessage({ type: "success", text: "Оплата успішна! Заявку прийнято." });
            clear();
            return;
          }
          if (r.data.status === "expired") {
            setStatusMessage({ type: "error", text: "Сесія оплати вичерпалася. Спробуйте ще раз." });
            return;
          }
          if (attempts < 6) setTimeout(poll, 2000);
          else setStatusMessage({ type: "error", text: "Тайм-аут перевірки. Перевірте email від Stripe." });
        } catch {
          setStatusMessage({ type: "error", text: "Помилка перевірки оплати" });
        }
      };
      poll();
    }
  }, [params, clear]);

  useEffect(() => {
    api.get("/stores").then((r) => { setStores(r.data); setForm((f) => ({ ...f, store_id: r.data[0]?.id || "" })); });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (items.length === 0) { toast.error("Кошик порожній"); return; }
    if (!form.customer_name.trim()) { toast.error("Вкажіть ім'я"); return; }
    if (!form.phone.trim()) { toast.error("Вкажіть телефон"); return; }
    if (form.delivery_type === "delivery" && !form.address.trim()) { toast.error("Вкажіть адресу доставки"); return; }
    if (storeSettings.min_order > 0 && total < storeSettings.min_order) {
      toast.error(`Мінімальна сума замовлення: ${storeSettings.min_order} ₴`); return;
    }

    setSubmitting(true);
    try {
      const orderResp = await api.post("/orders", {
        ...form,
        items: items.map(({ product_id, name, price, quantity, weight }) => ({ product_id, name, price, quantity, weight })),
        total,
        promocode: promoApplied?.code || null,
      });
      const order = orderResp.data;

      if (form.payment_method === "online") {
        // Create Stripe checkout session
        const sessResp = await api.post("/checkout/session", { order_id: order.id, origin_url: window.location.origin });
        window.location.href = sessResp.data.url;
        return;
      }
      toast.success("Заявку прийнято!", { description: "Ми зв'яжемось з вами найближчим часом" });
      clear();
      navigate(`/checkout/success?order_id=${order.id}`);
    } catch (err) {
      toast.error("Помилка створення замовлення");
    } finally { setSubmitting(false); }
  };

  if (statusMessage?.type === "success" || params.get("order_id") && !params.get("session_id")) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center" data-testid="checkout-success">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 grid place-items-center mx-auto mb-6">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="font-display font-black text-3xl mb-3 hatka-text">Дякуємо!</h1>
        <p className="hatka-body mb-8">Ваше замовлення прийнято. Ми зателефонуємо вам для підтвердження.</p>
        <button onClick={() => navigate("/")} className="bg-[#2A4D3E] dark:bg-[#4faa82] dark:text-[#0E1712] text-white px-6 py-3 rounded-xl font-bold">На головну</button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8" data-testid="checkout-page">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1 text-xs uppercase tracking-widest hatka-muted hover:text-[#D9383A] mb-4">
        <ArrowLeft className="w-3 h-3" /> Назад
      </button>
      <div className="mb-6">
        <p className="text-xs uppercase tracking-widest text-[#8B5E34] dark:text-[#E9C46A] font-bold">Оформлення</p>
        <h1 className="font-display font-black text-3xl sm:text-4xl hatka-text">Ваше замовлення</h1>
      </div>

      {statusMessage && (
        <div className={`mb-4 p-4 rounded-xl text-sm font-semibold ${statusMessage.type === "error" ? "bg-red-100 text-red-800" : statusMessage.type === "pending" ? "bg-yellow-100 text-yellow-900" : "bg-emerald-100 text-emerald-900"}`}>
          {statusMessage.text}
        </div>
      )}

      <form onSubmit={submit} className="grid lg:grid-cols-[1fr,360px] gap-6">
        <div className="space-y-4">
          <Section title="Контактні дані">
            <div className="grid sm:grid-cols-2 gap-3">
              <input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} placeholder="Ваше ім'я *" className="px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text" data-testid="checkout-name" />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Телефон *" type="tel" className="px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text" data-testid="checkout-phone" />
            </div>
          </Section>

          <Section title="Спосіб отримання">
            <div className="grid sm:grid-cols-2 gap-2">
              <ChoiceCard active={form.delivery_type === "pickup"} onClick={() => setForm({ ...form, delivery_type: "pickup" })} icon={StoreIcon} title="Самовивіз" desc="Заберіть з магазину" testId="checkout-pickup" />
              <ChoiceCard active={form.delivery_type === "delivery"} onClick={() => setForm({ ...form, delivery_type: "delivery" })} icon={Truck} title="Доставка" desc="Кур'єром за адресою" testId="checkout-delivery" />
            </div>
            {form.delivery_type === "pickup" ? (
              <select value={form.store_id} onChange={(e) => setForm({ ...form, store_id: e.target.value })} className="w-full mt-3 px-3 py-2.5 border hatka-border rounded-lg hatka-surface hatka-text" data-testid="checkout-store">
                {stores.map((s) => (<option key={s.id} value={s.id}>{localized(s, lang)}</option>))}
              </select>
            ) : (
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Місто, вулиця, будинок, квартира" className="w-full mt-3 px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text" data-testid="checkout-address" />
            )}
            <input value={form.preferred_time} onChange={(e) => setForm({ ...form, preferred_time: e.target.value })} placeholder="Бажаний час (напр., сьогодні до 18:00)" className="w-full mt-3 px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text" data-testid="checkout-time" />
          </Section>

          <Section title="Оплата">
            <div className="grid sm:grid-cols-3 gap-2">
              <ChoiceCard active={form.payment_method === "cash"} onClick={() => setForm({ ...form, payment_method: "cash" })} icon={Banknote} title="Готівка" desc="При отриманні" testId="checkout-pay-cash" />
              <ChoiceCard active={form.payment_method === "card_on_delivery"} onClick={() => setForm({ ...form, payment_method: "card_on_delivery" })} icon={Wallet} title="Картка" desc="При отриманні" testId="checkout-pay-card" />
              <ChoiceCard active={form.payment_method === "online"} onClick={() => setForm({ ...form, payment_method: "online" })} icon={CreditCard} title="Онлайн" desc="Stripe / Visa / MC" testId="checkout-pay-online" />
            </div>
            <textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="Коментар до замовлення (необов'язково)" rows={2} className="w-full mt-3 px-3 py-2.5 border hatka-border rounded-lg bg-transparent hatka-text resize-none" data-testid="checkout-comment" />
          </Section>
        </div>

        <aside className="hatka-surface rounded-2xl border hatka-border p-5 h-fit sticky top-24" data-testid="checkout-summary">
          <h2 className="font-display font-bold mb-3">Ваш кошик ({items.length})</h2>
          <ul className="space-y-2 mb-4 max-h-72 overflow-y-auto text-sm">
            {items.map((i) => (
              <li key={i.product_id} className="flex justify-between gap-2">
                <span className="hatka-text truncate flex-1">{i.name} × {i.quantity}</span>
                <span className="hatka-muted font-semibold">{(i.price * i.quantity).toFixed(2)} ₴</span>
              </li>
            ))}
          </ul>

          {/* Promocode */}
          <div className="mb-3">
            {promoApplied ? (
              <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-300 dark:border-emerald-700 rounded-lg px-3 py-2 text-sm">
                <span className="font-bold text-emerald-800 dark:text-emerald-300">✓ {promoApplied.code}</span>
                <button type="button" onClick={removeProm} className="text-xs text-emerald-700 dark:text-emerald-400 underline">Прибрати</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} placeholder="Промокод"
                  className="flex-1 px-3 py-2 border hatka-border rounded-lg bg-transparent hatka-text text-sm" data-testid="checkout-promo-input" />
                <button type="button" onClick={applyPromo} className="px-3 py-2 rounded-lg border-2 hatka-border font-bold text-xs" data-testid="checkout-promo-apply">Застосувати</button>
              </div>
            )}
          </div>

          <div className="border-t hatka-border pt-3 space-y-1.5 text-sm mb-2">
            <div className="flex justify-between"><span className="hatka-muted">Сума:</span><span className="font-semibold">{total.toFixed(2)} ₴</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-700 dark:text-emerald-400"><span>Знижка:</span><span className="font-semibold">-{discount.toFixed(2)} ₴</span></div>}
            {deliveryCost > 0 && <div className="flex justify-between"><span className="hatka-muted">Доставка:</span><span className="font-semibold">+{deliveryCost.toFixed(2)} ₴</span></div>}
            {form.delivery_type === "delivery" && deliveryCost === 0 && total > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400"><span>Доставка:</span><span className="font-semibold">Безкоштовно</span></div>
            )}
          </div>
          <div className="border-t hatka-border pt-3 flex justify-between items-center mb-4">
            <span className="text-sm hatka-muted font-semibold">До сплати:</span>
            <span className="font-display font-black text-2xl text-[#2A4D3E] dark:text-[#4faa82]" data-testid="checkout-total">{finalTotal.toFixed(2)} ₴</span>
          </div>
          {storeSettings.min_order > 0 && total < storeSettings.min_order && (
            <p className="text-xs text-[#D9383A] mb-2 font-semibold">Мінімальна сума замовлення: {storeSettings.min_order} ₴</p>
          )}
          <button type="submit" disabled={submitting || items.length === 0} className="w-full bg-[#2A4D3E] hover:bg-[#1E392A] dark:bg-[#4faa82] dark:hover:bg-[#3f9a72] dark:text-[#0E1712] text-white py-3 rounded-xl font-bold disabled:opacity-60" data-testid="checkout-submit">
            {submitting ? "Обробка..." : form.payment_method === "online" ? "Перейти до оплати" : "Оформити замовлення"}
          </button>
          <p className="text-[10px] hatka-muted text-center mt-3">
            Оформивши, ви погоджуєтесь з умовами обробки замовлення.<br />
            Гаряча лінія: <a href={`tel:${BRAND.hotline}`} className="font-bold text-[#D9383A]">{BRAND.hotlineDisplay}</a>
          </p>
        </aside>
      </form>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="hatka-surface rounded-2xl border hatka-border p-5">
      <h2 className="font-display font-bold text-lg mb-3">{title}</h2>
      {children}
    </div>
  );
}

function ChoiceCard({ active, onClick, icon: Icon, title, desc, testId }) {
  return (
    <button type="button" onClick={onClick} className={`p-3 rounded-xl border-2 text-left transition-colors ${active ? "border-[#2A4D3E] bg-[#F7F1E4] dark:bg-[#22322A] dark:border-[#4faa82]" : "hatka-border hover:border-[#8B5E34]"}`} data-testid={testId}>
      <div className={`w-8 h-8 rounded-lg grid place-items-center mb-2 ${active ? "bg-[#2A4D3E] text-white dark:bg-[#4faa82] dark:text-[#0E1712]" : "bg-[#F7F1E4] dark:bg-[#22322A] hatka-text"}`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="font-bold text-sm hatka-text">{title}</p>
      <p className="text-xs hatka-muted">{desc}</p>
    </button>
  );
}
