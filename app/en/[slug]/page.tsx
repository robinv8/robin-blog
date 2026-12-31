import { notFound, permanentRedirect } from "next/navigation";
import { getAllPosts } from "@/lib/notion";
import { postPath, postsForLang } from "@/lib/i18n";

async function legacyTargets() {
  return postsForLang(await getAllPosts({ onlyPost: true }) ?? [], "en");
}

export async function generateStaticParams() {
  const posts = await legacyTargets();
  return posts.flatMap(({ slug }) => slug ? [{ slug }] : []);
}

export default async function LegacyEnglishPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = await legacyTargets();
  const target = posts.find(post => encodeURIComponent(post.slug ?? post.id) === slug || post.slug === slug);
  if (!target) notFound();
  permanentRedirect(postPath(target));
}
