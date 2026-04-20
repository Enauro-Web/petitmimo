import Link from "next/link";

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <header className="bg-white border-b border-stone-100 px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-rose-700 tracking-tight" style={{ fontFamily: "var(--font-playfair)" }}>
          Petit<span className="text-rose-400">&amp;</span>Co
        </Link>
        <div className="flex items-center gap-4 text-xs text-stone-400">
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Pago seguro
          </span>
          <Link href="/catalogo" className="hover:text-stone-600 transition">
            ← Seguir comprando
          </Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
