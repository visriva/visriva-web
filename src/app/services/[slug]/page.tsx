import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ServiceDetailPage } from "@/components/ServiceDetailPage";
import { servicePagePath } from "@/lib/service-seo-url";
import { pageMeta } from "@/lib/seo";
import { getPublishedCatalog } from "@/lib/services-catalog";
import { fallbackServices } from "@/lib/services-fallback";

const RESERVED_SLUGS = new Set([
  "photo-booth",
  "ai-photo-booth",
  "magnet-station",
  "tote-tshirt-station",
  "mug-printing",
  "keychain-station",
]);

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 120;

export async function generateStaticParams() {
  return fallbackServices
    .filter((service) => servicePagePath(service) === `/services/${service.id}`)
    .map((service) => ({ slug: service.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (RESERVED_SLUGS.has(slug)) return {};
  const catalog = await getPublishedCatalog();
  const service = catalog.getService(slug);
  if (!service) return {};
  const path = servicePagePath(service);
  return pageMeta(
    `${service.name} | Visriva Live Station`,
    service.summary.slice(0, 160),
    path,
  );
}

export default async function ServiceSlugPage({ params }: Props) {
  const { slug } = await params;
  if (RESERVED_SLUGS.has(slug)) {
    notFound();
  }

  const catalog = await getPublishedCatalog();
  const service = catalog.getService(slug);
  if (!service) notFound();

  const canonical = servicePagePath(service);
  if (canonical !== `/services/${slug}`) {
    redirect(canonical);
  }

  return <ServiceDetailPage service={service} />;
}