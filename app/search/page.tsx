import { sectionMetadata } from "@/lib/metadata";
import { getAllPosts } from "@/lib/notion";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { PageShell, PageHero } from "../components/Page";
import SearchClient from "./SearchClient";

export const revalidate = 300;
export const metadata = {
  ...sectionMetadata("/search", "按标题、摘要或标签搜索文章。"),
  robots: { index: false, follow: true },
};

export default async function SearchPage() {
  const posts = (await getAllPosts({ onlyPost: true })) ?? [];

  return (
    <PageShell>
      <SiteHeader />
      <main>
        <PageHero zh="搜索" en="Search" />
        <SearchClient posts={posts} />
      </main>
      <Footer />
    </PageShell>
  );
}
