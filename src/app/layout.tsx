import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Petit&Co — Puericultura y Regalos Personalizados para Bebés",
    template: "%s | Petit&Co",
  },
  description:
    "Chupetes, biberones, ropita y canastillas personalizadas para bebés. Regalos únicos con nombre para recién nacidos. Envío en 48h.",
  metadataBase: new URL("https://www.petitco.es"),
  openGraph: {
    siteName: "Petit&Co",
    locale: "es_ES",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${playfair.variable} ${dmSans.variable}`}>
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
