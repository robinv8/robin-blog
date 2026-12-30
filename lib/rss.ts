import { postsForLang } from '@/lib/i18n';
import { siteConfig } from '@/site.config';
import type { Post } from '@/schema/post';

function escapeXml(str: string): string {
    return str
        // XML 1.0 excludes control characters other than tabs and line breaks.
        .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

export function generateRss(posts: Post[], limit = posts.length): string {
    const year = new Date().getFullYear();
    const { link, title, description, language, author, email } = siteConfig;

    const items = postsForLang(posts, 'zh')
        .slice(0, limit)
        .map((post) => {
            const url = escapeXml(`${link}/posts/${encodeURIComponent(post.slug ?? post.id)}`);
            const date = new Date(post.date);
            const pubDate = Number.isFinite(date.getTime()) ? `\n      <pubDate>${date.toUTCString()}</pubDate>` : '';
            return `    <item>
      <title>${escapeXml(post.title ?? '')}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.summary ?? '')}</description>${pubDate}
    </item>`;
        })
        .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <description>${escapeXml(description)}</description>
    <language>${escapeXml(language)}</language>
    <copyright>All rights reserved ${year}, ${escapeXml(author)}</copyright>
    <managingEditor>${escapeXml(email)} (${escapeXml(author)})</managingEditor>
    <generator>Notion</generator>
${items}
  </channel>
</rss>`;
}
