import type { MetadataRoute } from 'next';
import { translatedPosts, postsForLang } from '@/lib/i18n';
import { getAllPosts } from '@/lib/notion';
import { hasBooks } from '@/lib/notion/books';
import { getAllTagsFromPosts } from '@/lib/tags';
import type { Post } from '@/schema/post';
import { siteConfig } from '@/site.config';

export const dynamic = 'force-static';
export const revalidate = 300;

function detailPages(section: 'posts' | 'en/posts' | 'photography', posts: Post[]): MetadataRoute.Sitemap {
    return posts.map((post) => ({
        url: `${siteConfig.link}/${section}/${encodeURIComponent(post.slug ?? post.id)}`,
        lastModified: post.lastEditedTime ? new Date(post.lastEditedTime) : undefined,
    }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // Read sequentially so the route handler can reuse the resolved Worker snapshot.
    const posts = await getAllPosts({ onlyPost: true }) ?? [];
    const albums = await getAllPosts({ onlyPhotography: true }) ?? [];
    const paths = ['', '/en', '/posts', '/tags', '/photography', '/projects', '/projects/chupian', '/friends', '/about'];
    if (await hasBooks()) paths.push('/books');

    const tagPages = Object.entries(getAllTagsFromPosts(posts))
        .filter(([tag, count]) => tag.trim() && count >= 2)
        .map(([tag]) => ({ url: `${siteConfig.link}/tags/${encodeURIComponent(tag)}` }));
    const translations = translatedPosts(posts);

    return [
        ...paths.map(path => ({ url: `${siteConfig.link}${path}` })),
        ...detailPages('posts', postsForLang(posts, 'zh')),
        ...detailPages('en/posts', translations),
        ...tagPages,
        ...detailPages('photography', postsForLang(albums, 'zh')),
    ];
}
