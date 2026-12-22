import type { Metadata } from "next";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { T } from "../components/LangProvider";
import { PageShell, PageHero } from "../components/Page";
import WorkCases from "../components/WorkCases";
import WorksList from "./WorksList";
import styles from "./Projects.module.css";

export const metadata: Metadata = {
  title: "作品",
  description: "我参与的开源项目 brain.md 和 Apache Answer，思否主站的迁移经历，还有自己做的工具和写的方志。",
};

export default function ProjectsPage() {
  return (
    <PageShell>
      <SiteHeader />
      <main className={styles.work}>
        <PageHero
          zh="作品"
          en="Work"
          aside={
            <a href="#personal" className="py-1">
              <T zh="个人项目" en="Personal projects" /> <span aria-hidden>↓</span>
            </a>
          }
        />
        <WorkCases />
        <WorksList />
      </main>
      <Footer />
    </PageShell>
  );
}
