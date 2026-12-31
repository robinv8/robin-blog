import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { defaultMapImageUrl, getBlockValue, getTextContent } from "notion-utils";
import type { ExtendedRecordMap } from "notion-types";
import { formatDate } from "@/lib/date";
import { pageMetadata } from "@/lib/metadata";
import { albumTitle } from "@/content/pageTitles";
import { T } from "../../components/LangProvider";
import styles from "../Album.module.css";
import { getAllPosts, getPostBlocks } from "@/lib/notion";
import AlbumGallery, { type AlbumPhoto } from "./AlbumGallery";
import SiteHeader from "../../components/Header";
import Footer from "../../components/Footer";
import { PageShell, PageHero } from "../../components/Page";
import { NotionPageRenderer } from "../../components/NotionPageRenderer";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

// 预渲染时非 ASCII 的动态参数会以 percent-encoded 形式传入，统一解码
function decodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

// The cover lookup stops at three photos. Read the actual album in Notion order.
// Mixed albums keep the full renderer so layouts, links and rich captions survive.
function readAlbum(map: ExtendedRecordMap, id: string) {
  const photos: AlbumPhoto[] = [];
  const children = getBlockValue(map.block[id])?.content ?? [];
  let mixed = false;
  for (const child of children) {
    const block = getBlockValue(map.block[child]);
    if (block?.alive === false) continue;
    if (block?.type !== "image" || block.parent_id !== id) {
      mixed = true;
      continue;
    }
    const source = block.format?.display_source || block.properties?.source?.[0]?.[0];
    const src = typeof source === "string" && defaultMapImageUrl(source, block);
    if (!src) {
      mixed = true;
      continue;
    }
    const caption = getTextContent(block.properties?.caption);
    if (caption || block.content?.length) mixed = true;
    photos.push({ id: child, src, alt: getTextContent(block.properties?.alt_text) || caption });
  }
  return { photos, mixed };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const posts = await getAllPosts({ onlyPhotography: true });
  const post = posts?.find((t) => (t.slug ?? t.id) === slug);

  if (!post) {
    return { title: "Album not found" };
  }

  const title = albumTitle(post.title).zh;
  const description = post.summary?.trim() || `Robin 的摄影相册《${title}》。`;
  return pageMetadata(`/photography/${encodeURIComponent(slug)}`, title, description);
}

export async function generateStaticParams() {
  const posts = await getAllPosts({ onlyPhotography: true });
  return (
    posts?.map((post) => ({
      slug: post.slug ?? post.id,
    })) || []
  );
}

export default async function PhotographyDetail({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const posts = await getAllPosts({ onlyPhotography: true });
  const post = posts?.find((t) => (t.slug ?? t.id) === slug);

  if (!post) {
    notFound();
  }

  const blockMap: ExtendedRecordMap = await getPostBlocks(post.id);
  const { photos, mixed } = readAlbum(blockMap, post.id);
  const title = albumTitle(post.title);

  return (
    <PageShell>
      <SiteHeader title={title} />

      <main>
        <PageHero
          {...title}
          desc={post.summary}
          aside={<time dateTime={formatDate(post.date)}>{formatDate(post.date).replaceAll("-", ".")}</time>}
        />
        <AlbumGallery photos={photos}>
          {(mixed || !photos.length) && (
            <article className={`notion-content ${styles.detail}`}>
              <NotionPageRenderer recordMap={blockMap} />
            </article>
          )}
        </AlbumGallery>
        <Link href="/photography" className={styles.back}>
          <T zh="← 回到出片" en="← Back to prints" />
        </Link>
      </main>
      <Footer />
    </PageShell>
  );
}
