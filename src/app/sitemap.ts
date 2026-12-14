import type { MetadataRoute } from "next";

import { URL_SITIO } from "@/lib/negocio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: URL_SITIO, changeFrequency: "monthly", priority: 1 },
    { url: `${URL_SITIO}/empleado-de-whatsapp`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${URL_SITIO}/privacidad`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
