/**
 * BIZBOX 360 V23.0 — TIM Ecosystem Wiki Standard V1.0 (Shared Schema)
 *
 * Designed as a reusable documentation standard across TIM Ecosystem apps:
 * BIZBOX, VinaOffice, ViecAI, Học Hành, VISTA24, iMix, VietSource, NEXO ERP,
 * NEXO One, SOCIVI, NESTRA, NTrip, TIM TECH HUB.
 *
 * Each app maintains its own independent Wiki registry & content database.
 * Zero paid AI chatbot required. Search & FAQ strictly respect RBAC.
 */

export const TIM_ECOSYSTEM_WIKI_STANDARD_VERSION = '1.0.0';

export type WikiLocale = 'vi' | 'en' | 'zh' | 'ja' | 'ko';

export type WikiLocalized = Record<WikiLocale, string>;

export type WikiCategoryId =
  | 'getting-started'
  | 'buyers'
  | 'suppliers'
  | 'networking'
  | 'org-admin'
  | 'membership'
  | 'international-sourcing'
  | 'platform-admin'
  | 'troubleshooting';

export type WikiAudienceRole =
  | 'visitor'
  | 'buyer'
  | 'supplier'
  | 'org_admin'
  | 'member'
  | 'intl_buyer'
  | 'platform_admin';

export type WikiFeatureStatus =
  | 'live_verified'
  | 'demo'
  | 'pending_integration'
  | 'under_development'
  | 'paused';

export type WikiPublicationStatus =
  | 'draft'
  | 'in_review'
  | 'published'
  | 'needs_update'
  | 'archived';

export interface WikiCategoryDefinition {
  id: WikiCategoryId;
  codeRange: string;
  targetTopicCount: number;
  adminOnly?: boolean;
  name: WikiLocalized;
  description: WikiLocalized;
}

export interface WikiStepBlock {
  stepNumber: number;
  heading: WikiLocalized;
  instruction: WikiLocalized;
  whereToClick?: WikiLocalized;
}

export interface WikiFaqEntry {
  question: WikiLocalized;
  answer: WikiLocalized;
}

export interface WikiTroubleEntry {
  symptom: WikiLocalized;
  cause: WikiLocalized;
  resolution: WikiLocalized;
}

/**
 * Full 100-topic Master Data Blueprint entry (WK001–WK100).
 * Honest status tracking ensures unpublished or unintegrated topics
 * are NEVER presented as live production guides.
 */
export interface WikiTopicBlueprint {
  articleId: string; // e.g., WK001
  slug: string;
  categoryId: WikiCategoryId;
  audienceRoles: WikiAudienceRole[];
  title: WikiLocalized;
  summary: WikiLocalized;
  featureStatus: WikiFeatureStatus;
  publicationStatus: WikiPublicationStatus;
  requiredEntitlements: string[];
  requiredPermissions: string[];
  relatedRoutes: string[];
  adminOnly?: boolean;
  appVersion: string;
  lastVerifiedAt: string;
  keywords: string[];
}

/**
 * Full 16-section standardized Wiki Article for published guides.
 */
export interface WikiArticleContent {
  articleId: string;
  slug: string;
  categoryId: WikiCategoryId;
  audienceRoles: WikiAudienceRole[];
  title: WikiLocalized;
  objective: WikiLocalized;
  prerequisites: WikiLocalized;
  requiredPlanLabel: WikiLocalized;
  featureStatus: WikiFeatureStatus;
  publicationStatus: WikiPublicationStatus;
  requiredPermissions: string[];
  steps: WikiStepBlock[];
  diagramNote?: WikiLocalized; // explicit diagram label — never fake screenshots
  expectedOutcome: WikiLocalized;
  relatedRoutes: { path: string; label: WikiLocalized }[];
  faq: WikiFaqEntry[];
  troubleshooting: WikiTroubleEntry[];
  relatedArticleIds: string[];
  appVersion: string;
  lastVerifiedAt: string;
}

export interface ContextualHelpMapping {
  screenKey: string;
  routePath: string;
  articleId: string;
  categoryId: WikiCategoryId;
  slug: string;
  label: WikiLocalized;
}
