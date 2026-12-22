import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/date";
import { T } from "../../components/LangProvider";
import styles from "../Album.module.css";
import { getAllPosts, getPostBlocks } from "@/lib/notion";
import { Post } from "@/schema/post";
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const posts = (await getAllPosts({ onlyPhotography: true })) as Post[];
  const post = posts?.find((t) => t.slug === slug);

  if (!post) {
    return { title: "Album not found" };
  }

  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      images: post.page_cover ? [post.page_cover] : undefined,
    },
  };
}

export async function generateStaticParams() {
  const posts = (await getAllPosts({ onlyPhotography: true })) as Post[];
  return (
    posts?.map((post) => ({
      slug: post.slug,
    })) || []
  );
}

export default async function PhotographyDetail({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const posts = (await getAllPosts({ onlyPhotography: true })) as Post[];
  const post = posts?.find((t) => t.slug === slug);

  if (!post) {
    notFound();
  }

  const blockMap = await getPostBlocks(post.id);

  return (
    <PageShell>
      <SiteHeader />

      <main>
        <PageHero
          zh={post.title ?? "相册"}
          en={post.title ?? "Album"}
          desc={post.summary}
          aside={<time dateTime={formatDate(post.date)}>{formatDate(post.date).replaceAll("-", ".")}</time>}
        />
        <article className={`notion-content ${styles.detail}`}>
          <NotionPageRenderer recordMap={blockMap} />
        </article>
        <Link href="/photography" className="mt-10 inline-block text-sm text-bl-muted hover:text-bl-acc">
          <T zh="← 全部相册" en="← All albums" />
        </Link>
      </main>
      <Footer />
    </PageShell>
  );
}
