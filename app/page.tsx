import { prints } from '@/content/photography';
import { formatDate } from '@/lib/date';
import { type Lang, postsForLang } from '@/lib/i18n';
import { getAllPosts } from '@/lib/notion';
import type { Post } from '@/schema/post';
import HomeClient, { type Photo } from './components/HomeClient';

export const revalidate = 300;

function homePhotos(albums: Post[]) {
  const photos: Photo[] = [];
  // Show each album's cover first, then fill spare slots in album order.
  for (let index = 0; index < 3; index++) {
    for (const album of albums) {
      const src = index === 0 ? album.page_cover : album.albumImages?.[index];
      if (!src || !album.slug || !album.title || photos.some((photo) => photo.src === src)) continue;
      const print = prints.find(({ file }) => src.includes(file));
      const alt = print?.alt ?? { zh: album.title, en: album.title };
      photos.push({ src, href: `/photography/${encodeURIComponent(album.slug)}`, alt });
      if (photos.length === 3) return photos;
    }
  }
  return photos;
}

export default async function Home() {
  const [articles, photography] = await Promise.all([
    getAllPosts({ onlyPost: true }),
    getAllPosts({ onlyPhotography: true }),
  ]);

  const recent = (lang: Lang) => postsForLang(articles ?? [], lang).slice(0, 5).map(post => ({
    href: `/posts/${encodeURIComponent(post.slug ?? post.id)}`,
    title: post.title ?? '',
    date: formatDate(post.date),
  }));
  const posts = { zh: recent('zh'), en: recent('en') };
  const photos = homePhotos(photography ?? []);
  // Open the stack on the orange footbridge while it's in the latest album.
  const cover = photos.findIndex(photo => photo.src.includes(prints[0].file));
  if (cover > 0) photos.push(...photos.splice(0, cover));

  return <HomeClient posts={posts} photos={photos} />;
}
