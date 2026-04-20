import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatusSelect } from "@/components/admin/StatusSelect";
import Link from "next/link";
import type { OrderStatus } from "@prisma/client";

const fmt = (n: { toNumber: () => number } | number) =>
  (typeof n === "number" ? n : n.toNumber()).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const order = await db.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: { include: { variant: { include: { product: { select: { name: true, slug: true } } } } } },
      shippingAddress: true,
      payment: true,
    },
  });

  if (!order) notFound();

  const snap = (item: typeof order.items[0]) =>
    item.productSnapshot as { name: string; variantName: string; image: string | null };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/admin/pedidos" className="text-xs text-stone-400 hover:text-rose-500 transition mb-2 block">
            ← Volver a pedidos
          </Link>
          <h1 className="text-2xl font-bold text-stone-900">{order.orderNumber}</h1>
          <p className="text-sm text-stone-400 mt-0.5">
            {new Date(order.createdAt).toLocaleDateString("es-ES", {
              weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status as OrderStatus} />
          <StatusSelect orderId={order.id} current={order.status as OrderStatus} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Items */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-stone-100 p-6">
          <h2 className="font-semibold text-stone-800 mb-4">Artículos ({order.items.length})</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-100">
                <th className="text-left text-xs text-stone-400 font-semibold uppercase pb-3">Producto</th>
                <th className="text-center text-xs text-stone-400 font-semibold uppercase pb-3">Cant.</th>
                <th className="text-right text-xs text-stone-400 font-semibold uppercase pb-3">Precio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {order.items.map((item) => {
                const s = snap(item);
                const personalization = item.personalizationData as Record<string, string> | null;
                return (
                  <tr key={item.id}>
                    <td className="py-3">
                      <p className="font-medium text-stone-800">{s.name}</p>
                      <p className="text-xs text-stone-400">{s.variantName}</p>
                      {personalization?.text && (
                        <p className="text-xs text-rose-500 mt-0.5">
                          ✏️ &ldquo;{personalization.text}&rdquo;
                          {personalization.font && ` · ${personalization.font}`}
                        </p>
                      )}
                      <Link
                        href={`/producto/${item.variant.product.slug}`}
                        className="text-[10px] text-stone-400 hover:text-rose-500 transition"
                        target="_blank"
                      >
                        Ver producto ↗
                      </Link>
                    </td>
                    <td className="py-3 text-center text-stone-600">{item.quantity}</td>
                    <td className="py-3 text-right font-semibold text-stone-900">
                      {fmt(item.unitPrice.toNumber() * item.quantity)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="border-t border-stone-100 mt-4 pt-4 space-y-1.5">
            <div className="flex justify-between text-sm text-stone-500">
              <span>Subtotal</span><span>{fmt(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-stone-500">
              <span>Envío</span>
              <span>{order.shippingCost.toNumber() === 0 ? <span className="text-emerald-600">Gratis</span> : fmt(order.shippingCost)}</span>
            </div>
            {order.discount.toNumber() > 0 && (
              <div className="flex justify-between text-sm text-emerald-600">
                <span>Descuento</span><span>−{fmt(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-stone-900 text-base pt-2 border-t border-stone-100">
              <span>Total</span><span>{fmt(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Sidebar info */}
        <div className="space-y-4">
          {/* Cliente */}
          <div className="bg-white rounded-2xl border border-stone-100 p-5">
            <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">Cliente</h3>
            {order.user ? (
              <>
                <p className="font-medium text-stone-800">{order.user.name}</p>
                <p className="text-sm text-stone-500">{order.user.email}</p>
                <Link
                  href={`/admin/clientes`}
                  className="text-xs text-rose-500 hover:text-rose-600 mt-1 block"
                >
                  Ver cliente →
                </Link>
              </>
            ) : (
              <p className="text-sm text-stone-400">Invitado</p>
            )}
          </div>

          {/* Dirección */}
          <div className="bg-white rounded-2xl border border-stone-100 p-5">
            <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">Envío a</h3>
            <p className="text-sm font-medium text-stone-800">
              {order.shippingAddress.name} {order.shippingAddress.surname}
            </p>
            <p className="text-sm text-stone-500">{order.shippingAddress.phone}</p>
            <p className="text-sm text-stone-500">{order.shippingAddress.street}</p>
            <p className="text-sm text-stone-500">
              {order.shippingAddress.postalCode} {order.shippingAddress.city}
            </p>
            <p className="text-sm text-stone-500">{order.shippingAddress.province}</p>
          </div>

          {/* Pago */}
          {order.payment && (
            <div className="bg-white rounded-2xl border border-stone-100 p-5">
              <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">Pago</h3>
              <p className="text-sm text-stone-700">
                <span className="font-medium">{order.payment.provider}</span>
                {" · "}{order.payment.method ?? "Tarjeta"}
              </p>
              <p className="text-sm text-stone-500 truncate">{order.payment.providerPaymentId}</p>
              <span className={`inline-block mt-2 text-xs px-2.5 py-1 rounded-full font-semibold ${
                order.payment.status === "SUCCEEDED" ? "bg-emerald-100 text-emerald-700" :
                order.payment.status === "FAILED"    ? "bg-red-100 text-red-600" :
                "bg-stone-100 text-stone-500"
              }`}>
                {order.payment.status}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
