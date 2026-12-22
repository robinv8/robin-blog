import type { Metadata } from "next";
import { getAllPosts } from "@/lib/notion";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { PageShell, PageHero } from "../components/Page";
import SearchClient from "./SearchClient";

export const metadata: Metadata = {
  title: "搜索",
  description: "搜索所有文章",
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
