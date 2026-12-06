import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AI HUB · Builders', short_name: 'AI HUB', id: '/', start_url: '/builders', scope: '/',
    display: 'standalone', lang: 'ar', dir: 'rtl',
    background_color: '#f3f5f8', theme_color: '#f3f5f8',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
