import type { Metadata } from "next";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { PageShell, PageHero } from "../components/Page";
import { T } from "../components/LangProvider";
import { getAllPosts } from "@/lib/notion";
import { formatDate } from "@/lib/date";
import AlbumPreview from "./AlbumPreview";

export const revalidate = 300;
export const metadata: Metadata = { title: "摄影", description: "Robin Ren 的相册。" };

export default async function Photography() {
  const albums = await getAllPosts({ onlyPhotography: true });
  return (
    <PageShell>
      <SiteHeader />
      <main>
        <PageHero zh="摄影" en="Photography" />
        <div className="space-y-16">
          {albums?.length ? albums.map(album => (
            <AlbumPreview
              key={album.id}
              href={`/photography/${encodeURIComponent(album.slug ?? album.id)}`}
              title={album.title ?? ""}
              date={formatDate(album.date)}
              images={album.albumImages ?? (album.page_cover ? [album.page_cover] : [])}
            />
          )) : <p className="text-bl-muted"><T zh="暂时没有相册。" en="No albums yet." /></p>}
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
