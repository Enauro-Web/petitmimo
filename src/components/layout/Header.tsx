"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CartIconButton } from "@/components/shop/CartIconButton";

const NAV_LINKS = [
  { label: "Catálogo", href: "/catalogo" },
  { label: "Chupetes", href: "/catalogo/chupetes-personalizados" },
  { label: "Canastillas", href: "/catalogo/canastillas-regalo" },
  { label: "Sobre nosotras", href: "/sobre-nosotras" },
];

export function Header({ userSession }: { userSession?: { name?: string | null } | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-[#fffbf8]/95 backdrop-blur-sm border-b border-rose-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex-shrink-0 group">
            <span className="text-xl font-bold tracking-tight text-rose-700 group-hover:text-rose-600 transition" style={{ fontFamily: "var(--font-playfair)" }}>
              Petit<span className="text-rose-400">&amp;</span>Co
            </span>
          </Link>

          {/* Nav desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? "bg-rose-100 text-rose-700"
                    : "text-stone-600 hover:text-rose-600 hover:bg-rose-50"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Acciones */}
          <div className="flex items-center gap-1">
            {/* Buscar */}
            <Link
              href="/buscar"
              aria-label="Buscar productos"
              className="p-2.5 rounded-full text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
            </Link>

            {/* Cuenta */}
            <Link
              href={userSession ? "/cuenta" : "/login"}
              aria-label={userSession ? "Mi cuenta" : "Iniciar sesión"}
              className="p-2.5 rounded-full text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0zM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </Link>

            {/* Carrito */}
            <CartIconButton />

            {/* Hamburger mobile */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Abrir menú"
              className="md:hidden p-2.5 rounded-full text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition ml-1"
            >
              {mobileOpen ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Menú mobile */}
      {mobileOpen && (
        <div className="md:hidden border-t border-rose-100 bg-[#fffbf8] px-4 py-4 space-y-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                pathname === link.href
                  ? "bg-rose-100 text-rose-700"
                  : "text-stone-600 hover:bg-rose-50 hover:text-rose-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="border-t border-rose-100 pt-3 mt-3">
            <Link
              href={userSession ? "/cuenta" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-3 rounded-xl text-sm font-medium text-stone-600 hover:bg-rose-50 hover:text-rose-600 transition"
            >
              {userSession ? `Mi cuenta (${userSession.name?.split(" ")[0]})` : "Iniciar sesión"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
