/**
 * Centralized BIZBOX 360 visual brand asset URLs (served from /public/brand and /public).
 * Keep paths root-relative so they resolve identically in Vite dev and production builds.
 */
export const BRAND_ASSETS = {
  logoMark: '/brand/bizbox-logo-mark.png',
  logoFull: '/brand/bizbox-logo.jpg',
  avatar: '/brand/bizbox-avatar-256.png',
  avatarFull: '/brand/bizbox-avatar.jpg',
  faviconSvg: '/favicon.svg',
  faviconIco: '/favicon.ico',
  favicon32: '/brand/favicon-32x32.png',
  favicon16: '/brand/favicon-16x16.png',
  appleTouchIcon: '/apple-touch-icon.png',
  icon192: '/brand/icon-192.png',
  icon512: '/brand/icon-512.png',
  thumbnail: '/brand/og-thumbnail.jpg',
  thumbnailClean: '/brand/bizbox-thumbnail.jpg',
} as const;
