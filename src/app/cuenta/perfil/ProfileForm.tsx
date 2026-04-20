"use client";

import { useActionState } from "react";
import { updateProfile, updatePassword } from "@/actions/cuenta";

type ActionResult = { error?: string; success?: string };

export function ProfileForm({
  initialName,
  email,
}: {
  initialName: string;
  email: string;
}) {
  const [profileState, profileAction, profilePending] = useActionState<
    ActionResult,
    FormData
  >(updateProfile, {});

  const [passwordState, passwordAction, passwordPending] = useActionState<
    ActionResult,
    FormData
  >(updatePassword, {});

  return (
    <>
      {/* Información personal */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-medium text-gray-800 mb-4">Información personal</h2>
        <form action={profileAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre completo
            </label>
            <input
              name="name"
              type="text"
              defaultValue={initialName}
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              disabled
              readOnly
              className="w-full border border-gray-100 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">
              El email no se puede cambiar.
            </p>
          </div>

          {profileState.error && (
            <p className="text-sm text-red-500">{profileState.error}</p>
          )}
          {profileState.success && (
            <p className="text-sm text-emerald-600">{profileState.success}</p>
          )}

          <button
            type="submit"
            disabled={profilePending}
            className="bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
          >
            {profilePending ? "Guardando…" : "Guardar cambios"}
          </button>
        </form>
      </div>

      {/* Cambiar contraseña */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-medium text-gray-800 mb-4">Cambiar contraseña</h2>
        <form action={passwordAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contraseña actual
            </label>
            <input
              name="currentPassword"
              type="password"
              required
              autoComplete="current-password"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nueva contraseña
            </label>
            <input
              name="newPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Repetir nueva contraseña
            </label>
            <input
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          {passwordState.error && (
            <p className="text-sm text-red-500">{passwordState.error}</p>
          )}
          {passwordState.success && (
            <p className="text-sm text-emerald-600">{passwordState.success}</p>
          )}

          <button
            type="submit"
            disabled={passwordPending}
            className="bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
          >
            {passwordPending ? "Actualizando…" : "Cambiar contraseña"}
          </button>
        </form>
      </div>
    </>
  );
}
