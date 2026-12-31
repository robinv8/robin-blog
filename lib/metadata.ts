import type { Metadata } from "next";
import { pageTitles } from "@/content/pageTitles";
import ogImages from "@/lib/generated/og.json";
import type { Lang } from "@/lib/i18n";
import { siteConfig } from "@/site.config";

export function shareImage(path: string) {
  return new URL(ogImages[path] ?? ogImages["/"], siteConfig.link).href;
}

export function pageMetadata(
  path: string,
  title: string,
  description = siteConfig.description,
  { lang = "zh", publishedTime, bilingual }: { bilingual?: boolean; lang?: Lang; publishedTime?: string } = {},
): Metadata {
  const url = new URL(path, siteConfig.link).href;
  const zh = new URL(path.replace(/^\/en(?=\/|$)/, "") || "/", siteConfig.link);
  const en = new URL("/en" + (zh.pathname === "/" ? "" : zh.pathname), siteConfig.link);
  const image = {
    url: shareImage(path),
    alt: path === "/" || path === "/en" ? siteConfig.title : `${title} | ${siteConfig.title}`,
  };
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: bilingual ? { "zh-CN": zh.href, en: en.href, "x-default": zh.href } : undefined,
      types: { "application/rss+xml": "/feed" },
    },
    openGraph: {
      title, description, url,
      siteName: siteConfig.title,
      locale: lang === "en" ? "en_US" : "zh_CN",
      images: [{ ...image, width: 1200, height: 630, type: "image/jpeg" }],
      ...(publishedTime ? { type: "article", publishedTime } : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function sectionMetadata(path: keyof typeof pageTitles, description: string) {
  return pageMetadata(path, pageTitles[path].zh, description);
}
