import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AI HUB · Builders', short_name: 'AI HUB', id: '/', start_url: '/', scope: '/',
    display: 'standalone', lang: 'ar', dir: 'rtl',
    background_color: '#071012', theme_color: '#071012',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
