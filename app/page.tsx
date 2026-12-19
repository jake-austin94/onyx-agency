import { Hero } from "@/components/studio/workflows";
import { Explore, Process } from "@/components/studio/explorer";
import {
  Pitch,
  DemoSection,
  Sectors,
  FAQ,
  Tools,
} from "@/components/studio/sections";
import { CTA } from "@/components/studio/shared";
import { brand } from "@/content/brand";
import { editorial } from "@/lib/agency";
export async function generateMetadata() {
  const { name } = await editorial();
  return {
    title: name + " | " + brand.descriptor,
    alternates: { canonical: brand.origin },
    openGraph: {
      title: name + " | " + brand.descriptor,
      description: brand.description,
      images: ["/architecture.webp"],
    },
  };
}
export default function Home() {
  return (
    <>
      <Hero />
      <Explore />
      <DemoSection />
      <Process />
      <Pitch />
      <Sectors />
      <Tools />
      <FAQ />
      <CTA />
    </>
  );
}
