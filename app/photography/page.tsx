import { sectionMetadata } from "@/lib/metadata";
import { albumTitle } from "@/content/pageTitles";
import { roll } from "@/content/prints";
import { siteConfig } from "@/site.config";
import { JsonLd } from "../components/StructuredData";
import Link from "next/link";
import { getAllPosts } from "@/lib/notion";
import { WORKS } from "@/lib/projects";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { PageShell } from "../components/Page";
import { T } from "../components/LangProvider";
import Darkroom from "./Darkroom";
import styles from "./Darkroom.module.css";

export const revalidate = 300;
export const metadata = sectionMetadata("/photography", "用我做的「出片」冲洗出来的照片。按住看原片，松开看成片。");

export default async function Photography() {
  const albums = await getAllPosts({ onlyPhotography: true });
  const dipian = WORKS.find(work => work.id === "dipian");
  return (
    <PageShell>
      <SiteHeader />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ImageGallery",
        name: "出片",
        url: `${siteConfig.link}/photography`,
        image: roll.map(({ title, developed, alt, caption }, index) => ({
          "@type": "ImageObject",
          url: `${siteConfig.link}/photography#frame-${index + 1}`,
          contentUrl: new URL(developed.src, siteConfig.link).href,
          name: title.zh,
          description: alt.zh,
          caption: caption.zh,
        })),
      }} />
      <main className={styles.page}>
        <Darkroom />
        <div className={styles.credits}>
          <p>
            <T zh="由我做的「" en="Developed with my app " />
            <a href={dipian?.url ?? "/projects#dipian"} target="_blank" rel="noopener noreferrer">
              <T zh={dipian?.zh ?? "出片"} en={dipian?.en ?? "Chupian"} />
            </a>
            <T zh="」冲洗而成。" en="." />
          </p>
          <Link href="/projects/chupian">
            <T zh="出片的创作记录" en="Making Chupian" /> <span aria-hidden>→</span>
          </Link>
          {albums?.map(album => (
            <Link key={album.id} href={`/photography/${encodeURIComponent(album.slug ?? album.id)}`}>
              <T {...albumTitle(album.title)} /> <span aria-hidden>→</span>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
