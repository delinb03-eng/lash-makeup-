import type { MetadataRoute } from "next";
import { pages, publicSiteUrl } from "./seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!publicSiteUrl) return [];
  return Object.keys(pages).map((path) => ({ url: new URL(path, publicSiteUrl).href }));
}
