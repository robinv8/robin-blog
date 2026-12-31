import { ProjectsSchema } from "../components/StructuredData";
import { pageMetadata } from "@/lib/metadata";
import { findBridgePhoto } from "@/content/photography";
import { getAllPosts } from "@/lib/notion";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { T } from "../components/LangProvider";
import { PageShell } from "../components/Page";
import WorkCases from "../components/WorkCases";
import Workshop from "./Workshop";
import WorksList from "./WorksList";
import styles from "./Projects.module.css";

export const revalidate = 300;
export const metadata = pageMetadata("/projects", "个人作品与开源项目", "我做的出片、九州志、小通话、迷你时光、WebShift 和 X History，动手做过的小实验，还有我参与的 brain.md、Apache Answer 和思否。");

export default async function ProjectsPage() {
  const albums = await getAllPosts({ onlyPhotography: true });
  const bridge = findBridgePhoto(albums);

  return (
    <PageShell>
      <ProjectsSchema />
      <SiteHeader />
      <main className={styles.work}>
        <div className={styles.intro}>
          <div className={styles.title}>
            <h1><T zh="作品" en="Work" /></h1>
            <p>
              <T
                zh="大多是我自己想用的东西。做着做着，也从写软件玩到了 3D 打印。"
                en="I built most of these for myself. I started with software and got into 3D printing along the way."
              />
            </p>
            <div className={styles.index}>
              <a href="#personal"><T zh="个人项目" en="Personal projects" /> <span aria-hidden>↓</span></a>
              <a href="#cases"><T zh="工作与开源" en="Work & open source" /> <span aria-hidden>↓</span></a>
            </div>
          </div>
          <Workshop bridge={bridge} />
        </div>
        <WorksList />
        <WorkCases />
      </main>
      <Footer />
    </PageShell>
  );
}
