import { redirect } from "next/navigation";
import { getCartWithItems, calcCartTotals } from "@/lib/cart";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Finalizar compra | Petit&Co" };

export default async function CheckoutPage() {
  const items = await getCartWithItems();
  if (items.length === 0) redirect("/catalogo");

  const { subtotal, shipping, total } = calcCartTotals(items);

  // Serializar para pasar al Client Component
  const serializedItems = items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    personalizationData: item.personalizationData as Record<string, unknown> | null,
    variantId: item.variant.id,
    variantName: item.variant.name,
    color: item.variant.color,
    size: item.variant.size,
    stock: item.variant.stock,
    price: item.variant.product.basePrice.toNumber() + item.variant.priceModifier.toNumber(),
    productId: item.variant.product.id,
    productName: item.variant.product.name,
    productSlug: item.variant.product.slug,
    productImage: item.variant.product.images[0] ?? null,
    categorySlug: item.variant.product.category.slug,
  }));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-stone-900 mb-8" style={{ fontFamily: "var(--font-playfair)" }}>
        Finalizar compra
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">
        <div className="bg-white rounded-2xl border border-stone-100 p-6 sm:p-8">
          <CheckoutFlow
            items={serializedItems}
            subtotal={subtotal}
            shipping={shipping}
            total={total}
          />
        </div>

        <OrderSummary
          items={serializedItems}
          subtotal={subtotal}
          shipping={shipping}
          total={total}
        />
      </div>
    </div>
  );
}
