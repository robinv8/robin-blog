import type { Metadata } from "next";
import { pageTitles } from "@/content/pageTitles";
import { siteConfig } from "@/site.config";

export function pageMetadata(
  path: string, title: string, description = siteConfig.description, image?: string,
): Metadata {
  const url = new URL(path, siteConfig.link).href;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": "/feed" },
    },
    openGraph: {
      title, description, url,
      type: "website",
      siteName: siteConfig.title,
      locale: "zh_CN",
      images: image ? [image] : undefined,
    },
  };
}

export function sectionMetadata(path: keyof typeof pageTitles, description: string) {
  return pageMetadata(path, pageTitles[path].zh, description);
}
