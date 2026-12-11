import type { MetadataRoute } from 'next';
import { branding } from '@/lib/branding';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: branding.siteTitle,
    short_name: branding.shortName,
    description: branding.description,
    start_url: '/',
    display: 'standalone',
    background_color: branding.backgroundColor,
    theme_color: branding.themeColor,
    icons: [{ src: '/favicon.ico', sizes: '32x32', type: 'image/x-icon' }],
  };
}
