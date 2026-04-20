import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/products";
import { db } from "@/lib/db";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { PersonalizationForm } from "@/components/shop/PersonalizationForm";
import { ProductCard } from "@/components/shop/ProductCard";
import Link from "next/link";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await db.product.findMany({
    where: { isActive: true },
    select: { slug: true },
  });
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const image = product.images[0];
  return {
    title: product.metaTitle ?? product.name,
    description: product.metaDescription ?? product.description ?? undefined,
    openGraph: image
      ? { images: [{ url: image.url, alt: image.alt ?? product.name }] }
      : undefined,
    alternates: { canonical: `https://www.petitco.es/producto/${slug}` },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  // Productos relacionados de la misma categoría
  const related = await db.product.findMany({
    where: {
      isActive: true,
      categoryId: product.categoryId,
      NOT: { id: product.id },
    },
    take: 4,
    select: {
      id: true, name: true, slug: true, basePrice: true, isPersonalizable: true,
      category: { select: { name: true, slug: true } },
      images: { where: { isPrimary: true }, take: 1, select: { url: true, alt: true } },
      variants: { where: { isActive: true }, select: { color: true, size: true, priceModifier: true }, distinct: ["color"], take: 6 },
    },
  });

  // JSON-LD Schema.org Product
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: Number(product.basePrice).toFixed(2),
      availability: product.variants.some((v) => v.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "Petit&Co" },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* Breadcrumb */}
        <nav className="text-xs text-stone-400 mb-8 flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-rose-500 transition">Inicio</Link>
          <span>/</span>
          <Link href="/catalogo" className="hover:text-rose-500 transition">Catálogo</Link>
          <span>/</span>
          <Link
            href={`/catalogo/${product.category.slug}`}
            className="hover:text-rose-500 transition"
          >
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-stone-600 font-medium truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* Layout principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">

          {/* Columna izquierda — Galería */}
          <div className="lg:sticky lg:top-24 h-fit">
            <ProductGallery
              images={product.images.map((i) => ({ ...i, id: i.id }))}
              productName={product.name}
              categorySlug={product.category.slug}
            />
          </div>

          {/* Columna derecha — Info + Personalizador */}
          <div className="flex flex-col gap-6">
            {/* Encabezado */}
            <div>
              <Link
                href={`/catalogo/${product.category.slug}`}
                className="text-xs text-rose-500 hover:text-rose-600 font-medium uppercase tracking-wider transition"
              >
                {product.category.name}
              </Link>
              <h1
                className="text-2xl sm:text-3xl font-bold text-stone-900 mt-2 leading-tight"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                {product.name}
              </h1>
              {product.description && (
                <p className="text-sm text-stone-500 mt-3 leading-relaxed">
                  {product.description}
                </p>
              )}
            </div>

            {/* Personalizador + Carrito */}
            <PersonalizationForm
              basePrice={Number(product.basePrice)}
              variants={product.variants}
              personalizationOptions={product.personalizationOptions}
              isPersonalizable={product.isPersonalizable}
              productName={product.name}
              categorySlug={product.category.slug}
            />

            {/* Garantías */}
            <div className="grid grid-cols-3 gap-3 border-t border-stone-100 pt-6">
              {[
                { icon: "🌿", label: "Sin BPA", sub: "Materiales seguros" },
                { icon: "🚚", label: "Envío 48h", sub: "En toda España" },
                { icon: "↩️", label: "Devolución", sub: "30 días" },
              ].map((g) => (
                <div key={g.label} className="text-center p-3 bg-stone-50 rounded-xl">
                  <p className="text-xl mb-1">{g.icon}</p>
                  <p className="text-xs font-semibold text-stone-700">{g.label}</p>
                  <p className="text-[10px] text-stone-400">{g.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Productos relacionados */}
        {related.length > 0 && (
          <section className="mt-20 pt-10 border-t border-stone-100">
            <h2
              className="text-2xl font-bold text-stone-900 mb-6"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              También te puede gustar
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
