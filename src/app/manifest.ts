import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PasarKarya Nusantara",
    short_name: "PasarKarya",
    description:
      "Marketplace multi-vendor UMKM & kerajinan lokal Indonesia dengan pembayaran terpusat escrow.",
    start_url: "/",
    display: "standalone",
    background_color: "#f9fafb",
    theme_color: "#047857",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-192x192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        src: "/icon-512x512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
      },
    ],
  };
}
