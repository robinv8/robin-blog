import Link from "next/link";
import { findBridgePhoto, orangeBridge } from "@/content/photography";
import { roll } from "@/content/prints";
import { ProfileSchema } from "../components/StructuredData";
import { pageMetadata } from "@/lib/metadata";
import { getAllPosts } from "@/lib/notion";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { T } from "../components/LangProvider";
import { getNotionContent } from "../components/NotionContentPage";
import { PageHero, PageShell } from "../components/Page";
import Contact from "./Contact";
import PhotoStack, { type Snapshot } from "./PhotoStack";
import styles from "./About.module.css";

export const revalidate = 60;
export const metadata = pageMetadata("/about", "关于我｜从思否到 MindFly Lab", "我是 Robin，住在杭州，在 MindFly Lab 做 AI 产品。我做了「出片」和像素时钟「迷你时光」，平时喜欢骑车、做咖啡。");

function Bio() {
  return (
    <div className={styles.bio}>
      <h1><T zh="我是 " en="Hi, I’m " /><i>Robin</i><span>.</span></h1>
      <T
        zh={
          <>
            <p>我在杭州。以前在思否做前端架构，现在是 MindFly&nbsp;Lab 的创始工程师，和团队一起做 MindMux 和 <Link href="/projects#brain-md">brain.md</Link>。</p>
            <p>我给太太拍的照片，很多都舍不得删，又拿不出手。想把这些照片修好，就有了<Link href="/photography">「出片」</Link>。</p>
            <p>我还做了<a href="https://clock.robinren.me/">「迷你时光」</a>，一只 64 × 64 的像素时钟。你也可以用自己的照片做表盘。</p>
            <p>平时喜欢<Link href="/posts/Making%20coffee">做咖啡</Link>、骑车、遛娃。最近在玩 3D 打印，也想和儿子一起做点小硬件。</p>
          </>
        }
        en={
          <>
            <p>I live in Hangzhou. I used to lead frontend architecture at SegmentFault. Now I’m a founding engineer at MindFly Lab, working on MindMux and <Link href="/projects#brain-md">brain.md</Link>.</p>
            <p>I had a camera roll full of photos of my wife I couldn’t bear to delete but didn’t want to share. I built <Link href="/photography">Chupian</Link> to give those shots another chance.</p>
            <p>I also made <a href="https://clock.robinren.me/">Mini Time</a>, a 64 × 64 pixel clock. You can design a clock face with your own photos.</p>
            <p>I like <Link href="/en/posts/Making%20coffee">making coffee</Link>, cycling and taking my son out. Lately I’ve been trying 3D printing, and I’d love to build little gadgets with him.</p>
          </>
        }
      />
    </div>
  );
}

export default async function AboutPage() {
  const [{ content, first, article }, albums] = await Promise.all([
    getNotionContent("about"), getAllPosts({ onlyPhotography: true }),
  ]);
  // Only replace the original short bio. Future edits in Notion take precedence.
  const localized = content.length === 1 && first?.type === "text"
    && first.id === "f742a550-a461-44cb-aeb6-f6782ce667ee" && first.version === 2011;
  const bridge = findBridgePhoto(albums);
  const photos: Snapshot[] = roll.slice(0, 2).map(({ developed, alt, title }, index) => ({
    src: developed, alt, title, href: `/photography#frame-${index + 1}`,
  }));
  if (bridge) photos.unshift({
    ...bridge, alt: orangeBridge.alt, title: { zh: "那座橙色的小桥", en: "Orange bridge" },
  });

  return (
    <PageShell>
      <ProfileSchema />
      <Header />
      {localized ? (
        <main className={styles.about}>
          <Bio />
          <PhotoStack photos={photos} />
          <Contact />
        </main>
      ) : (
        <main>
          <PageHero zh="关于我" en="About me" illustration="coffee" aside={<Contact />} />
          {article}
        </main>
      )}
      <Footer />
    </PageShell>
  );
}
