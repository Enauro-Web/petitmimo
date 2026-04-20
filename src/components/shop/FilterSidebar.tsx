"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type FilterOption = { value: string; label: string };

type Props = {
  colors: FilterOption[];
  sizes: FilterOption[];
};

const SORT_OPTIONS = [
  { value: "novedad", label: "Más recientes" },
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "precio-desc", label: "Precio: mayor a menor" },
];

export function FilterSidebar({ colors, sizes }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeColor = searchParams.get("color") ?? "";
  const activeSize = searchParams.get("size") ?? "";
  const activeSort = searchParams.get("sort") ?? "novedad";
  const activeCount = [activeColor, activeSize].filter(Boolean).length;

  const setParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("pagina");
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const clearAll = () => {
    router.push(pathname, { scroll: false });
  };

  const toggle = (key: string, value: string, current: string) => {
    setParam(key, current === value ? "" : value);
  };

  return (
    <aside className="w-56 shrink-0 space-y-6">
      {/* Header filtros */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-stone-800">
          Filtros
          {activeCount > 0 && (
            <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
              {activeCount}
            </span>
          )}
        </span>
        {activeCount > 0 && (
          <button
            onClick={clearAll}
            className="text-xs text-rose-500 hover:text-rose-600 transition font-medium"
          >
            Limpiar
          </button>
        )}
      </div>

      {/* Ordenar */}
      <div>
        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">
          Ordenar por
        </p>
        <div className="space-y-1">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setParam("sort", opt.value === "novedad" ? "" : opt.value)}
              className={`w-full text-left text-sm px-3 py-2 rounded-xl transition-colors ${
                activeSort === opt.value
                  ? "bg-rose-100 text-rose-700 font-medium"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Colores */}
      {colors.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-3">
            Color
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c.value}
                onClick={() => toggle("color", c.value, activeColor)}
                title={c.label}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  activeColor === c.value
                    ? "border-rose-500 scale-110 shadow-md"
                    : "border-white shadow-sm ring-1 ring-stone-200 hover:scale-105"
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>
          {activeColor && (
            <button
              onClick={() => setParam("color", "")}
              className="mt-2 text-xs text-stone-400 hover:text-rose-500 transition"
            >
              Quitar filtro color
            </button>
          )}
        </div>
      )}

      {/* Tallas */}
      {sizes.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">
            Talla / Tamaño
          </p>
          <div className="flex flex-wrap gap-1.5">
            {sizes.map((s) => (
              <button
                key={s.value}
                onClick={() => toggle("size", s.value, activeSize)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                  activeSize === s.value
                    ? "bg-rose-500 text-white border-rose-500"
                    : "bg-white text-stone-600 border-stone-200 hover:border-rose-300 hover:text-rose-600"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
