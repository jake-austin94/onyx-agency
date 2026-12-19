import type { Metadata } from "next";
import { brand } from "@/content/brand";
import { editorial } from "@/lib/agency";
import { Header, Guide } from "@/components/studio/navigation";
import { Footer } from "@/components/studio/shared";
import "./globals.css";
export const metadata: Metadata = {
  description: brand.description,
  icons: { icon: "/favicon.svg" },
  metadataBase: new URL(brand.origin),
};
export const dynamic = "force-dynamic";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { name } = await editorial();
  return (
    <html lang="en-GB">
      <body id="top">
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header name={name} />
        <main id="main">{children}</main>
        <Footer name={name} />
        <Guide name={name} />
      </body>
    </html>
  );
}
