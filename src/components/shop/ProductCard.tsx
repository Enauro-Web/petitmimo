import Link from "next/link";
import Image from "next/image";
import type { ProductCardData } from "@/lib/products";

export function ProductCard({ product }: { product: ProductCardData }) {
  const price = Number(product.basePrice);
  const uniqueColors = product.variants
    .filter((v) => v.color)
    .slice(0, 5);

  return (
    <Link
      href={`/producto/${product.slug}`}
      className="group flex flex-col bg-white rounded-2xl border border-stone-100 hover:border-rose-200 hover:shadow-lg hover:shadow-rose-100/40 transition-all duration-200 overflow-hidden"
    >
      {/* Imagen */}
      <div className="aspect-square bg-linear-to-br from-rose-50 to-amber-50 relative overflow-hidden">
        {product.images[0] ? (
          <Image
            src={product.images[0].url}
            alt={product.images[0].alt ?? product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-6xl opacity-20 select-none">
            {product.category.slug === "chupetes-personalizados" && "🍭"}
            {product.category.slug === "biberones-personalizados" && "🍼"}
            {product.category.slug === "ropita-bebe" && "👕"}
            {product.category.slug === "mantitas-arrullos" && "🧸"}
            {product.category.slug === "canastillas-regalo" && "🎁"}
          </div>
        )}

        {product.isPersonalizable && (
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-rose-600 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide shadow-sm">
            ✏️ Personalizable
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-[10px] text-stone-400 uppercase tracking-wider mb-1">
          {product.category.name}
        </p>
        <h3 className="text-sm font-semibold text-stone-800 leading-snug group-hover:text-rose-600 transition-colors line-clamp-2 flex-1">
          {product.name}
        </h3>

        {/* Swatches de color */}
        {uniqueColors.length > 0 && (
          <div className="flex gap-1.5 mt-3">
            {uniqueColors.map((v, i) => (
              <span
                key={i}
                className="w-4 h-4 rounded-full border-2 border-white shadow-sm ring-1 ring-stone-200"
                style={{ backgroundColor: v.color! }}
                title={v.color!}
              />
            ))}
            {product.variants.length > 5 && (
              <span className="text-[10px] text-stone-400 self-center">
                +{product.variants.length - 5}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mt-3">
          <p className="text-base font-bold text-stone-900">
            {price.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}
          </p>
          <span className="text-xs text-stone-400 group-hover:text-rose-500 transition-colors font-medium">
            Ver →
          </span>
        </div>
      </div>
    </Link>
  );
}
