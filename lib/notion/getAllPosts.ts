import { siteConfig } from '@/site.config';
import { defaultMapImageUrl, idToUuid } from 'notion-utils';
import type { Block, Collection } from 'notion-types';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { Post } from '@/schema/post';
import getAllPageIds from './getAllPageIds';
import getPageProperties from './getPageProperties';
import filterPublishedPosts from './filterPublishedPosts';
import { notionGetPage, normalizeRecordMap } from './api';

dayjs.extend(utc);
dayjs.extend(timezone);

// Generate slug from title if slug is missing
function generateSlugFromTitle(title: string): string {
    if (!title || typeof title !== 'string') {
        return '';
    }
    
    // For Chinese titles, use a simpler approach: keep Chinese characters and convert spaces to hyphens
    // For English titles, use standard slug format
    return title
        .trim()
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
        .replace(/^-|-$/g, '') // Remove leading/trailing hyphens
        .toLowerCase() || 'untitled';
}

function fileUrl(value: unknown): string | undefined {
    if (!value || typeof value !== 'object') return;
    const file = value as { type?: string; file?: { url?: string }; external?: { url?: string } };
    if (file.type === 'file') return file.file?.url;
    if (file.type === 'external') return file.external?.url;
}

function imageUrl(block: Block): string | undefined {
    if (block.type !== 'image' && block.type !== 'file') return;
    const source = block.properties?.source?.[0]?.[0];
    if (block.type === 'file') {
        const url = fileUrl(source);
        return url && /\.(jpg|jpeg|png|gif|webp|svg|bmp)(?:[?#]|$)/i.test(url) ? url : undefined;
    }

    const display = block.format?.display_source;
    if (display?.startsWith('/')) return `https://www.notion.so${display}`;
    if (display && /^https?:\/\//.test(display)) return display;
    if (typeof source === 'string' && /^https?:\/\//.test(source)) return source;
    // The proxy resolves uploaded attachments without storing expiring signed URLs.
    if (typeof source === 'string' && source.startsWith('attachment:')) {
        return defaultMapImageUrl(source, block) ?? undefined;
    }
    const properties = block.properties as { file?: unknown[][] };
    return fileUrl(source) ?? fileUrl(properties?.file?.[0]?.[0]);
}

async function getAlbumImages(pageId: string): Promise<string[]> {
    try {
        const { block } = normalizeRecordMap(await notionGetPage(pageId));
        // A record map can include unrelated pages. Follow only the album's own child order.
        const childIds: string[] = block[pageId]?.value?.content ?? [];
        const images = new Set<string>();
        for (const id of childIds) {
            const child: Block | undefined = block[id]?.value;
            if (!child || child.parent_id !== pageId || child.alive === false) continue;
            const url = imageUrl(child);
            if (url) images.add(url);
            if (images.size === 3) break;
        }
        return [...images];
    } catch (error) {
        console.warn(`[getAllPosts] Failed to get album images for page ${pageId}:`, error);
        return [];
    }
}

// 进程内缓存：一次构建/运行周期内会调用 getAllPosts 几十次，
// 每次都全量拉 Notion 既慢又容易触发限流（偶发失败后会被静态化烘焙成 404）。
// 这里缓存未过滤的原始数据，过滤在内存中按需进行。
const CACHE_TTL = 5 * 60 * 1000;
let postsCache: { at: number; promise: Promise<Post[]> } | null = null;

async function fetchAllPosts(): Promise<Post[]> {
    let id = siteConfig.notionPageId;

    if (!id) {
        console.error('NOTION_PAGE_ID is required but not set');
        return [];
    }

    try {
        const response = normalizeRecordMap(await notionGetPage(id));

        id = idToUuid(id);
        const collection = Object.values<{ value: Collection }>(response.collection)[0]?.value;
        const collectionQuery = response.collection_query;
        const block = response.block;
        const schema = collection?.schema;

        const rawMetadata = block[id].value;

        // Check Type
        if (
            rawMetadata?.type !== 'collection_view_page' &&
            rawMetadata?.type !== 'collection_view'
        ) {
            console.log(`pageId '${id}' is not a database`);
            return [];
        } else {
            // Construct Data
            const pageIds = getAllPageIds(collectionQuery);
            const data: Post[] = [];
            for (let i = 0; i < pageIds.length; i++) {
                const id = pageIds[i];
                const properties = (await getPageProperties(id, block, schema)) || null;

                if (properties) {
                    // Add fullwidth to properties
                    properties.fullWidth = block[id].value?.format?.page_full_width ?? false;
                    // Convert date (with timezone) to unix milliseconds timestamp
                    properties.date = (
                        properties.date?.start_date
                            ? dayjs.tz(properties.date?.start_date)
                            : dayjs(block[id].value?.created_time)
                    ).valueOf();

                    // Generate slug from title if slug is missing
                    if (!properties.slug) {
                        // Handle title - it might be a string or array
                        const titleValue = Array.isArray(properties.title) 
                            ? properties.title[0] 
                            : properties.title;
                        
                        if (titleValue && typeof titleValue === 'string' && titleValue.trim()) {
                            const generatedSlug = generateSlugFromTitle(titleValue);
                            if (generatedSlug) {
                                properties.slug = generatedSlug;
                            } else {
                                // Fallback: use post ID as slug if title generation fails
                                properties.slug = id;
                            }
                        } else {
                            // Fallback: use post ID as slug if no title
                            properties.slug = id;
                        }
                    }

                    // Reuse the cover lookup for the homepage without fetching extra pages.
                    const postType = properties.type?.[0]?.toLowerCase();
                    if (postType === 'photography' && properties.status?.[0] === 'Published' && !properties.page_cover) {
                        const images = await getAlbumImages(id);
                        properties.albumImages = images;
                        properties.page_cover = images[0] ?? null;
                    }

                    data.push(properties);
                }
            }

            // Sort by date
            if (siteConfig.sortByDate) {
                data.sort((a, b) => b.date - a.date);
            }
            return data;
        }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Failed to get posts from Notion:`, errorMessage);
        return [];
    }
}

export async function getAllPosts({
    onlyNewsletter = false,
    onlyPost = false,
    onlyPhotography = false,
    onlyPage = false,
    onlyHidden = false
}: {
    onlyNewsletter?: boolean;
    onlyPost?: boolean;
    onlyPhotography?: boolean;
    onlyPage?: boolean;
    onlyHidden?: boolean;
} = {}): Promise<Post[] | null> {
    if (!postsCache || Date.now() - postsCache.at > CACHE_TTL) {
        postsCache = { at: Date.now(), promise: fetchAllPosts() };
    }

    const data = await postsCache.promise;
    // 缓存失败的结果会导致后续所有页面拿到空数据，遇到失败立即失效
    if (data.length === 0) {
        postsCache = null;
    }

    return filterPublishedPosts({
        posts: data,
        onlyNewsletter,
        onlyPost,
        onlyPhotography,
        onlyPage,
        onlyHidden
    });
}
