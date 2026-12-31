import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import Script from "next/script";
import { URL_SITIO } from "@/lib/negocio";
import "./globals.css";

const monaSans = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const TITULO = "Páginas web y diseño web en Paraguay | DUCH";
const DESCRIPCION =
  "DUCH hace páginas web a medida para negocios y empresas de Paraguay: diseño web, agenda de turnos online y maquetas 3D. Pedí tu presupuesto por WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Páginas web que hacen que tus clientes te escriban | DUCH",
    description:
      "Landings, sitios corporativos, agenda de turnos y maquetas 3D para negocios de Paraguay. Presupuesto por WhatsApp.",
    url: URL_SITIO,
    siteName: "DUCH",
    type: "website",
    locale: "es_PY",
    images: [
      {
        url: "/images/og-duch.jpg",
        width: 1200,
        height: 630,
        alt: "Una cuadra de locales de noche: sobre cada persiana está encendida la página web del negocio. Tu local cierra. Tu página web no.",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#0b1330",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PY" className={`${monaSans.variable} antialiased`}>
      <body>
        {children}
        {/* Contador de visitas de Vercel Web Analytics. El script se sirve desde el propio dominio, por eso la CSP no cambia. */}
        <Script id="vercel-analytics-init" strategy="afterInteractive">
          {"window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };"}
        </Script>
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" defer />
      </body>
    </html>
  );
}
