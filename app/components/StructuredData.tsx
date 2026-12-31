import { profile } from "@/content/profile";
import type { Lang } from "@/lib/i18n";
import { shareImage } from "@/lib/metadata";
import { WORKS } from "@/lib/projects";
import type { Post } from "@/schema/post";
import { siteConfig } from "@/site.config";

const origin = siteConfig.link;
const person = {
  "@type": "Person",
  "@id": origin + "/about#robin",
  name: siteConfig.title,
  url: origin + "/about",
  jobTitle: "Founding Engineer",
  worksFor: { "@type": "Organization", name: "MindFly Lab" },
  sameAs: Object.values(profile.links),
};

export function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export function WebsiteSchema() {
  return <JsonLd data={{
    "@type": "WebSite", "@id": origin + "/#website", url: origin + "/",
    name: siteConfig.title, inLanguage: ["zh-CN", "en"], author: person,
  }} />;
}

export function ProfileSchema() {
  return <JsonLd data={{ "@type": "ProfilePage", url: person.url, mainEntity: person }} />;
}

export function ProjectsSchema() {
  return <JsonLd data={{
    "@type": "ItemList", name: "个人项目",
    itemListElement: WORKS.map((work, index) => ({
      "@type": "ListItem", position: index + 1,
      item: {
        "@type": work.kind === "writing" ? "CreativeWork" : "SoftwareApplication",
        name: work.zh, url: work.url, description: work.descZh, author: person,
        operatingSystem: work.kind === "android" ? "Android" : undefined,
      },
    })),
  }} />;
}

export function Breadcrumbs({ links }: { links: [string, string][] }) {
  return <JsonLd data={{
    "@type": "BreadcrumbList",
    itemListElement: links.map(([name, path], index) => ({
      "@type": "ListItem", position: index + 1, name, item: origin + path,
    })),
  }} />;
}

export function ArticleSchema({ post, description, path, lang }: {
  post: Post; description: string; path: string; lang: Lang;
}) {
  const title = post.title || post.slug || post.id;
  const english = lang === "en";
  return <>
    <JsonLd data={{
      "@type": "BlogPosting", headline: title, description, author: person,
      mainEntityOfPage: origin + path, image: shareImage(path),
      inLanguage: english ? "en" : "zh-CN",
      datePublished: new Date(post.date).toISOString(),
      dateModified: post.lastEditedTime ? new Date(post.lastEditedTime).toISOString() : undefined,
    }} />
    <Breadcrumbs links={english
      ? [[siteConfig.title, "/en"], [title, path]]
      : [[siteConfig.title, "/"], ["写作", "/posts"], [title, path]]} />
  </>;
}
