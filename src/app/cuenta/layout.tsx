import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logoutAction } from "@/actions/auth";

export default async function CuentaLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="w-56 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-8">
              <p className="text-sm font-medium text-gray-800 truncate mb-1">
                {session.user.name}
              </p>
              <p className="text-xs text-gray-400 truncate mb-5">{session.user.email}</p>

              <nav className="space-y-1 text-sm">
                <Link
                  href="/cuenta"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition"
                >
                  Mi cuenta
                </Link>
                <Link
                  href="/cuenta/pedidos"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition"
                >
                  Mis pedidos
                </Link>
                <Link
                  href="/cuenta/perfil"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition"
                >
                  Mis datos
                </Link>
              </nav>

              <div className="border-t border-gray-100 mt-5 pt-4">
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
                  >
                    Cerrar sesión
                  </button>
                </form>
              </div>
            </div>
          </aside>

          {/* Content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
