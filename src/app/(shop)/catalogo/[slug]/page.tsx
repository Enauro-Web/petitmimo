import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProducts, getFilterOptions, type SortOption } from "@/lib/products";
import { ProductCard } from "@/components/shop/ProductCard";
import { FilterSidebar } from "@/components/shop/FilterSidebar";
import { PaginationBar } from "@/components/shop/PaginationBar";
import { db } from "@/lib/db";
import Link from "next/link";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; color?: string; size?: string; pagina?: string }>;
};

export async function generateStaticParams() {
  const categories = await db.category.findMany({
    where: { isActive: true },
    select: { slug: true },
  });
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) return {};
  return {
    title: category.metaTitle ?? `${category.name} | Petit&Co`,
    description: category.metaDescription ?? category.description ?? undefined,
    alternates: { canonical: `https://www.petitco.es/catalogo/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Number(sp.pagina ?? 1);

  const [category, { products, total, pageCount }, filterOptions] = await Promise.all([
    db.category.findUnique({ where: { slug, isActive: true } }),
    getProducts({
      categorySlug: slug,
      sort: (sp.sort as SortOption) ?? "novedad",
      color: sp.color,
      size: sp.size,
      page,
    }),
    getFilterOptions(slug),
  ]);

  if (!category) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-stone-400 mb-6 flex items-center gap-1.5">
        <Link href="/" className="hover:text-rose-500 transition">Inicio</Link>
        <span>/</span>
        <Link href="/catalogo" className="hover:text-rose-500 transition">Catálogo</Link>
        <span>/</span>
        <span className="text-stone-600 font-medium">{category.name}</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-900" style={{ fontFamily: "var(--font-playfair)" }}>
          {category.name}
        </h1>
        {category.description && (
          <p className="text-stone-500 mt-2 text-sm max-w-2xl leading-relaxed">
            {category.description}
          </p>
        )}
        <p className="text-stone-400 mt-1 text-sm">{total} productos</p>
      </div>

      <div className="flex gap-8 items-start">
        <Suspense>
          <FilterSidebar colors={filterOptions.colors} sizes={filterOptions.sizes} />
        </Suspense>

        <div className="flex-1 min-w-0">
          {products.length === 0 ? (
            <div className="text-center py-20 text-stone-400">
              <p className="text-lg mb-2">No hay productos con estos filtros.</p>
              <Link
                href={`/catalogo/${slug}`}
                className="text-sm text-rose-500 hover:text-rose-600"
              >
                Quitar filtros →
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
