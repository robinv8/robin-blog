import Link from "next/link";
import { findBridgePhoto, orangeBridge } from "@/content/photography";
import { roll } from "@/content/prints";
import { sectionMetadata } from "@/lib/metadata";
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
export const metadata = sectionMetadata("/about", "我是 Robin，住在杭州。写代码，做咖啡，最近想把一座橙色的小桥做成桌钟。");

function Bio() {
  return (
    <div className={styles.bio}>
      <h1><T zh="我是 " en="Hi, I’m " /><i>Robin</i><span>.</span></h1>
      <T
        zh={
          <>
            <p>我在杭州写代码，在 MindFly&nbsp;Lab 做 MindMux 和 <Link href="/projects#brain-md">brain.md</Link>。当年让我开窍的，是大二那道<Link href="/posts/first-time-writing-code">手写计算器</Link>的题。</p>
            <p>平时骑车、<Link href="/posts/Making%20coffee">做咖啡</Link>，也下楼遛娃。孩子们先玩到了一起。后来两家人<Link href="/posts/new_friend">吃火锅</Link>，倒是大人聊到了夜里十一点多。</p>
            <p>想用 3D 打印做一只桌钟，叫<Link href="/#weekend">《周末》</Link>。钟上有座橙色的小桥，骑车过桥的是我和太太。</p>
          </>
        }
        en={
          <>
            <p>I work on MindMux and <Link href="/projects#brain-md">brain.md</Link> at MindFly Lab in Hangzhou. Coding clicked for me in college when I <Link href="/posts/first-time-writing-code">built a calculator</Link> from scratch.</p>
            <p>I like cycling and <Link href="/posts/Making%20coffee">making coffee</Link>. Our kids made friends downstairs. When the two families got together for <Link href="/posts/new_friend">hot pot</Link>, we talked past eleven.</p>
            <p>I want to 3D print the orange bridge as a desk clock called <Link href="/#weekend"><i>Weekend</i></Link>. That’s my wife and me cycling across it.</p>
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
