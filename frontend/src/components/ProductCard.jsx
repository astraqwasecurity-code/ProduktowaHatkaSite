import { Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";

export default function ProductCard({ product }) {
  const { add } = useCart();

  const discount =
    product.old_price && product.old_price > product.price
      ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
      : 0;

  return (
    <article
      className="group bg-white rounded-2xl border border-[#E7E0D0] overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-[transform,box-shadow] duration-300"
      data-testid={`product-card-${product.id}`}
    >
      <div className="relative aspect-square bg-[#F7F1E4] overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop";
          }}
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="pill bg-[#D9383A] text-white shadow-lg" data-testid="product-discount-badge">
              -{discount}%
            </span>
          )}
          {product.is_new && (
            <span className="pill bg-[#E9C46A] text-[#1E392A]">
              <Sparkles className="w-3 h-3" /> НОВЕ
            </span>
          )}
          {product.tags?.includes("хіт") && (
            <span className="pill bg-[#2A4D3E] text-white">ХІТ</span>
          )}
          {product.tags?.includes("ферма") && (
            <span className="pill bg-[#8B5E34] text-white">ФЕРМА</span>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <p className="text-xs uppercase tracking-wider text-[#8B5E34] font-bold mb-1">
          {product.weight}
        </p>
        <h3 className="font-display font-bold text-[#1E392A] text-base leading-snug mb-1 line-clamp-2">
          {product.name}
        </h3>
        <p className="text-xs text-[#64748B] mb-3 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="flex items-end justify-between gap-2 mt-auto">
          <div className="flex flex-col">
            {product.old_price && (
              <span className="text-xs text-[#64748B] line-through">
                {product.old_price.toFixed(2)} ₴
              </span>
            )}
            <span className="font-display font-black text-xl text-[#2A4D3E]">
              {product.price.toFixed(2)} ₴
            </span>
          </div>
          <button
            onClick={() => {
              add(product);
              toast.success("Додано в кошик", { description: product.name });
            }}
            className="shrink-0 bg-[#2A4D3E] hover:bg-[#1E392A] text-white p-3 rounded-xl transition-colors"
            data-testid={`add-to-cart-${product.id}`}
            aria-label="Додати в кошик"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </article>
  );
}
