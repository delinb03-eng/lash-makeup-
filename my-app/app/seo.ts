import type { Metadata } from "next";
import { serviceArea, serviceNames, vendorProfiles, verifiedMapsUrl } from "./local-business";

export const siteName = "Lash Makeup Studios";

// Set this to the final public HTTPS origin before publishing.
const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
export const publicSiteUrl = configuredUrl
  ? new URL(configuredUrl).origin
  : undefined;
export const metadataBase = new URL(publicSiteUrl ?? "http://localhost:3000");
export const siteDescription =
  "Explore bridal, editorial, commercial, film and television makeup artistry in Dallas–Fort Worth. Independent Lash Makeup Studios website concept.";

export const pages = {
  "/": { name: "Home", title: "Dallas–Fort Worth Makeup Artist", description: siteDescription },
  "/service": { name: "Services", title: "Bridal & Editorial Makeup Artist in Dallas–Fort Worth", description: "Explore bridal makeup, wedding party and trial enquiries, editorial and commercial beauty, and film and television makeup in Dallas–Fort Worth and surrounding areas." },
  "/gallery": { name: "Gallery", title: "Makeup Gallery and Lookbook", description: "Explore illustrative bridal, editorial, commercial and on-set makeup concepts in the Lash Makeup Studios lookbook." },
  "/about": { name: "About", title: "About Sammie Peterson and Lash Makeup Studios", description: "Learn about Sammie Peterson, makeup artistry across bridal, editorial, commercial and television, and the Dallas–Fort Worth service area." },
  "/contact": { name: "Contact", title: "Makeup Enquiries & Service Area in Dallas–Fort Worth", description: "Makeup enquiries for Dallas, Fort Worth and nearby North Texas venues. Explore bridal, editorial and production makeup, public business profiles and availability information." },
} as const;

export type PagePath = keyof typeof pages;

export function pageMetadata(path: PagePath): Metadata {
  const page = pages[path];
  const title = path === "/" ? `${siteName} | ${page.title}` : `${page.title} | ${siteName}`;
  return {
    title: { absolute: title },
    description: page.description,
    alternates: publicSiteUrl ? { canonical: path } : undefined,
    openGraph: {
      type: "website",
      siteName,
      title,
      description: page.description,
      ...(publicSiteUrl ? { url: path } : {}),
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: siteName }],
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: page.description,
      images: ["/opengraph-image"],
    },
  };
}

export function pageStructuredData(path: PagePath) {
  if (!publicSiteUrl) return null;
  const url = new URL(path, publicSiteUrl).href;
  const homeUrl = new URL("/", publicSiteUrl).href;
  const websiteId = homeUrl + "#website";
  const studioId = homeUrl + "#studio-subject";
  const pageId = url + "#webpage";
  const page = pages[path];
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: homeUrl,
      name: siteName,
      description: siteDescription,
      inLanguage: "en-US",
      image: new URL("/brand-logo.png", publicSiteUrl).href,
      about: { "@id": studioId },
    },
    {
      "@type": "Organization",
      "@id": studioId,
      name: siteName,
      description: "Makeup artistry for bridal, editorial, commercial, film and television in Dallas–Fort Worth.",
      areaServed: { "@type": "Place", name: serviceArea },
      sameAs: [
        ...Object.values(vendorProfiles),
        ...(verifiedMapsUrl ? [verifiedMapsUrl] : []),
      ],
    },
    {
      "@type": path === "/about" ? "AboutPage" : path === "/contact" ? "ContactPage" : path === "/gallery" ? "CollectionPage" : "WebPage",
      "@id": pageId,
      url,
      name: page.title,
      description: page.description,
      isPartOf: { "@id": websiteId },
      about: { "@id": studioId },
      inLanguage: "en-US",
      ...(path === "/" ? {} : { breadcrumb: { "@id": url + "#breadcrumb" } }),
    },
  ];
  if (path !== "/") {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": url + "#breadcrumb",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: homeUrl },
        { "@type": "ListItem", position: 2, name: page.name, item: url },
      ],
    });
  }
  if (path === "/service") {
    graph.push({
      "@type": "ItemList",
      "@id": url + "#services",
      name: "Makeup services",
      itemListElement: serviceNames.map((service, index) => ({
        "@type": "ListItem", position: index + 1,
        item: { "@id": url + "#" + service.id },
      })),
    });
    for (const service of serviceNames) {
      graph.push({
        "@type": "Service",
        "@id": url + "#" + service.id,
        url: url + "#" + service.id,
        name: service.name,
        description: service.description,
        provider: { "@id": studioId },
        areaServed: { "@type": "Place", name: serviceArea },
      });
    }
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
