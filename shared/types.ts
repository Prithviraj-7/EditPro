export type ProjectCategory =
  | 'video-editing'
  | 'thumbnails'
  | 'ugc-ads'
  | 'social-media';

export type VisualVariant =
  | 'image'
  | 'timeline'
  | 'thumbnail-frame'
  | 'ugc-storyboard'
  | 'motion-grid';

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  shortDescription: string;
  challenge: string;
  approach: string;
  outcome: string;
  clientLabel: string;
  year: string;
  durationOrFormat: string;
  deliverables: string[];
  tools: string[];
  imageUrl: string;
  visualVariant: VisualVariant;
  externalUrl: string;
  featured: boolean;
  publishedAt: string;
  sortOrder: number;
}

export type PostKind = 'resource' | 'blog';

export type ResourceCategory =
  | 'Video Editing Tips'
  | 'Thumbnail Design Tutorials'
  | 'Content Creation Guides'
  | 'Social Media Creative Ideas'
  | 'Beginner Editing Tutorials';

export interface ContentPost {
  id: string;
  slug: string;
  kind: PostKind;
  category: ResourceCategory;
  title: string;
  summary: string;
  body: string[];
  readTime: string;
  imageUrl: string;
  visualVariant: VisualVariant;
  featured: boolean;
  publishedAt: string;
}

export type AdPlacementId =
  | 'ad-header-top'
  | 'ad-home-banner'
  | 'ad-home-resources-banner'
  | 'ad-home-bottom'
  | 'ad-portfolio-top'
  | 'ad-sidebar'
  | 'ad-content-middle'
  | 'ad-about-middle'
  | 'ad-footer'
  | 'ad-mobile-banner';

export interface AdPlacementConfig {
  id: AdPlacementId;
  label: string;
  locationDescription: string;
  formatLabel: string;
  dimensionsHint: string;
  enabled: boolean;
  desktopVisible: boolean;
  mobileVisible: boolean;
  providerNote: string;
  slotKey: string;
}

export type SubmissionStatus = 'new' | 'read' | 'replied';

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
  status: SubmissionStatus;
  createdAt: string;
}

export interface AdminAuthStatus {
  configured: boolean;
  envControlled: boolean;
  authenticated: boolean;
}

export interface BootstrapPayload {
  projects: PortfolioProject[];
  posts: ContentPost[];
  ads: AdPlacementConfig[];
}

export interface EditProStoreData {
  adminHash: string | null;
  projects: PortfolioProject[];
  posts: ContentPost[];
  ads: AdPlacementConfig[];
  submissions: ContactSubmission[];
}
