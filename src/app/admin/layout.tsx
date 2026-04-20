import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logoutAction } from "@/actions/auth";

const NAV = [
  { href: "/admin",           label: "Dashboard",  icon: "◈" },
  { href: "/admin/pedidos",   label: "Pedidos",    icon: "📦" },
  { href: "/admin/productos", label: "Productos",  icon: "🏷️" },
  { href: "/admin/clientes",  label: "Clientes",   icon: "👤" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/");

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-stone-900 flex flex-col fixed top-0 left-0 h-full z-30">
        <div className="px-6 py-5 border-b border-stone-800">
          <Link href="/" className="text-lg font-bold text-white tracking-tight" style={{ fontFamily: "var(--font-playfair)" }}>
            Petit<span className="text-rose-400">&amp;</span>Co
          </Link>
          <p className="text-xs text-stone-500 mt-0.5">Panel de administración</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-stone-800 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-stone-500 hover:text-white hover:bg-stone-800 transition-colors"
          >
            <span>🌐</span> Ver tienda
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-stone-500 hover:text-red-400 hover:bg-stone-800 transition-colors text-left"
            >
              <span>↩</span> Cerrar sesión
            </button>
          </form>
        </div>
      </aside>

      {/* Content */}
      <div className="ml-60 flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-white border-b border-stone-100 px-6 h-14 flex items-center justify-between">
          <div />
          <div className="flex items-center gap-2 text-sm text-stone-500">
            <span className="w-7 h-7 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-bold text-xs">
              {session.user.name?.charAt(0).toUpperCase()}
            </span>
            <span className="font-medium text-stone-700">{session.user.name}</span>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
