import Image from "next/image";
import type { CartItem } from "@/components/shop/CartStore";

const EMOJI: Record<string, string> = {
  "chupetes-personalizados": "🍭",
  "biberones-personalizados": "🍼",
  "ropita-bebe": "👕",
  "mantitas-arrullos": "🧸",
  "canastillas-regalo": "🎁",
};

type Props = {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
};

export function OrderSummary({ items, subtotal, shipping, total }: Props) {
  const fmt = (n: number) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });

  return (
    <div className="bg-white rounded-2xl border border-stone-100 p-6 sticky top-6">
      <h2 className="font-semibold text-stone-800 mb-4">Tu pedido</h2>

      <ul className="space-y-3 mb-5">
        {items.map((item) => {
          const p = item.personalizationData as Record<string, string> | null;
          return (
            <li key={item.id} className="flex gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-50 relative overflow-hidden flex-shrink-0">
                {item.productImage ? (
                  <Image src={item.productImage.url} alt={item.productName} fill className="object-cover" sizes="48px" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-xl opacity-30">
                    {EMOJI[item.categorySlug] ?? "🎁"}
                  </div>
                )}
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-stone-700 text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                  {item.quantity}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-stone-800 line-clamp-1">{item.productName}</p>
                <p className="text-[10px] text-stone-400">{item.variantName}</p>
                {p?.text && <p className="text-[10px] text-rose-500">✏️ &ldquo;{p.text}&rdquo;</p>}
              </div>
              <p className="text-xs font-semibold text-stone-800 whitespace-nowrap">
                {fmt(item.price * item.quantity)}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-stone-100 pt-4 space-y-2">
        <div className="flex justify-between text-sm text-stone-500">
          <span>Subtotal</span><span>{fmt(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm text-stone-500">
          <span>Envío</span>
          <span>{shipping === 0 ? <span className="text-emerald-600 font-medium">Gratis</span> : fmt(shipping)}</span>
        </div>
        <div className="flex justify-between font-bold text-stone-900 text-base pt-2 border-t border-stone-100">
          <span>Total</span><span>{fmt(total)}</span>
        </div>
      </div>

      <p className="text-[10px] text-stone-400 text-center mt-4">
        🔒 Pago cifrado con TLS · Tu tarjeta nunca se almacena
      </p>
    </div>
  );
}
