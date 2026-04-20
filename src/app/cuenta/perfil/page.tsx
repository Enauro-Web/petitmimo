import { auth } from "@/lib/auth";
import type { Metadata } from "next";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "Mis datos | Petit&Co" };

export default async function MisDatosPage() {
  const session = await auth();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h1 className="text-lg font-semibold text-gray-800">Mis datos</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Actualiza tu información personal.
        </p>
      </div>

      <ProfileForm
        initialName={session!.user.name ?? ""}
        email={session!.user.email ?? ""}
      />
    </div>
  );
}
