import type { ReactNode } from "react";
import { pageMetadata } from "../seo";
import SeoData from "../components/seo-data";

export const metadata = pageMetadata("/gallery");

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <SeoData path="/gallery" />
      {children}
    </>
  );
}
