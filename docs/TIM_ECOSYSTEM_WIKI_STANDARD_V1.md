# TIM Ecosystem Wiki Standard V1.0

Reusable knowledge-base, onboarding, and self-service help architecture derived from **BIZBOX 360 V23.0** and designed for reuse across the **TIM Ecosystem**.

- **Standard Version:** `1.0.0`
- **Reference Implementation:** BIZBOX 360 V23.0 (`src/lib/wikiTypes.ts`, `src/lib/wikiTopics.ts`, `src/lib/wikiContent.ts`, `src/modules/wiki/BusinessWikiView.tsx`, `src/components/ContextualHelpLink.tsx`)
- **Orientation:** **Self-service Onboarding – Self-service Learning – Self-service Operations**

---

## 1. Applicable Applications & Honest Readiness Status

| App | Route Prefix | Current Status | Notes |
| --- | --- | --- | --- |
| **BIZBOX 360** | `/wiki`, `/help` | **Reference V1.0 built** | 100-topic blueprint (`WK001`–`WK100`), 9 categories, 16-section template |
| VinaOffice | `/wiki` (planned) | Pending adoption | Office operations & workspace documentation |
| ViecAI | `/wiki` (planned) | Pending adoption | Recruitment & AI workflow guides |
| Học Hành | `/wiki` (planned) | Pending adoption | Learning & course enrollment playbooks |
| VISTA24 | `/wiki` (planned) | Pending adoption | Media/editorial workflows |
| iMix | `/wiki` (planned) | Pending adoption | Brand & commerce operations |
| **VietSource (`https://vietsource.asia`)** | `/wiki` (planned) | **Unverified / pending integration** | Do not document SSO or live cross-app sync until verified |
| NEXO ERP | `/wiki` (planned) | Pending adoption | Enterprise resource planning guides |
| NEXO One | `/wiki` (planned) | Pending adoption | Executive unified suite docs |
| SOCIVI | `/wiki` (planned) | Pending adoption | Community/social module docs |
| NESTRA | `/wiki` (planned) | Pending adoption | Space/real estate partner docs |
| NTrip | `/wiki` (planned) | Pending adoption | Business travel docs |
| TIM TECH HUB (`TTH-V1`) | `/wiki` (planned) | Pending adoption | Internal platform governance & connector docs |

---

## 2. Standard Route Architecture

Every TIM Ecosystem app adopting this standard SHOULD implement:

- `/wiki` — Knowledge hub index (search, role filter, category grid, quick starts)
- `/wiki/:category` — Category article listing
- `/wiki/:category/:slug` — Full 16-section article detail view
- `/help` — Help center entry alias (routes to `/wiki` or support hub with quick Wiki access)

All internal admin/governance categories (e.g. `platform-admin`) MUST:
1. Enforce server-side and client-side RBAC visibility guards.
2. Emit `<meta name="robots" content="noindex, nofollow">` regardless of global indexing settings.
3. Exclude restricted articles from public search results.

---

## 3. Standard Metadata Schema

Each Wiki article implements the typed schema from `src/lib/wikiTypes.ts`:

```ts
export interface WikiTopicRecord {
  id: string;                 // e.g. WK001..WK100
  slug: string;               // URL-safe kebab-case slug
  category: WikiCategorySlug; // One of the 9 standard categories
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  audienceRoles: WikiAudienceRole[]; // visitor | member | buyer | supplier | company_owner | power_team_lead | platform_admin
  featureStatus: 'verified_live' | 'demo_available' | 'pending_integration' | 'planned';
  publicationStatus: 'published' | 'in_review' | 'draft';
  relatedRoute?: string;      // App route linked to this guide
  requiredPlan?: 'free' | 'starter' | 'growth' | 'pro' | 'enterprise';
  rbacRestricted?: boolean;   // True for platform-admin operational guides
}
```

### Honesty Gate
- Only features verified working in the current codebase/environment may be marked `publicationStatus: 'published'`.
- Features pending live credentials, payment activation, SSO, or external API verification MUST be tagged `draft` or `in_review` and carry an honest status notice banner.

---

## 4. Standard 16-Section Article Template

Every detailed article follows the exact 16-section structure:

1. Quick Summary
2. Who This Guide Is For
3. Prerequisites
4. Feature & Plan Availability
5. Step-by-Step Instructions
6. Field-by-Field Explanation
7. Expected Outcome
8. Common Errors & Recovery
9. Security & Privacy Notes
10. Real-World Business Example
11. Related Screens (internal route links)
12. Frequently Asked Questions (FAQ)
13. Video / Visual Asset Placeholder (honest status, no fake screenshots)
14. Next Recommended Guides
15. Metadata (Owner, Last Reviewed, Version)
16. Helpful Feedback Hook (privacy-preserving)

---

## 5. Contextual Help Registry

Each application maintains a central `CONTEXTUAL_HELP_REGISTRY` mapping screen keys (e.g., `directory`, `rfq`, `membership`, `power_teams`, `company_onboarding`, `admin_import`) to their primary Wiki category, article slug, and short localized button label.

Render via a single reusable component: `<ContextualHelpLink screenKey="..." />`.

---

## 6. Localization & Accessibility Baseline

- Support all 5 platform languages (`vi`, `en`, `zh`, `ja`, `ko`) with pure-language UI labels and zero mixed-language leakage.
- Semantic HTML landmarks, keyboard navigation, responsive desktop 3-column layout (sidebar + content + TOC) and mobile collapsible TOC.
- Never embed secrets, real PII, live tokens, or unapproved partner logos in Wiki examples.

---

## 7. Adoption Checklist for Sibling TIM Apps

1. Copy `wikiTypes.ts` and `ContextualHelpLink.tsx` into the target app.
2. Define app-specific categories and numbered topic blueprint (`WK001`..`WKN`).
3. Audit every topic against real code/routes before marking `published`.
4. Add `/wiki`, `/wiki/:category`, `/wiki/:category/:slug`, and `/help` routes.
5. Apply `noindex, nofollow` and RBAC filter to internal admin categories.
6. Register contextual help buttons on top 5–10 onboarding/operational screens.
7. Run i18n parity, leakage scan, and link-integrity tests prior to release.
