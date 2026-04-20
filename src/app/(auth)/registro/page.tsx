import { RegisterForm } from "@/components/auth/RegisterForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crear cuenta | Petit&Co",
  description: "Regístrate en Petit&Co y accede a tus pedidos, lista de deseos y más.",
};

export default function RegistroPage() {
  return <RegisterForm />;
}
