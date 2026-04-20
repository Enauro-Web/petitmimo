import { db } from "@/lib/db";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Clientes | Admin Petit&Co" };

export default async function AdminClientesPage() {
  const customers = await db.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { orders: true } },
      orders: {
        select: { total: true, status: true },
        where: { status: { notIn: ["CANCELLED", "REFUNDED"] } },
      },
    },
  });

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Clientes</h1>
        <p className="text-sm text-stone-400 mt-0.5">{customers.length} clientes registrados</p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-stone-100">
            <tr>
              {["Cliente", "Email", "Pedidos", "Total gastado", "Registro"].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-50">
            {customers.map((c) => {
              const totalSpent = c.orders.reduce((acc, o) => acc + o.total.toNumber(), 0);
              return (
                <tr key={c.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-stone-800">{c.name ?? "—"}</td>
                  <td className="px-4 py-3 text-stone-500">{c.email}</td>
                  <td className="px-4 py-3 text-stone-600">{c._count.orders}</td>
                  <td className="px-4 py-3 font-semibold text-stone-800">
                    {totalSpent.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}
                  </td>
                  <td className="px-4 py-3 text-stone-400 text-xs">
                    {new Date(c.createdAt).toLocaleDateString("es-ES")}
                  </td>
                </tr>
              );
            })}
            {customers.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-12 text-stone-400 text-sm">
                  No hay clientes registrados aún
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
