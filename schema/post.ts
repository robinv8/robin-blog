export interface Post {
    id: string;
    date: number;
    /** Notion's page edit timestamp in milliseconds, independent of the publication date. */
    lastEditedTime?: number;
    title?: string;
    slug?: string;
    status?: string[];
    type?: string[];
    summary?: string;
    fullWidth?: boolean;
    page_cover?: string | null;
    albumImages?: string[];
    [key: string]: unknown;
}
