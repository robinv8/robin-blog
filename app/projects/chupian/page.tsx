import Image from "next/image";
import Link from "next/link";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import { T } from "@/app/components/LangProvider";
import { PageShell } from "@/app/components/Page";
import { Breadcrumbs, JsonLd } from "@/app/components/StructuredData";
import before from "@/content/prints/boardwalk_before.jpg";
import after from "@/content/prints/boardwalk_after.jpg";
import { pageMetadata, shareImage } from "@/lib/metadata";
import { WORKS } from "@/lib/projects";
import { siteConfig } from "@/site.config";
import Greenway from "./Greenway";
import { story } from "./story";
import styles from "./Story.module.css";

const { path, title, description } = story;
const app = WORKS.find(work => work.id === "dipian")!;
const meta = pageMetadata(path, title.zh + "｜出片创作记录", description);
export const metadata = { ...meta, openGraph: { ...meta.openGraph, type: "article" as const } };

export default function Chupian() {
  return (
    <PageShell>
      <Header title={title} />
      <JsonLd data={{
        "@type": "BlogPosting", headline: title.zh, description,
        mainEntityOfPage: siteConfig.link + path, image: shareImage(path), inLanguage: "zh-CN",
        author: { "@type": "Person", "@id": siteConfig.link + "/about#robin", name: siteConfig.title, url: siteConfig.link + "/about" },
        about: { "@type": "SoftwareApplication", name: app.zh, url: app.url },
      }} />
      <Breadcrumbs links={[[siteConfig.title, "/"], ["作品", "/projects"], [app.zh, path]]} />
      <main className={styles.story}>
        <article>
          <header>
            <Link href="/projects#dipian">← <T zh="作品" en="Work" /></Link>
            <h1><T {...title} /></h1>
          </header>
          <p><T
            zh="骑车出去，碰到好看的风景，就停下来掏出手机拍两张，接着骑。回家翻相册，哎，当时怎么没横着拍一张？"
            en="When I see a view I like on a ride, I stop, pull out my phone, take a couple of shots and pedal on. It’s usually back home, looking through them, that I wonder why I didn’t take a horizontal one."
          /></p>
          <p><T
            zh="比如这张。那天拍的是落日，回头再看，我倒是更喜欢右边栈道拐过去的那个弯。"
            en="Take this one. I was photographing the sunset. Looking at it again, my favorite part is the bend in the boardwalk on the right."
          /></p>
          <div className={styles.pair}>
            <figure>
              <Image src={before} alt="夕阳下的木栈道，竖幅原片" sizes="(max-width: 620px) 45vw, 286px" />
              <figcaption><T zh="原片" en="Original" /><span>3:4</span></figcaption>
            </figure>
            <figure>
              <Image src={after} alt="横幅成片里，栈道的弯和湖面上的落日倒影" sizes="(max-width: 760px) 90vw, 680px" preload />
              <figcaption><T zh="出片 · AI 成片" en="Chupian · AI" /><span>16:9</span></figcaption>
            </figure>
          </div>
          <p><T
            zh="我把原片丢进自己做的「出片」里，冲了一张横幅。两张放在一起看，竖着那张，眼睛顺着栈道一直往前走。横着这张，我先看到水面上那一片金色，再顺着栏杆往右看。"
            en="I ran the original through Chupian, the AI camera I’ve been building. In the vertical shot my eye follows the boardwalk straight ahead. In the wide one I notice the gold on the water first, then follow the railing to the right."
          /></p>
          <p><T
            zh="留意右手边的扶手，上面多了一道金光。原片里可没这么亮。"
            en="See that streak of gold on the handrail? It was nowhere near that bright in the original."
          /></p>
          <h2><T zh="那道光能加，山能挪吗？" en="What about moving a hill?" /></h2>
          <p><T
            zh="做「出片」的时候，我试了不少生图模型。有时出来的照片挺好看，仔细一看，连地方都变了。再好看，我也认不出这是哪儿了。"
            en="While building Chupian I tried a lot of image models. Sometimes I’d get a lovely picture, but I couldn’t recognize the place I’d photographed."
          /></p>
          <p><T
            zh="后来我花了很多时间琢磨提示词。拿这张栈道来说，相机可以往左挪，可以放低一点，栈道还得沿着这片水面，往右拐进树后面。"
            en="I spent a lot of time working on the prompts. Here the camera could move left or drop a little lower. The boardwalk still had to follow the lake and disappear to the right behind the trees."
          /></p>
          <h2><T zh="再看这段青山湖绿道" en="A stretch of Qingshan Lake Greenway" /></h2>
          <p><T
            zh="十二月，绿道两边的杉树都红了。点一下照片，看看原来我是站在哪儿拍的。"
            en="In December the trees along the greenway turned russet. Tap the photo to see where I was standing."
          /></p>
          <Greenway />
          <p><T
            zh="原片里，路两边的栏杆一高一低。冲出来这张，机位往中间挪了一点，两边就齐了。再往下看，地上那几个白字，倒是比我拍的还清楚。"
            en="In my shot the two railings start at different heights. Moving the viewpoint toward the middle brings them level. Even the white lettering on the path is clearer in the print."
          /></p>
          <p><T
            zh="现在用「出片」冲风景照，大部分我都挺满意。下次再骑到湖边，我想在同一个地方停一下，自己横着拍一张，看看跟「出片」冲出来的差多少。"
            en="I’m happy with how landscapes turn out now. Next time I ride past that boardwalk, I’d like to stop at the same spot, turn my phone sideways and see how close Chupian came."
          /></p>
          <footer>
            <Link href="/photography#frame-2"><T zh="看更多原片和成片" en="More before and after photos" /> →</Link>
            <a href={app.url}><T zh="试试「出片」" en="Try Chupian" /> ↗</a>
          </footer>
        </article>
      </main>
      <Footer />
    </PageShell>
  );
}
