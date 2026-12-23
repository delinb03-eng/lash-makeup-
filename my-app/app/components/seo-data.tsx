import { pageStructuredData, type PagePath } from "../seo";

export default function SeoData({ path }: { path: PagePath }) {
  const data = pageStructuredData(path);
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
