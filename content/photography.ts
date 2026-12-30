import type { Post } from '@/schema/post';

export const orangeBridge = {
  file: 'bridge-orange.jpg', anchor: 'orange-bridge', width: 1024, height: 768,
  alt: { zh: '橙色的步行桥', en: 'Orange footbridge' },
};

export const prints = [
  orangeBridge,
  { file: 'stone-bridge-dusk.jpg', anchor: 'stone-bridge', width: 1024, height: 766, alt: { zh: '暮色里的石拱桥', en: 'A stone arch bridge at dusk' } },
  { file: '170a960d-0cfd-4049-8184-87f186f52160', anchor: 'red-maple', width: 960, height: 1280, alt: { zh: '水边的红枫', en: 'Red maple by the water' } },
];

export function findBridgePhoto(albums: Post[] | null) {
  for (const album of albums ?? []) {
    const src = album.albumImages?.find(image => image.includes(orangeBridge.file));
    if (src) return { src, href: `/photography/${encodeURIComponent(album.slug ?? album.id)}#${orangeBridge.anchor}` };
  }
}
