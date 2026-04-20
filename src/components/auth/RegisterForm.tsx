"use client";

import { useActionState } from "react";
import { registerAction, type AuthState } from "@/actions/auth";
import Link from "next/link";

const initialState: AuthState = {};

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-8">
      <h1 className="text-xl font-semibold text-gray-800 mb-1">Crear cuenta</h1>
      <p className="text-sm text-gray-500 mb-6">Únete a la familia Petit&Co</p>

      <form action={action} className="space-y-4">
        {state.error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
            {state.error}
          </p>
        )}

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
            Nombre
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Tu nombre"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition"
          />
          {state.fieldErrors?.name && (
            <p className="mt-1 text-xs text-red-500">{state.fieldErrors.name[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tu@email.com"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition"
          />
          {state.fieldErrors?.email && (
            <p className="mt-1 text-xs text-red-500">{state.fieldErrors.email[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            placeholder="Mínimo 8 caracteres"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition"
          />
          {state.fieldErrors?.password && (
            <p className="mt-1 text-xs text-red-500">{state.fieldErrors.password[0]}</p>
          )}
        </div>

        <p className="text-xs text-gray-400">
          Al registrarte aceptas nuestra{" "}
          <Link href="/privacidad" className="underline hover:text-gray-600">
            política de privacidad
          </Link>{" "}
          y los{" "}
          <Link href="/terminos" className="underline hover:text-gray-600">
            términos de uso
          </Link>
          .
        </p>

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-medium rounded-xl py-3 text-sm transition-colors"
        >
          {pending ? "Creando cuenta..." : "Crear cuenta"}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="text-rose-500 hover:text-rose-600 font-medium transition">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
