import type { ReactNode } from "react";
import { pageMetadata } from "../seo";
import SeoData from "../components/seo-data";

export const metadata = pageMetadata("/about");

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <SeoData path="/about" />
      {children}
    </>
  );
}
