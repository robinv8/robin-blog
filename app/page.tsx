import { roll } from '@/content/prints';
import { formatDate } from '@/lib/date';
import { type Lang, postPath, postsForLang, translatedPosts } from '@/lib/i18n';
import { getAllPosts } from '@/lib/notion';
import { pageMetadata } from '@/lib/metadata';
import { siteConfig } from '@/site.config';
import HomeClient from './components/HomeClient';
import { WebsiteSchema } from './components/StructuredData';

const title = 'Robin Ren｜独立开发者，MindFly Lab 创始工程师';
export const revalidate = 300;
export const metadata = {
  ...pageMetadata('/', title, siteConfig.description, { bilingual: true }),
  title: { absolute: title },
};

export default async function Home() {
  const articles = await getAllPosts({ onlyPost: true }) ?? [];

  const recent = (lang: Lang) => (lang === "en" ? translatedPosts(articles) : postsForLang(articles, lang)).slice(0, 5).map((post, index) => ({
    href: postPath(post),
    title: post.title ?? '',
    date: formatDate(post.date),
    summary: index === 0 ? post.summary : undefined,
  }));
  const posts = { zh: recent('zh'), en: recent('en') };
  const photos = roll.slice(0, 3).map(({ developed, alt }) => ({ developed, alt }));

  return <><WebsiteSchema /><HomeClient posts={posts} photos={photos} /></>;
}
