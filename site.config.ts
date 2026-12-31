export const siteConfig = {
    title: 'Robin Ren',
    author: 'Robin',
    email: 'hello@robinren.me',
    description: '住在杭州，写了十多年代码。现在在 MindFly Lab 做 AI 产品，也折腾 3D 打印和小硬件。这里有我做的「出片」和像素时钟「迷你时光」，还有写下的生活日常。',
    language: 'zh-CN',
    link: 'https://robinren.me',
    notionPageId: process.env.NOTION_PAGE_ID || '067dd719a912471ea9a3ac10710e7fdf', // Default to the demo ID if env is missing
    notionAccessToken: process.env.NOTION_ACCESS_TOKEN,
    // Hidden Token Use page in the Blogs database (type Hidden, slug token-use).
    // Keep this record out of post, page and photography listings.
    notionTokenUsePageId: process.env.NOTION_TOKEN_USE_PAGE_ID,

    // SEO
    keywords: ['Blog', 'Tech', 'Life'],

    // Google Analytics 4 (public measurement ID, not a secret)
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-H1LC7ZDT5T',

    // Blog settings
    postsPerPage: 10,
    sortByDate: true,

    // Feature toggles
    previewImagesEnabled: false,

    // Giscus Comments
    comment: {
        // provider: 'giscus', // supported providers: giscus, utterances, disqus
        giscusConfig: {
            repo: process.env.NEXT_PUBLIC_GISCUS_REPO || '',
            repoId: process.env.NEXT_PUBLIC_GISCUS_REPO_ID || '',
            category: process.env.NEXT_PUBLIC_GISCUS_CATEGORY || '',
            categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || '',
            mapping: 'pathname', // supported options: pathname, url, title, og:title
            reactionsEnabled: '1', // Emoji reactions: 1 = enable / 0 = disable
            emitMetadata: '0',
            inputPosition: 'top', // supported options: top, bottom
            lang: 'zh-CN',
            loading: 'lazy',
        },
    },
};
