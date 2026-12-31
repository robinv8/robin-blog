"use client";

import { type ComponentProps, useSyncExternalStore } from 'react';
import { NotionRenderer } from 'react-notion-x';
import { useTheme } from 'next-themes';
import { defaultMapImageUrl } from 'notion-utils';
import type { Block, ExtendedRecordMap } from 'notion-types';
import dynamic from 'next/dynamic';
import { siteConfig } from '@/site.config';

import 'react-notion-x/src/styles.css';
import 'prismjs/themes/prism-tomorrow.css';

const Code = dynamic(() =>
    import('react-notion-x/build/third-party/code').then((m) => m.Code)
);
const Collection = dynamic(() =>
    import('react-notion-x/build/third-party/collection').then((m) => m.Collection)
);
// Page metadata is already rendered by the site. Only render actual embedded collections.
function EmbeddedCollection(props: ComponentProps<typeof Collection>) {
    return props.block.type === 'page' ? null : <Collection {...props} />;
}

const Equation = dynamic(() =>
    import('react-notion-x/build/third-party/equation').then((m) => m.Equation)
);
const Pdf = dynamic(() =>
    import('react-notion-x/build/third-party/pdf').then((m) => m.Pdf)
);
const Modal = dynamic(() =>
    import('react-notion-x/build/third-party/modal').then((m) => m.Modal)
);

const noopSubscribe = () => () => {};

const mapImageUrl = (url: string | undefined, block: Block) => {
    if (block.type === 'image' && url?.startsWith(`${siteConfig.link}/posts/`)) return url;
    // Notion's image proxy redirects to login for bookmark previews.
    if (block.type === 'bookmark' && url?.startsWith('http')) return url;
    return defaultMapImageUrl(url, block);
};

export function NotionPageRenderer({ recordMap }: { recordMap: ExtendedRecordMap }) {
    const { resolvedTheme } = useTheme();
    const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

    // The pnpm patch keeps embedded pages inside our main landmark and
    // uses Notion's outline depth for headings beneath the page title.
    return (
        <NotionRenderer
            recordMap={recordMap}
            fullPage={false}
            darkMode={mounted && resolvedTheme === 'dark'}
            mapImageUrl={mapImageUrl}
            components={{
                Code,
                Collection: EmbeddedCollection,
                Equation,
                Pdf,
                Modal
            }}
            className="!bg-transparent"
            bodyClassName="!bg-transparent"
        />
    );
}
