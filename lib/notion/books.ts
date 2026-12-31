import type { Block } from 'notion-types';
import { getTextContent } from 'notion-utils';
import { getAllPosts } from './getAllPosts';
import { getPostBlocks } from './getPostBlocks';

export function isEmptyShelf(content: string[], first?: Block): boolean {
    if (!content.length) return true;
    if (content.length !== 1 || first?.type !== 'text') return false;
    const title = getTextContent(first.properties?.title).trim();
    return !title || title === '暂无内容';
}

export async function hasBooks(): Promise<boolean> {
    const pages = await getAllPosts({ onlyPage: true });
    const shelf = pages?.find(page => page.slug === 'books');
    if (!shelf) return false;
    const { block } = await getPostBlocks(shelf.id);
    const content = block[shelf.id]?.value?.content ?? [];
    return !isEmptyShelf(content, block[content[0]]?.value);
}
