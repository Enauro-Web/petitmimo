import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Recuperar contraseña | Petit&Co",
};

export default function RecuperarPage() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-8">
      <h1 className="text-xl font-semibold text-gray-800 mb-1">Recuperar contraseña</h1>
      <p className="text-sm text-gray-500 mb-6">
        Introduce tu email y te enviaremos un enlace para restablecer tu contraseña.
      </p>

      <form className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="tu@email.com"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-xl py-3 text-sm transition-colors"
        >
          Enviar enlace
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        <Link href="/login" className="text-rose-500 hover:text-rose-600 font-medium transition">
          ← Volver al inicio de sesión
        </Link>
      </p>
    </div>
  );
}
