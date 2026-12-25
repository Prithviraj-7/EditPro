import type { AdPlacementConfig, AdPlacementId } from '../../shared/types';

/**
 * Centralized advertisement configuration for EditPro.
 *
 * All slots render clean, non-intrusive placeholder containers by default.
 * Once the site and an Adsterra account are approved, genuine publisher code
 * can be wired safely inside the AdSlot renderer per placement ID.
 * No third-party scripts or fake publisher IDs are loaded here.
 */
export const AD_PLACEMENT_IDS: readonly AdPlacementId[] = [
  'ad-header-top',
  'ad-home-banner',
  'ad-home-resources-banner',
  'ad-home-bottom',
  'ad-portfolio-top',
  'ad-sidebar',
  'ad-content-middle',
  'ad-about-middle',
  'ad-mobile-banner',
  'ad-footer',
] as const;

export const FALLBACK_AD_CONFIG: AdPlacementConfig[] = [
  {
    id: 'ad-header-top',
    label: 'Header Top Banner',
    locationDescription: 'Subtle horizontal banner placed below the main navigation bar with generous separation.',
    formatLabel: 'Leaderboard',
    dimensionsHint: '728 × 90 desktop · 320 × 50 mobile',
    enabled: true,
    desktopVisible: true,
    mobileVisible: false,
    providerNote: 'Ready for approved Adsterra Native or Display banner snippet.',
    slotKey: 'SLOT_HEADER_TOP',
  },
  {
    id: 'ad-home-banner',
    label: 'Homepage Mid Banner',
    locationDescription: 'Spaced horizontal slot between featured portfolio work and free resources on the homepage.',
    formatLabel: 'Wide Banner',
    dimensionsHint: '970 × 90 desktop · 320 × 100 mobile',
    enabled: true,
    desktopVisible: true,
    mobileVisible: true,
    providerNote: 'Ready for approved Adsterra Display banner code.',
    slotKey: 'SLOT_HOME_BANNER',
  },
  {
    id: 'ad-home-resources-banner',
    label: 'Homepage Pre-Blog Banner',
    locationDescription: 'Clean horizontal banner positioned between Free Editing Resources and Blog articles on the homepage.',
    formatLabel: 'Native Responsive',
    dimensionsHint: '728 × 90 desktop · 320 × 100 mobile',
    enabled: true,
    desktopVisible: true,
    mobileVisible: true,
    providerNote: 'Ready for approved Adsterra Native or Display banner code.',
    slotKey: 'SLOT_HOME_RESOURCES',
  },
  {
    id: 'ad-home-bottom',
    label: 'Homepage Closing Banner',
    locationDescription: 'Spaced banner placed neatly above the closing inquiry CTA section on the homepage.',
    formatLabel: 'Wide Banner',
    dimensionsHint: '728 × 90 desktop · 320 × 100 mobile',
    enabled: true,
    desktopVisible: true,
    mobileVisible: true,
    providerNote: 'Ready for approved Adsterra Display banner code.',
    slotKey: 'SLOT_HOME_BOTTOM',
  },
  {
    id: 'ad-portfolio-top',
    label: 'Portfolio Top Banner',
    locationDescription: 'Horizontal slot below the portfolio category filter buttons and above project cards.',
    formatLabel: 'Leaderboard',
    dimensionsHint: '728 × 90 desktop · 320 × 50 mobile',
    enabled: true,
    desktopVisible: true,
    mobileVisible: true,
    providerNote: 'Ready for approved Adsterra Display banner code.',
    slotKey: 'SLOT_PORTFOLIO_TOP',
  },
  {
    id: 'ad-sidebar',
    label: 'Article & Resource Sidebar',
    locationDescription: 'Sticky-safe vertical placement alongside resource guides and blog articles on desktop viewports.',
    formatLabel: 'Rectangle',
    dimensionsHint: '300 × 250 or 300 × 600 desktop',
    enabled: true,
    desktopVisible: true,
    mobileVisible: false,
    providerNote: 'Ready for approved Adsterra 300×250 container.',
    slotKey: 'SLOT_SIDEBAR',
  },
  {
    id: 'ad-content-middle',
    label: 'In-Content Middle Slot',
    locationDescription: 'Placed cleanly between content rows inside portfolios, resource hubs, and long-form guides.',
    formatLabel: 'Native Responsive',
    dimensionsHint: 'Fluid width · balanced height',
    enabled: true,
    desktopVisible: true,
    mobileVisible: true,
    providerNote: 'Ready for approved Adsterra Native Bar widget.',
    slotKey: 'SLOT_CONTENT_MIDDLE',
  },
  {
    id: 'ad-about-middle',
    label: 'About & Contact Mid Banner',
    locationDescription: 'Balanced horizontal placement displayed between sections on the About and Contact pages.',
    formatLabel: 'Responsive Banner',
    dimensionsHint: '728 × 90 desktop · 320 × 100 mobile',
    enabled: true,
    desktopVisible: true,
    mobileVisible: true,
    providerNote: 'Ready for approved Adsterra Display banner code.',
    slotKey: 'SLOT_ABOUT_MIDDLE',
  },
  {
    id: 'ad-mobile-banner',
    label: 'Mobile Responsive Banner',
    locationDescription: 'Non-overlapping inline banner rendered exclusively on smaller mobile screens.',
    formatLabel: 'Mobile Banner',
    dimensionsHint: '320 × 50 or 320 × 100 mobile',
    enabled: true,
    desktopVisible: false,
    mobileVisible: true,
    providerNote: 'Displayed only on mobile viewports above the footer.',
    slotKey: 'SLOT_MOBILE_BANNER',
  },
  {
    id: 'ad-footer',
    label: 'Footer Pre-Band',
    locationDescription: 'Clean horizontal placement positioned above the site footer with clear top and bottom margins.',
    formatLabel: 'Footer Banner',
    dimensionsHint: '728 × 90 desktop · 320 × 50 mobile',
    enabled: true,
    desktopVisible: true,
    mobileVisible: true,
    providerNote: 'Ready for approved Adsterra Display banner code.',
    slotKey: 'SLOT_FOOTER',
  },
];

export function findAdPlacement(
  ads: AdPlacementConfig[],
  id: AdPlacementId,
): AdPlacementConfig | undefined {
  return ads.find((item) => item.id === id);
}
