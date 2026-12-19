import { pages } from "@/content/pages";
import { brand } from "@/content/brand";
export function GET() {
  const body = ["", ...Object.keys(pages)]
    .map((p) => "<url><loc>" + brand.origin + "/" + p + "</loc></url>")
    .join("");
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      body +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
}
