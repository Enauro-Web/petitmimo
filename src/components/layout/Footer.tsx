import Link from "next/link";

const LINKS = {
  tienda: [
    { label: "Chupetes personalizados", href: "/catalogo/chupetes-personalizados" },
    { label: "Biberones personalizados", href: "/catalogo/biberones-personalizados" },
    { label: "Ropita de bebé", href: "/catalogo/ropita-bebe" },
    { label: "Mantitas y arrullos", href: "/catalogo/mantitas-arrullos" },
    { label: "Canastillas regalo", href: "/catalogo/canastillas-regalo" },
  ],
  ayuda: [
    { label: "Cómo personalizar", href: "/como-personalizar" },
    { label: "Tiempos de envío", href: "/envios" },
    { label: "Devoluciones", href: "/devoluciones" },
    { label: "Preguntas frecuentes", href: "/faq" },
    { label: "Contacto", href: "/contacto" },
  ],
  legal: [
    { label: "Aviso legal", href: "/aviso-legal" },
    { label: "Política de privacidad", href: "/privacidad" },
    { label: "Política de cookies", href: "/cookies" },
    { label: "Términos y condiciones", href: "/terminos" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Marca */}
          <div className="md:col-span-1">
            <span className="text-xl font-bold text-white tracking-tight" style={{ fontFamily: "var(--font-playfair)" }}>
              Petit<span className="text-rose-400">&amp;</span>Co
            </span>
            <p className="mt-3 text-sm text-stone-400 leading-relaxed">
              Regalos personalizados para bebés llenos de amor y ternura. Porque cada recién nacido merece algo único.
            </p>
            <div className="flex gap-3 mt-5">
              <a
                href="https://instagram.com/petitco.es"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram de Petit&Co"
                className="p-2 rounded-lg bg-stone-800 hover:bg-rose-700 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
              <a
                href="https://pinterest.com/petitco"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pinterest de Petit&Co"
                className="p-2 rounded-lg bg-stone-800 hover:bg-rose-700 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
                </svg>
              </a>
            </div>
            {/* Pago */}
            <div className="mt-6">
              <p className="text-xs text-stone-500 mb-2">Pago seguro</p>
              <div className="flex gap-2 text-xs text-stone-500">
                <span className="px-2 py-1 bg-stone-800 rounded">Visa</span>
                <span className="px-2 py-1 bg-stone-800 rounded">Mastercard</span>
                <span className="px-2 py-1 bg-stone-800 rounded">Bizum</span>
              </div>
            </div>
          </div>

          {/* Tienda */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Tienda</h3>
            <ul className="space-y-2.5">
              {LINKS.tienda.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-stone-400 hover:text-rose-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ayuda */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Ayuda</h3>
            <ul className="space-y-2.5">
              {LINKS.ayuda.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-stone-400 hover:text-rose-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">¿Eres mamá o papá?</h3>
            <p className="text-sm text-stone-400 mb-4 leading-relaxed">
              Suscríbete y recibe ideas de regalo, descuentos exclusivos y novedades.
            </p>
            <form className="flex gap-2">
              <input
                type="email"
                placeholder="tu@email.com"
                className="flex-1 min-w-0 bg-stone-800 border border-stone-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-rose-500 transition"
              />
              <button
                type="submit"
                className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap"
              >
                OK
              </button>
            </form>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-stone-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-stone-500">
            © {new Date().getFullYear()} Petit&Co. Todos los derechos reservados.
          </p>
          <nav className="flex flex-wrap gap-4 justify-center">
            {LINKS.legal.map((l) => (
              <Link key={l.href} href={l.href} className="text-xs text-stone-500 hover:text-stone-300 transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
