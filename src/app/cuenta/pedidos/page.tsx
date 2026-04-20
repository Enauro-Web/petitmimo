import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";
import type { Metadata } from "next";
import type { OrderStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Mis pedidos | Petit&Co" };

export default async function MisPedidosPage() {
  const session = await auth();
  const orders = await db.order.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        take: 3,
        select: {
          productSnapshot: true,
          quantity: true,
        },
      },
      _count: { select: { items: true } },
    },
  });

  const fmt = (n: { toNumber: () => number }) =>
    n.toNumber().toLocaleString("es-ES", { style: "currency", currency: "EUR" });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h1 className="text-lg font-semibold text-gray-800">Mis pedidos</h1>
        <p className="text-sm text-gray-400 mt-0.5">{orders.length} pedidos realizados</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <p className="text-4xl mb-3">📦</p>
          <p className="text-gray-500 text-sm mb-4">Todavía no has realizado ningún pedido.</p>
          <Link href="/catalogo" className="inline-block bg-rose-500 text-white px-5 py-2.5 rounded-xl text-sm hover:bg-rose-600 transition">
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const snap0 = order.items[0]?.productSnapshot as { name: string } | null;
            return (
              <Link
                key={order.id}
                href={`/cuenta/pedidos/${order.id}`}
                className="block bg-white rounded-2xl border border-gray-100 hover:border-rose-200 hover:shadow-md hover:shadow-rose-100/30 transition-all p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800 text-sm">{order.orderNumber}</span>
                      <StatusBadge status={order.status as OrderStatus} />
                    </div>
                    <p className="text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString("es-ES", {
                        day: "numeric", month: "long", year: "numeric",
                      })}
                    </p>
                    <p className="text-xs text-gray-500 mt-2 line-clamp-1">
                      {snap0?.name ?? "Artículos"}
                      {order._count.items > 1 && ` +${order._count.items - 1} más`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-gray-900 text-sm">{fmt(order.total)}</p>
                    <p className="text-xs text-rose-500 mt-1">Ver detalle →</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
