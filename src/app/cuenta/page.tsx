import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mi cuenta | Petit&Co" };

export default async function CuentaPage() {
  const session = await auth();
  const orders = await db.order.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
    take: 3,
    select: { id: true, orderNumber: true, status: true, total: true, createdAt: true },
  });

  const statusLabel: Record<string, string> = {
    PENDING: "Pendiente",
    CONFIRMED: "Confirmado",
    PROCESSING: "Preparando",
    SHIPPED: "Enviado",
    DELIVERED: "Entregado",
    CANCELLED: "Cancelado",
    REFUNDED: "Reembolsado",
  };

  const statusColor: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    PROCESSING: "bg-purple-100 text-purple-700",
    SHIPPED: "bg-indigo-100 text-indigo-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
    REFUNDED: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h1 className="text-lg font-semibold text-gray-800 mb-1">
          Hola, {session!.user.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-gray-500">Aquí puedes ver y gestionar tu cuenta.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-800">Últimos pedidos</h2>
          <Link href="/cuenta/pedidos" className="text-sm text-rose-500 hover:text-rose-600">
            Ver todos →
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            <p className="mb-3">Todavía no has realizado ningún pedido.</p>
            <Link
              href="/catalogo"
              className="inline-block bg-rose-500 text-white px-5 py-2.5 rounded-xl text-sm hover:bg-rose-600 transition"
            >
              Explorar productos
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/cuenta/pedidos/${order.id}`}
                className="flex items-center justify-between py-3 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition"
              >
                <div>
                  <p className="text-sm font-medium text-gray-700">{order.orderNumber}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(order.createdAt).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[order.status]}`}
                  >
                    {statusLabel[order.status]}
                  </span>
                  <span className="text-sm font-semibold text-gray-800">
                    {Number(order.total).toLocaleString("es-ES", {
                      style: "currency",
                      currency: "EUR",
                    })}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
