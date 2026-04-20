import { db } from "@/lib/db";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Productos | Admin Petit&Co" };

const fmt = (n: { toNumber: () => number }) =>
  n.toNumber().toLocaleString("es-ES", { style: "currency", currency: "EUR" });

export default async function AdminProductosPage() {
  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true } },
      _count: { select: { variants: true } },
      variants: {
        where: { isActive: true },
        select: { stock: true },
      },
    },
  });

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Productos</h1>
          <p className="text-sm text-stone-400 mt-0.5">{products.length} productos</p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="bg-rose-500 hover:bg-rose-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
        >
          + Nuevo producto
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-stone-100">
            <tr>
              {["Producto", "Categoría", "Precio base", "Variantes", "Stock total", "Estado", ""].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-50">
            {products.map((p) => {
              const totalStock = p.variants.reduce((acc, v) => acc + v.stock, 0);
              const lowStock = totalStock < 10;
              return (
                <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-stone-800 line-clamp-1">{p.name}</p>
                    {p.isPersonalizable && (
                      <span className="text-[10px] text-rose-500 font-medium">✏️ Personalizable</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-stone-500">{p.category.name}</td>
                  <td className="px-4 py-3 font-semibold text-stone-800">{fmt(p.basePrice)}</td>
                  <td className="px-4 py-3 text-stone-600">{p._count.variants}</td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${lowStock ? "text-amber-600" : "text-stone-800"}`}>
                      {totalStock}
                    </span>
                    {lowStock && <span className="ml-1 text-[10px] text-amber-500">⚠️ bajo</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                      p.isActive ? "bg-emerald-100 text-emerald-700" : "bg-stone-100 text-stone-500"
                    }`}>
                      {p.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/productos/${p.id}`}
                      className="text-xs text-rose-500 hover:text-rose-600 font-medium"
                    >
                      Editar →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
