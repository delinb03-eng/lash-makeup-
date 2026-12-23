import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { metadataBase, pageMetadata, publicSiteUrl, siteName } from "./seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase,
  ...pageMetadata("/"),
  applicationName: siteName,
  icons: {
    icon: [{ url: "/brand-logo.png", type: "image/png", sizes: "512x512" }],
    apple: [{ url: "/brand-logo.png", sizes: "512x512" }],
  },
  robots: {
    index: Boolean(publicSiteUrl),
    follow: true,
    googleBot: { index: Boolean(publicSiteUrl), follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
