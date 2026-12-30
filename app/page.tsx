import { roll } from '@/content/prints';
import { formatDate } from '@/lib/date';
import { type Lang, postsForLang } from '@/lib/i18n';
import { getAllPosts } from '@/lib/notion';
import { pageMetadata } from '@/lib/metadata';
import { siteConfig } from '@/site.config';
import HomeClient from './components/HomeClient';

export const revalidate = 300;
export const metadata = {
  ...pageMetadata('/', siteConfig.title, siteConfig.description, '/weekend-couple.webp'),
  title: { absolute: siteConfig.title },
};

export default async function Home() {
  const articles = await getAllPosts({ onlyPost: true });

  const recent = (lang: Lang) => postsForLang(articles ?? [], lang).slice(0, 5).map((post, index) => ({
    href: `/posts/${encodeURIComponent(post.slug ?? post.id)}`,
    title: post.title ?? '',
    date: formatDate(post.date),
    summary: index === 0 ? post.summary : undefined,
  }));
  const posts = { zh: recent('zh'), en: recent('en') };
  const photos = roll.slice(0, 3).map(({ developed, alt }) => ({ developed, alt }));

  return <HomeClient posts={posts} photos={photos} />;
}
