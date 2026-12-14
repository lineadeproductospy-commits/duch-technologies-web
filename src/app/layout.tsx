import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import Script from "next/script";
import { URL_SITIO } from "@/lib/negocio";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const TITULO = "DUCH Technologies | Páginas web a medida para negocios en Paraguay";
const DESCRIPCION =
  "Diseñamos y programamos páginas web para comercios, salones, empresas e inmobiliarias de Paraguay: landings, sitios corporativos, agenda de turnos online y maquetas 3D. Pedí tu presupuesto por WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: TITULO,
  description: DESCRIPCION,
  keywords: [
    "páginas web Paraguay",
    "diseño web Paraguay",
    "página web para negocio",
    "agenda de turnos online",
    "maqueta 3D inmobiliaria",
    "DUCH Technologies",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Páginas web que hacen que tus clientes te escriban | DUCH Technologies",
    description:
      "Landings, sitios corporativos, agenda de turnos y maquetas 3D para negocios de Paraguay. Presupuesto por WhatsApp.",
    url: URL_SITIO,
    siteName: "DUCH Technologies",
    type: "website",
    locale: "es_PY",
    images: [
      {
        url: "/images/og-duch.jpg",
        width: 1200,
        height: 630,
        alt: "DUCH Technologies: páginas web a medida. Maqueta 3D de Residencias 128 con los pisos separados.",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#f3f5f8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PY" className={`${fraunces.variable} ${instrumentSans.variable} ${plexMono.variable} antialiased`}>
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
