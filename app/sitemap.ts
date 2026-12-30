import type { MetadataRoute } from 'next';
import { postsForLang } from '@/lib/i18n';
import { getAllPosts } from '@/lib/notion';
import { getAllTagsFromPosts } from '@/lib/tags';
import type { Post } from '@/schema/post';
import { siteConfig } from '@/site.config';

export const dynamic = 'force-static';
export const revalidate = 3600;

function detailPages(section: 'posts' | 'photography', posts: Post[]): MetadataRoute.Sitemap {
    return postsForLang(posts, 'zh').map((post) => {
        const date = new Date(post.date);
        return {
            url: `${siteConfig.link}/${section}/${encodeURIComponent(post.slug ?? post.id)}`,
            lastModified: Number.isFinite(date.getTime()) ? date : undefined,
        };
    });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [articles, albums] = await Promise.all([
        getAllPosts({ onlyPost: true }),
        getAllPosts({ onlyPhotography: true }),
    ]);
    const posts = articles ?? [];
    const staticPages = ['', '/posts', '/tags', '/photography', '/projects', '/books', '/friends', '/about']
        .map((path) => ({ url: `${siteConfig.link}${path}` }));
    // A translation may have its own tags. Match the complete public tag index.
    const tagPages = Object.keys(getAllTagsFromPosts(posts))
        .filter((tag) => tag.trim())
        .map((tag) => ({ url: `${siteConfig.link}/tags/${encodeURIComponent(tag)}` }));

    return [...staticPages, ...detailPages('posts', posts), ...tagPages, ...detailPages('photography', albums ?? [])];
}
