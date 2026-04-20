"use client";

import Image from "next/image";
import { useState } from "react";

type ImageItem = { url: string; alt: string | null; id: string };

export function ProductGallery({
  images,
  productName,
  categorySlug,
}: {
  images: ImageItem[];
  productName: string;
  categorySlug: string;
}) {
  const [active, setActive] = useState(0);

  const EMOJI: Record<string, string> = {
    "chupetes-personalizados": "🍭",
    "biberones-personalizados": "🍼",
    "ropita-bebe": "👕",
    "mantitas-arrullos": "🧸",
    "canastillas-regalo": "🎁",
  };

  const hasImages = images.length > 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Imagen principal */}
      <div className="aspect-square rounded-2xl overflow-hidden bg-linear-to-br from-rose-50 to-amber-50 relative">
        {hasImages ? (
          <Image
            src={images[active].url}
            alt={images[active].alt ?? productName}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-8xl opacity-20 select-none">
            {EMOJI[categorySlug] ?? "🎁"}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setActive(i)}
              className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                i === active ? "border-rose-400 scale-105" : "border-transparent hover:border-rose-200"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt ?? `Vista ${i + 1}`}
                fill
                className="object-cover"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
