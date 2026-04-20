import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";
import type { Metadata } from "next";
import type { OrderStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Detalle del pedido | Petit&Co" };

const fmt = (n: { toNumber: () => number } | number) =>
  (typeof n === "number" ? n : n.toNumber()).toLocaleString("es-ES", {
    style: "currency",
    currency: "EUR",
  });

export default async function MiPedidoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const order = await db.order.findUnique({
    where: { id, userId: session!.user.id },
    include: {
      items: true,
      shippingAddress: true,
      payment: true,
    },
  });

  if (!order) notFound();

  const snap = (item: (typeof order.items)[0]) =>
    item.productSnapshot as {
      name: string;
      variantName: string;
      image: string | null;
    };

  const SHIPPING_DAYS: Partial<Record<OrderStatus, string>> = {
    CONFIRMED: "3–5 días hábiles",
    PROCESSING: "2–4 días hábiles",
    SHIPPED: "1–2 días hábiles",
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <Link
          href="/cuenta/pedidos"
          className="text-xs text-gray-400 hover:text-rose-500 transition mb-3 block"
        >
          ← Volver a mis pedidos
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-800">
              {order.orderNumber}
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {new Date(order.createdAt).toLocaleDateString("es-ES", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          <StatusBadge status={order.status as OrderStatus} />
        </div>

        {SHIPPING_DAYS[order.status as OrderStatus] && (
          <div className="mt-4 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-xl px-4 py-2.5">
            <span>🚚</span>
            <span>
              Entrega estimada:{" "}
              <strong>{SHIPPING_DAYS[order.status as OrderStatus]}</strong>
            </span>
          </div>
        )}
        {order.status === "DELIVERED" && (
          <div className="mt-4 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 rounded-xl px-4 py-2.5">
            <span>✅</span>
            <span>Tu pedido ha sido entregado. ¡Esperamos que te encante!</span>
          </div>
        )}
      </div>

      {/* Items */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-800 mb-4">
          Artículos ({order.items.length})
        </h2>
        <div className="divide-y divide-gray-50">
          {order.items.map((item) => {
            const s = snap(item);
            const personalization = item.personalizationData as Record<
              string,
              string
            > | null;
            return (
              <div key={item.id} className="py-4 flex gap-4">
                {s.image && (
                  <img
                    src={s.image}
                    alt={s.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-50"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 text-sm">{s.name}</p>
                  <p className="text-xs text-gray-400">{s.variantName}</p>
                  {personalization?.text && (
                    <p className="text-xs text-rose-500 mt-1">
                      ✏️ &ldquo;{personalization.text}&rdquo;
                      {personalization.font && ` · ${personalization.font}`}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    Cantidad: {item.quantity}
                  </p>
                </div>
                <p className="font-semibold text-gray-900 text-sm shrink-0">
                  {fmt(item.unitPrice.toNumber() * item.quantity)}
                </p>
              </div>
            );
          })}
        </div>

        <div className="border-t border-gray-100 mt-2 pt-4 space-y-1.5">
          <div className="flex justify-between text-sm text-gray-500">
            <span>Subtotal</span>
            <span>{fmt(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>Envío</span>
            <span>
              {order.shippingCost.toNumber() === 0 ? (
                <span className="text-emerald-600">Gratis</span>
              ) : (
                fmt(order.shippingCost)
              )}
            </span>
          </div>
          {order.discount.toNumber() > 0 && (
            <div className="flex justify-between text-sm text-emerald-600">
              <span>Descuento</span>
              <span>−{fmt(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t border-gray-100">
            <span>Total</span>
            <span>{fmt(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Dirección */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Envío a
          </h3>
          <p className="text-sm font-medium text-gray-800">
            {order.shippingAddress.name} {order.shippingAddress.surname}
          </p>
          <p className="text-sm text-gray-500">{order.shippingAddress.phone}</p>
          <p className="text-sm text-gray-500">{order.shippingAddress.street}</p>
          <p className="text-sm text-gray-500">
            {order.shippingAddress.postalCode} {order.shippingAddress.city}
          </p>
          <p className="text-sm text-gray-500">
            {order.shippingAddress.province}
          </p>
        </div>

        {/* Pago */}
        {order.payment && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Pago
            </h3>
            <p className="text-sm text-gray-700">
              <span className="font-medium">{order.payment.provider}</span>
              {" · "}
              {order.payment.method ?? "Tarjeta"}
            </p>
            <span
              className={`inline-block mt-2 text-xs px-2.5 py-1 rounded-full font-semibold ${
                order.payment.status === "SUCCEEDED"
                  ? "bg-emerald-100 text-emerald-700"
                  : order.payment.status === "FAILED"
                  ? "bg-red-100 text-red-600"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {order.payment.status === "SUCCEEDED"
                ? "Pagado"
                : order.payment.status === "FAILED"
                ? "Fallido"
                : order.payment.status}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
