import { Suspense } from "react";
import { getProducts, getFilterOptions, type SortOption } from "@/lib/products";
import { ProductCard } from "@/components/shop/ProductCard";
import { FilterSidebar } from "@/components/shop/FilterSidebar";
import { PaginationBar } from "@/components/shop/PaginationBar";
import { db } from "@/lib/db";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catálogo — Productos personalizados para bebé",
  description:
    "Explora chupetes, biberones, ropita, mantitas y canastillas personalizadas para recién nacidos.",
};

type SearchParams = Promise<{ sort?: string; color?: string; size?: string; pagina?: string }>;

export default async function CatalogoPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = Number(params.pagina ?? 1);

  const [{ products, total, pageCount }, filterOptions, categories] = await Promise.all([
    getProducts({
      sort: (params.sort as SortOption) ?? "novedad",
      color: params.color,
      size: params.size,
      page,
    }),
    getFilterOptions(),
    db.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { name: true, slug: true },
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-stone-400 mb-6 flex items-center gap-1.5">
        <Link href="/" className="hover:text-rose-500 transition">Inicio</Link>
        <span>/</span>
        <span className="text-stone-600 font-medium">Catálogo</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-900" style={{ fontFamily: "var(--font-playfair)" }}>
          Todo el catálogo
        </h1>
        <p className="text-stone-400 mt-1 text-sm">{total} productos personalizables</p>
      </div>

      {/* Categorías rápidas */}
      <div className="flex gap-2 flex-wrap mb-8">
        <Link
          href="/catalogo"
          className="px-4 py-2 rounded-full text-sm font-medium bg-rose-500 text-white"
        >
          Todos
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/catalogo/${cat.slug}`}
            className="px-4 py-2 rounded-full text-sm font-medium bg-white border border-stone-200 text-stone-600 hover:border-rose-300 hover:text-rose-600 transition"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="flex gap-8 items-start">
        <Suspense>
          <FilterSidebar colors={filterOptions.colors} sizes={filterOptions.sizes} />
        </Suspense>

        <div className="flex-1 min-w-0">
          {products.length === 0 ? (
            <div className="text-center py-20 text-stone-400">
              <p className="text-lg mb-2">No hay productos con estos filtros.</p>
              <Link href="/catalogo" className="text-sm text-rose-500 hover:text-rose-600">
                Ver todos los productos →
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {pageCount > 1 && (
                <div className="mt-10">
                  <Suspense>
                    <PaginationBar pageCount={pageCount} currentPage={page} />
                  </Suspense>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
