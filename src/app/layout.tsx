import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";

import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "Viajes AI · Planificador inteligente de viajes",
  description:
    "Diseña viajes inolvidables con itinerarios generados por IA, presupuesto inteligente y recomendaciones profundas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${jakarta.variable} ${playfair.variable} bg-sand text-slate-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}
