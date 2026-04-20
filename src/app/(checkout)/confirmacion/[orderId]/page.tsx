import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pedido confirmado | Petit&Co" };

export default async function ConfirmacionPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: { select: { name: true, slug: true } },
            },
          },
        },
      },
      shippingAddress: true,
    },
  });

  if (!order) notFound();

  const fmt = (n: number | { toNumber: () => number }) =>
    (typeof n === "number" ? n : n.toNumber()).toLocaleString("es-ES", {
      style: "currency",
      currency: "EUR",
    });

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
      {/* Icono éxito */}
      <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold text-stone-900 mb-2" style={{ fontFamily: "var(--font-playfair)" }}>
        ¡Pedido confirmado!
      </h1>
      <p className="text-stone-500 mb-1">
        Número de pedido:{" "}
        <span className="font-semibold text-stone-800">{order.orderNumber}</span>
      </p>
      <p className="text-sm text-stone-400 mb-10">
        Recibirás un email de confirmación con los detalles del envío.
      </p>

      {/* Resumen */}
      <div className="bg-white rounded-2xl border border-stone-100 p-6 text-left mb-6">
        <h2 className="font-semibold text-stone-800 mb-4">Resumen del pedido</h2>
        <ul className="space-y-3 mb-5">
          {order.items.map((item) => {
            const snap = item.productSnapshot as { name: string; variantName: string };
            const personalization = item.personalizationData as Record<string, string> | null;
            return (
              <li key={item.id} className="flex justify-between items-start text-sm">
                <div>
                  <p className="font-medium text-stone-800">
                    {snap.name} × {item.quantity}
                  </p>
                  <p className="text-xs text-stone-400">{snap.variantName}</p>
                  {personalization?.text && (
                    <p className="text-xs text-rose-500">✏️ &ldquo;{personalization.text}&rdquo;</p>
                  )}
                </div>
                <p className="font-semibold text-stone-800 ml-4 whitespace-nowrap">
                  {fmt(item.unitPrice.toNumber() * item.quantity)}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="border-t border-stone-100 pt-4 space-y-1.5">
          <div className="flex justify-between text-sm text-stone-500">
            <span>Subtotal</span><span>{fmt(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-stone-500">
            <span>Envío</span>
            <span>
              {order.shippingCost.toNumber() === 0
                ? <span className="text-emerald-600">Gratis</span>
                : fmt(order.shippingCost)}
            </span>
          </div>
          <div className="flex justify-between font-bold text-stone-900 text-base pt-2 border-t border-stone-100">
            <span>Total</span><span>{fmt(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Dirección */}
      <div className="bg-white rounded-2xl border border-stone-100 p-6 text-left mb-8">
        <h2 className="font-semibold text-stone-800 mb-3">Envío a</h2>
        <p className="text-sm text-stone-600">
          {order.shippingAddress.name} {order.shippingAddress.surname}
        </p>
        <p className="text-sm text-stone-500">{order.shippingAddress.street}</p>
        <p className="text-sm text-stone-500">
          {order.shippingAddress.postalCode} {order.shippingAddress.city}, {order.shippingAddress.province}
        </p>
        <p className="text-sm text-stone-400 mt-2 flex items-center gap-1.5">
          <span>🚀</span> Entrega estimada en 48-72h laborables
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/cuenta/pedidos"
          className="bg-rose-500 hover:bg-rose-600 text-white px-7 py-3.5 rounded-2xl text-sm font-semibold transition-colors"
        >
          Ver mis pedidos
        </Link>
        <Link
          href="/catalogo"
          className="bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 px-7 py-3.5 rounded-2xl text-sm font-semibold transition-colors"
        >
          Seguir comprando
        </Link>
      </div>
    </div>
  );
}
