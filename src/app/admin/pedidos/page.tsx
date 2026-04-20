import { db } from "@/lib/db";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatusSelect } from "@/components/admin/StatusSelect";
import Link from "next/link";
import type { Metadata } from "next";
import type { OrderStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Pedidos | Admin Petit&Co" };

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "",           label: "Todos" },
  { value: "PENDING",    label: "Pendientes" },
  { value: "CONFIRMED",  label: "Confirmados" },
  { value: "PROCESSING", label: "En preparación" },
  { value: "SHIPPED",    label: "Enviados" },
  { value: "DELIVERED",  label: "Entregados" },
  { value: "CANCELLED",  label: "Cancelados" },
];

const PAGE_SIZE = 20;
const fmt = (n: { toNumber: () => number } | number) =>
  (typeof n === "number" ? n : n.toNumber()).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

type SearchParams = Promise<{ status?: string; pagina?: string; q?: string }>;

export default async function AdminPedidosPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Number(sp.pagina ?? 1);
  const status = sp.status as OrderStatus | undefined;
  const q = sp.q?.trim();

  const where = {
    ...(status && { status }),
    ...(q && {
      OR: [
        { orderNumber: { contains: q, mode: "insensitive" as const } },
        { user: { name: { contains: q, mode: "insensitive" as const } } },
        { user: { email: { contains: q, mode: "insensitive" as const } } },
      ],
    }),
  };

  const [orders, total] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { items: true } },
      },
    }),
    db.order.count({ where }),
  ]);

  const pageCount = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Pedidos</h1>
          <p className="text-sm text-stone-400 mt-0.5">{total} pedidos</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-stone-100 p-4 flex flex-wrap gap-3 items-center">
        <form className="flex-1 min-w-[200px]">
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar por nº pedido o cliente…"
            className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
          />
        </form>
        <div className="flex gap-1.5 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <Link
              key={f.value}
              href={f.value ? `/admin/pedidos?status=${f.value}` : "/admin/pedidos"}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                (status ?? "") === f.value
                  ? "bg-rose-500 text-white"
                  : "bg-stone-100 text-stone-600 hover:bg-rose-50 hover:text-rose-600"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-stone-100">
              <tr>
                {["Pedido", "Cliente", "Artículos", "Total", "Estado", "Fecha", ""].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-4 py-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-stone-400 text-sm">
                    No hay pedidos con estos filtros
                  </td>
                </tr>
              )}
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-stone-800">{order.orderNumber}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-stone-700">{order.user?.name ?? "Invitado"}</p>
                    <p className="text-xs text-stone-400 truncate max-w-[180px]">{order.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-stone-600">{order._count.items}</td>
                  <td className="px-4 py-3 font-bold text-stone-900">{fmt(order.total)}</td>
                  <td className="px-4 py-3">
                    <StatusSelect orderId={order.id} current={order.status as OrderStatus} />
                  </td>
                  <td className="px-4 py-3 text-stone-400 text-xs whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleDateString("es-ES", {
                      day: "numeric", month: "short", year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/pedidos/${order.id}`}
                      className="text-xs text-rose-500 hover:text-rose-600 font-medium whitespace-nowrap"
                    >
                      Ver →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {pageCount > 1 && (
          <div className="border-t border-stone-100 px-4 py-3 flex items-center justify-between">
            <p className="text-xs text-stone-400">
              Página {page} de {pageCount}
            </p>
            <div className="flex gap-1">
              {page > 1 && (
                <Link href={`/admin/pedidos?pagina=${page - 1}${status ? `&status=${status}` : ""}`}
                  className="px-3 py-1.5 rounded-lg text-xs text-stone-600 hover:bg-stone-100 transition">← Anterior</Link>
              )}
              {page < pageCount && (
                <Link href={`/admin/pedidos?pagina=${page + 1}${status ? `&status=${status}` : ""}`}
                  className="px-3 py-1.5 rounded-lg text-xs text-stone-600 hover:bg-stone-100 transition">Siguiente →</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
