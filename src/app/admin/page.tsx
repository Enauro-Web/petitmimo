import { getAdminMetrics } from "@/actions/admin";
import { StatusBadge } from "@/components/admin/StatusBadge";
import Link from "next/link";
import type { Metadata } from "next";
import type { OrderStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Dashboard | Admin Petit&Co" };

const fmt = (n: number) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });

export default async function AdminDashboard() {
  const data = await getAdminMetrics();

  const metrics = [
    {
      label: "Pedidos este mes",
      value: data.monthOrders,
      sub: `${data.totalOrders} en total`,
      color: "bg-blue-50 text-blue-600",
      icon: "📦",
    },
    {
      label: "Ingresos este mes",
      value: fmt(data.monthRevenue),
      sub: `${fmt(data.revenue)} en total`,
      color: "bg-emerald-50 text-emerald-600",
      icon: "💶",
    },
    {
      label: "Productos activos",
      value: data.totalProducts,
      sub: "en el catálogo",
      color: "bg-violet-50 text-violet-600",
      icon: "🏷️",
    },
    {
      label: "Clientes",
      value: data.totalCustomers,
      sub: "cuentas registradas",
      color: "bg-amber-50 text-amber-600",
      icon: "👤",
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-sm text-stone-400 mt-0.5">
          {new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className="bg-white rounded-2xl border border-stone-100 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 ${m.color}`}>
              {m.icon}
            </div>
            <p className="text-2xl font-bold text-stone-900">{m.value}</p>
            <p className="text-xs font-medium text-stone-600 mt-0.5">{m.label}</p>
            <p className="text-xs text-stone-400 mt-0.5">{m.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Últimos pedidos */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-stone-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-stone-800">Últimos pedidos</h2>
            <Link href="/admin/pedidos" className="text-xs text-rose-500 hover:text-rose-600 font-medium">
              Ver todos →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide pb-3">Pedido</th>
                  <th className="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide pb-3">Cliente</th>
                  <th className="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide pb-3">Estado</th>
                  <th className="text-right text-xs font-semibold text-stone-400 uppercase tracking-wide pb-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {data.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-stone-50 transition-colors">
                    <td className="py-3">
                      <Link href={`/admin/pedidos/${order.id}`} className="font-medium text-stone-800 hover:text-rose-600 transition">
                        {order.orderNumber}
                      </Link>
                      <p className="text-xs text-stone-400">
                        {new Date(order.createdAt).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}
                      </p>
                    </td>
                    <td className="py-3">
                      <p className="text-stone-700">{order.user?.name ?? "Invitado"}</p>
                      <p className="text-xs text-stone-400 truncate max-w-[160px]">{order.user?.email}</p>
                    </td>
                    <td className="py-3">
                      <StatusBadge status={order.status as OrderStatus} />
                    </td>
                    <td className="py-3 text-right font-semibold text-stone-900">
                      {fmt(order.total.toNumber())}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Estado pedidos */}
        <div className="bg-white rounded-2xl border border-stone-100 p-6">
          <h2 className="font-semibold text-stone-800 mb-5">Pedidos por estado</h2>
          <div className="space-y-3">
            {data.ordersByStatus.map((s) => (
              <div key={s.status} className="flex items-center justify-between">
                <StatusBadge status={s.status as OrderStatus} />
                <span className="text-sm font-bold text-stone-800">{s._count}</span>
              </div>
            ))}
            {data.ordersByStatus.length === 0 && (
              <p className="text-sm text-stone-400">Sin pedidos aún</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
