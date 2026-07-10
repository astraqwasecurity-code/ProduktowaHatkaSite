import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, Minus, Plus, ShoppingBasket, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLang } from "@/context/LanguageContext";
import { BRAND } from "@/constants/brand";

export default function CartDrawer() {
  const { items, remove, updateQty, total, open, setOpen } = useCart();
  const { t } = useLang();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70]" data-testid="cart-drawer">
      <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <aside className="absolute right-0 top-0 h-full w-full sm:w-[440px] hatka-surface shadow-2xl flex flex-col animate-fade-up">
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
            <ul className="space-y-3">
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
            <button
              onClick={() => { setOpen(false); navigate("/checkout"); }}
              className="w-full bg-[#2A4D3E] hover:bg-[#1E392A] dark:bg-[#4faa82] dark:hover:bg-[#3f9a72] dark:text-[#0E1712] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
              data-testid="cart-checkout-button"
            >
              {t("cart.submit")} <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[10px] text-center hatka-muted">
              {t("header.hotline")}: <a href={`tel:${BRAND.hotline}`} className="font-bold text-[#D9383A]">{BRAND.hotlineDisplay}</a>
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
