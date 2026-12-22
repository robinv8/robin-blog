import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "./components/Header";
import Footer from "./components/Footer";
import { PageShell } from "./components/Page";
import { T } from "./components/LangProvider";

export const metadata: Metadata = { title: "404" };

export default function NotFound() {
  return (
    <PageShell>
      <SiteHeader />
      <main className="flex flex-1 flex-col justify-center py-20">
        <p className="mb-4 font-serif text-2xl text-bl-acc">404</p>
        <h1 className="font-serif text-4xl leading-tight sm:text-5xl">
          <T zh="找不到这一页" en="Page not found" />
        </h1>
        <p className="mt-5 text-bl-soft">
          <T zh="如果你在找一篇旧文章，可以试试搜索。" en="Looking for an older post? Try searching the archive." />
        </p>
        <div className="mt-8 flex flex-wrap gap-6 text-sm">
          <Link href="/"><T zh="回首页" en="Home" /></Link>
          <Link href="/posts"><T zh="全部文章" en="All posts" /></Link>
          <Link href="/search" className="text-bl-acc"><T zh="搜索文章 →" en="Search →" /></Link>
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
