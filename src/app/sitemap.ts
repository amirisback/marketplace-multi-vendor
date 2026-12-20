import type { MetadataRoute } from "next";
import { seoConfig } from "@/lib/seo";
import storesData from "@/data/stores.json";
import productsData from "@/data/products.json";

const staticRoutes = [
  "",
  "/produk",
  "/toko",
  "/keranjang",
  "/checkout",
  "/seller",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${seoConfig.siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));

  const storeEntries: MetadataRoute.Sitemap = storesData.map((store) => ({
    url: `${seoConfig.siteUrl}/toko/${store.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productEntries: MetadataRoute.Sitemap = productsData.map((product) => ({
    url: `${seoConfig.siteUrl}/produk/${product.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticEntries, ...storeEntries, ...productEntries];
}
