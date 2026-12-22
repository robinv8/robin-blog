import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/content/profile";
import { getAllPosts } from "@/lib/notion";
import { siteConfig } from "@/site.config";
import { T } from "../components/LangProvider";
import NotionContentPage from "../components/NotionContentPage";
import { SectionLabel } from "../components/Page";
import PostList from "../components/PostList";

export const revalidate = 60;
export const metadata: Metadata = { title: "关于" };

export default async function AboutPage() {
  const stories = ["new_friend", "Making coffee", "speech-control-lamp", "first-time-writing-code"];
  const posts = (await getAllPosts({ onlyPost: true }))?.filter(p => p.slug && stories.includes(p.slug));

  return (
    <NotionContentPage slug="about" zh="关于我" en="About me">
      <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[15px] text-bl-soft">
        <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
        <a href={profile.links.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
      </div>
      {posts?.length ? (
        <section className="mt-14 md:mt-20">
          <SectionLabel
            zh="几篇旧文"
            en="From the archive"
            aside={<Link href="/posts"><T zh="全部文章 →" en="All posts →" /></Link>}
          />
          <PostList posts={posts} />
        </section>
      ) : null}
    </NotionContentPage>
  );
}
