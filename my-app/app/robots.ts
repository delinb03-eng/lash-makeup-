import type { MetadataRoute } from "next";
import { publicSiteUrl } from "./seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(publicSiteUrl ? { sitemap: new URL("/sitemap.xml", publicSiteUrl).href } : {}),
  };
}
