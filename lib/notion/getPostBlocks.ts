import { cache } from 'react';
import { notionGetPage, normalizeRecordMap } from './api';

// Share a single Notion snapshot between page metadata and the rendered page.
export const getPostBlocks = cache(async (id: string) => {
    try {
        const pageBlock = await notionGetPage(id);
        return normalizeRecordMap(pageBlock);
    } catch (error) {
        console.error(`Failed to get page blocks for ${id}:`, error instanceof Error ? error.message : String(error));
        throw error;
    }
});
