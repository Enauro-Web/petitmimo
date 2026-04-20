"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";

export function PaginationBar({
  pageCount,
  currentPage,
}: {
  pageCount: number;
  currentPage: number;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const buildHref = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page === 1) params.delete("pagina");
    else params.set("pagina", String(page));
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Paginación">
      <Link
        href={buildHref(currentPage - 1)}
        aria-disabled={currentPage === 1}
        className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
          currentPage === 1
            ? "text-stone-300 pointer-events-none"
            : "text-stone-600 hover:bg-rose-50 hover:text-rose-600"
        }`}
      >
        ← Anterior
      </Link>

      {pages.map((p) => (
        <Link
          key={p}
          href={buildHref(p)}
          className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm font-medium transition-colors ${
            p === currentPage
              ? "bg-rose-500 text-white"
              : "text-stone-600 hover:bg-rose-50 hover:text-rose-600"
          }`}
        >
          {p}
        </Link>
      ))}

      <Link
        href={buildHref(currentPage + 1)}
        aria-disabled={currentPage === pageCount}
        className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
          currentPage === pageCount
            ? "text-stone-300 pointer-events-none"
            : "text-stone-600 hover:bg-rose-50 hover:text-rose-600"
        }`}
      >
        Siguiente →
      </Link>
    </nav>
  );
}
