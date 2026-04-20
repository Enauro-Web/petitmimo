import { db } from "@/lib/db";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Petit&Co — Puericultura y Regalos Personalizados para Bebés",
  description:
    "Chupetes, biberones, ropita y canastillas personalizadas. Regalos únicos con nombre para recién nacidos. Envío en 48h.",
};

export const revalidate = 3600;

async function getHomeData() {
  const [categories, featuredProducts] = await Promise.all([
    db.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true, imageUrl: true, description: true },
    }),
    db.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: {
        id: true,
        name: true,
        slug: true,
        basePrice: true,
        isPersonalizable: true,
        images: { where: { isPrimary: true }, take: 1, select: { url: true, alt: true } },
        category: { select: { name: true } },
      },
    }),
  ]);
  return { categories, featuredProducts };
}

const TRUST_ITEMS = [
  {
    icon: "✨",
    title: "100% Personalizado",
    desc: "Nombre, tipografía y color elegidos por ti.",
  },
  {
    icon: "🌿",
    title: "Materiales seguros",
    desc: "Sin BPA, certificados y pensados para bebés.",
  },
  {
    icon: "🚀",
    title: "Envío en 48-72h",
    desc: "Producción y entrega rápida en toda España.",
  },
  {
    icon: "💝",
    title: "Regalo perfecto",
    desc: "Caja de regalo incluida sin coste adicional.",
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  "chupetes-personalizados": "bg-rose-100 text-rose-700",
  "biberones-personalizados": "bg-sky-100 text-sky-700",
  "ropita-bebe": "bg-violet-100 text-violet-700",
  "mantitas-arrullos": "bg-amber-100 text-amber-700",
  "canastillas-regalo": "bg-emerald-100 text-emerald-700",
};

export default async function HomePage() {
  const { categories, featuredProducts } = await getHomeData();

  return (
    <div className="flex flex-col">

      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="relative bg-linear-to-br from-rose-50 via-[#fffbf8] to-amber-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-32">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-semibold tracking-widest text-rose-500 uppercase mb-4">
              Puericultura &amp; Regalos Personalizados
            </span>
            <h1
              className="text-4xl sm:text-5xl md:text-6xl font-bold text-stone-900 leading-tight mb-6"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              Regalos que{" "}
              <span className="text-rose-500 italic">siempre recordarán</span>
            </h1>
            <p className="text-lg text-stone-500 leading-relaxed mb-8 max-w-xl">
              Chupetes, biberones, ropita y canastillas con el nombre del bebé.
              Cada producto, único. Cada regalo, especial.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/catalogo"
                className="bg-rose-500 hover:bg-rose-600 text-white px-7 py-3.5 rounded-2xl text-sm font-semibold transition-colors shadow-sm shadow-rose-200"
              >
                Ver el catálogo
              </Link>
              <Link
                href="/catalogo/canastillas-regalo"
                className="bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 px-7 py-3.5 rounded-2xl text-sm font-semibold transition-colors"
              >
                Canastillas regalo
              </Link>
            </div>
          </div>
        </div>

        {/* Decoración */}
        <div className="absolute right-0 top-0 w-1/2 h-full hidden lg:block pointer-events-none select-none">
          <div className="absolute top-8 right-16 w-64 h-64 rounded-full bg-rose-100/60 blur-3xl" />
          <div className="absolute bottom-12 right-8 w-48 h-48 rounded-full bg-amber-100/60 blur-2xl" />
        </div>
      </section>

      {/* ── TRUST SIGNALS ────────────────────────────────────────────── */}
      <section className="border-y border-rose-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-rose-100">
            {TRUST_ITEMS.map((item) => (
              <div key={item.title} className="py-6 px-4 md:px-8 text-center">
                <div className="text-2xl mb-2">{item.icon}</div>
                <p className="text-sm font-semibold text-stone-800">{item.title}</p>
                <p className="text-xs text-stone-400 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORÍAS ───────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <div className="text-center mb-10">
          <h2
            className="text-3xl md:text-4xl font-bold text-stone-900"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            ¿Qué estás buscando?
          </h2>
          <p className="text-stone-400 mt-2 text-sm">Descubre todos nuestros productos personalizables</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const colorClass = CATEGORY_COLORS[cat.slug] ?? "bg-gray-100 text-gray-700";
            return (
              <Link
                key={cat.id}
                href={`/catalogo/${cat.slug}`}
                className="group flex flex-col items-center text-center p-5 rounded-2xl bg-white border border-stone-100 hover:border-rose-200 hover:shadow-md hover:shadow-rose-100/50 transition-all duration-200"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl mb-3 ${colorClass} group-hover:scale-110 transition-transform`}>
                  {cat.slug === "chupetes-personalizados" && "🍭"}
                  {cat.slug === "biberones-personalizados" && "🍼"}
                  {cat.slug === "ropita-bebe" && "👕"}
                  {cat.slug === "mantitas-arrullos" && "🧸"}
                  {cat.slug === "canastillas-regalo" && "🎁"}
                </div>
                <p className="text-sm font-medium text-stone-800 leading-snug group-hover:text-rose-600 transition-colors">
                  {cat.name}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── PRODUCTOS DESTACADOS ─────────────────────────────────────── */}
      <section className="bg-rose-50/50 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2
                className="text-3xl md:text-4xl font-bold text-stone-900"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                Lo más regalado
              </h2>
              <p className="text-stone-400 mt-1 text-sm">Los favoritos de las familias</p>
            </div>
            <Link
              href="/catalogo"
              className="hidden md:block text-sm font-medium text-rose-500 hover:text-rose-600 transition"
            >
              Ver todo →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/producto/${product.slug}`}
                className="group bg-white rounded-2xl border border-stone-100 hover:border-rose-200 hover:shadow-lg hover:shadow-rose-100/50 transition-all duration-200 overflow-hidden"
              >
                {/* Imagen placeholder */}
                <div className="aspect-square bg-linear-to-br from-rose-50 to-amber-50 relative overflow-hidden">
                  {product.images[0] ? (
                    <Image
                      src={product.images[0].url}
                      alt={product.images[0].alt ?? product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-5xl opacity-30">
                      🍼
                    </div>
                  )}
                  {product.isPersonalizable && (
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-rose-600 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide">
                      Personalizable
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="p-4">
                  <p className="text-[11px] text-stone-400 mb-1 uppercase tracking-wide">
                    {product.category.name}
                  </p>
                  <h3 className="text-sm font-semibold text-stone-800 leading-snug group-hover:text-rose-600 transition-colors line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-base font-bold text-stone-900">
                    {Number(product.basePrice).toLocaleString("es-ES", {
                      style: "currency",
                      currency: "EUR",
                    })}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-8 md:hidden">
            <Link
              href="/catalogo"
              className="inline-block bg-white border border-rose-200 text-rose-600 px-6 py-3 rounded-2xl text-sm font-medium hover:bg-rose-50 transition"
            >
              Ver todo el catálogo →
            </Link>
          </div>
        </div>
      </section>

      {/* ── BANNER PERSONALIZACIÓN ───────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <div className="bg-linear-to-br from-rose-500 to-rose-700 rounded-3xl p-8 md:p-14 text-white relative overflow-hidden">
          <div className="relative z-10 max-w-xl">
            <span className="text-xs font-semibold tracking-widest uppercase text-rose-200 mb-3 block">
              Personalización
            </span>
            <h2
              className="text-3xl md:text-4xl font-bold leading-tight mb-4"
              style={{ fontFamily: "var(--font-playfair)" }}
            >
              Ponle el nombre de tu bebé
            </h2>
            <p className="text-rose-100 text-sm leading-relaxed mb-6">
              Elige la tipografía, el color y el icono. Previsualiza en tiempo real cómo queda antes de añadir al carrito. Así de fácil.
            </p>
            <Link
              href="/catalogo/chupetes-personalizados"
              className="inline-block bg-white text-rose-600 font-semibold px-7 py-3.5 rounded-2xl text-sm hover:bg-rose-50 transition-colors"
            >
              Empezar a personalizar
            </Link>
          </div>

          {/* Decoración */}
          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-[120px] opacity-10 select-none hidden md:block">
            ✨
          </div>
          <div className="absolute -bottom-8 -right-8 w-48 h-48 rounded-full bg-rose-400/30 blur-2xl" />
        </div>
      </section>

      {/* ── TESTIMONIOS ──────────────────────────────────────────────── */}
      <section className="bg-white border-t border-stone-100 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2
            className="text-center text-3xl font-bold text-stone-900 mb-10"
            style={{ fontFamily: "var(--font-playfair)" }}
          >
            Las familias nos adoran
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Laura M.",
                location: "Madrid",
                text: "El chupete personalizado fue el regalo que más éxito tuvo en el bautizo. La calidad es increíble y llegó en dos días.",
                rating: 5,
              },
              {
                name: "Sara y Pablo",
                location: "Barcelona",
                text: "Pedimos la canastilla completa para nuestra sobrina. La caja de regalo es preciosa y el arrullo con su nombre derritió a toda la familia.",
                rating: 5,
              },
              {
                name: "Ana G.",
                location: "Valencia",
                text: "Muy fácil de personalizar desde el móvil. Vi exactamente cómo quedaba el nombre antes de comprar. Repetiré seguro.",
                rating: 5,
              },
            ].map((t) => (
              <div
                key={t.name}
                className="bg-rose-50/60 border border-rose-100 rounded-2xl p-6"
              >
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <span key={i} className="text-amber-400 text-sm">★</span>
                  ))}
                </div>
                <p className="text-sm text-stone-600 leading-relaxed italic mb-4">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div>
                  <p className="text-sm font-semibold text-stone-800">{t.name}</p>
                  <p className="text-xs text-stone-400">{t.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
