import type { ProjectCategory, ResourceCategory } from '../../shared/types';

export interface RouteMeta {
  title: string;
  description: string;
  canonicalPath: string;
  schemaType?: 'WebSite' | 'CollectionPage' | 'AboutPage' | 'ContactPage' | 'WebPage';
}

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  'video-editing': 'Video Editing',
  thumbnails: 'YouTube Thumbnails',
  'ugc-ads': 'UGC Ads',
  'social-media': 'Social Media Creatives',
};

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Video Editing Tips',
  'Thumbnail Design Tutorials',
  'Content Creation Guides',
  'Social Media Creative Ideas',
  'Beginner Editing Tutorials',
];

export const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'EditPro – Video Editing Portfolio & Creative Resources',
    description:
      'Explore professional video editing, YouTube thumbnail design, UGC ad creatives, free editing resources, and practical tutorials crafted at EditPro.',
    canonicalPath: '/',
    schemaType: 'WebSite',
  },
  '/portfolio/video-editing': {
    title: 'Video Editing Portfolio – EditPro',
    description:
      'Selected documentary cuts, long-form creator essays, sound design breakdowns, and color grading case studies edited by EditPro.',
    canonicalPath: '/portfolio/video-editing',
    schemaType: 'CollectionPage',
  },
  '/portfolio/thumbnails': {
    title: 'Thumbnail Design Portfolio – EditPro',
    description:
      'High-contrast YouTube thumbnail designs and modular visual systems built for clarity on desktop and mobile feeds.',
    canonicalPath: '/portfolio/thumbnails',
    schemaType: 'CollectionPage',
  },
  '/portfolio/ugc-ads': {
    title: 'UGC Advertisement Portfolio – EditPro',
    description:
      'Hook-driven UGC product ad edits, storyboards, and social media creative systems tailored for modern digital feeds.',
    canonicalPath: '/portfolio/ugc-ads',
    schemaType: 'CollectionPage',
  },
  '/resources': {
    title: 'Free Editing Resources – EditPro',
    description:
      'Searchable free guides covering video editing tips, thumbnail composition, content workflows, social creative ideas, and beginner tutorials.',
    canonicalPath: '/resources',
    schemaType: 'CollectionPage',
  },
  '/blog': {
    title: 'Tutorials and Blog – EditPro',
    description:
      'Practical editing tutorials, color grading breakdowns, lighting tips, and workflow essays written for independent creators.',
    canonicalPath: '/blog',
    schemaType: 'CollectionPage',
  },
  '/about': {
    title: 'About EditPro – Independent Creative Portfolio',
    description:
      'Learn about EditPro, a solo freelance video editing, thumbnail design, and creative resource platform built for modern creators.',
    canonicalPath: '/about',
    schemaType: 'AboutPage',
  },
  '/contact': {
    title: 'Contact Us – EditPro',
    description:
      'Get in touch with EditPro for freelance video editing, YouTube thumbnail design, UGC ad creatives, or content collaborations.',
    canonicalPath: '/contact',
    schemaType: 'ContactPage',
  },
  '/privacy-policy': {
    title: 'Privacy Policy – EditPro',
    description:
      'How EditPro handles contact form submissions, cookies, analytics, and future advertising disclosures including Adsterra compliance.',
    canonicalPath: '/privacy-policy',
    schemaType: 'WebPage',
  },
  '/terms': {
    title: 'Terms and Conditions – EditPro',
    description:
      'Terms of use governing portfolio previews, free editing resources, tutorials, and inquiries on EditPro.',
    canonicalPath: '/terms',
    schemaType: 'WebPage',
  },
  '/disclaimer': {
    title: 'Disclaimer – EditPro',
    description:
      'Copyright, educational resource, third-party tool, and advertising disclaimer for EditPro.',
    canonicalPath: '/disclaimer',
    schemaType: 'WebPage',
  },
  '/admin': {
    title: 'Admin Dashboard – EditPro',
    description: 'Manage EditPro portfolio projects, resources, blog posts, ad placements, and inquiries.',
    canonicalPath: '/admin',
    schemaType: 'WebPage',
  },
};

export function resolveRouteMeta(pathname: string): RouteMeta {
  if (ROUTE_META[pathname]) {
    return ROUTE_META[pathname];
  }
  if (pathname.startsWith('/blog/')) {
    return ROUTE_META['/blog']!;
  }
  if (pathname.startsWith('/portfolio')) {
    return ROUTE_META['/portfolio/video-editing']!;
  }
  return ROUTE_META['/']!;
}
