/**
 * BIZBOX 360 V10.0 — Unified Business Super ID (Phase 103)
 * Canonical identity types supporting multi-organization persons and multi-activity organizations.
 * DEMO_MODE simulation only — production AuthAdapter interface prepared without activating real auth.
 */

export type BusinessActivityRole =
  | 'buyer'
  | 'seller'
  | 'manufacturer'
  | 'distributor'
  | 'service_provider'
  | 'landlord'
  | 'broker'
  | 'sponsor'
  | 'organizer'
  | 'volunteer';

export interface SuperPerson {
  personId: string;
  fullName: string;
  email: string;
  locale: 'vi' | 'en' | 'zh' | 'ja' | 'ko';
  isDemo: true;
}

export interface SuperOrganization {
  organizationId: string;
  legalEntityId: string;
  taxCode: string;
  name: string;
  branches: { branchId: string; name: string; city: string }[];
  brandIds: string[];
  partnerId?: string;
  workspaceId: string;
  activities: BusinessActivityRole[];
  isDemo: true;
}

export interface SuperMembership {
  membershipId: string;
  personId: string;
  organizationId: string;
  roleTitle: string;
  permissions: ('view' | 'edit' | 'approve' | 'admin' | 'organizer')[];
  status: 'active' | 'invited' | 'suspended';
}

export interface AuthAdapter {
  readonly mode: 'demo' | 'production_disabled' | 'production_connected';
  getCurrentPerson(): SuperPerson | null;
  isLiveAuthEnabled(): boolean;
}

export const SEED_SUPER_PERSONS: SuperPerson[] = [
  {
    personId: 'per-minhtuan',
    fullName: 'Nguyễn Minh Tuấn',
    email: 'tuan.nguyen@demo.bizbox.vn',
    locale: 'vi',
    isDemo: true,
  },
  {
    personId: 'per-thuhang',
    fullName: 'Trần Thu Hằng',
    email: 'hang.tran@demo.bizbox.vn',
    locale: 'vi',
    isDemo: true,
  },
  {
    personId: 'per-minhtuan-2',
    fullName: 'Nguyễn Minh Tuấn', // Intentionally identical name with distinct personId (Phase 102 test case)
    email: 'tuan.le@demo.bizbox.vn',
    locale: 'vi',
    isDemo: true,
  },
];

export const SEED_SUPER_ORGANIZATIONS: SuperOrganization[] = [
  {
    organizationId: 'co-ergoviet',
    legalEntityId: 'leg-ergoviet-vn',
    taxCode: '0312000101',
    name: 'ErgoViet Pro',
    branches: [
      { branchId: 'br-ergo-hcm', name: 'Showroom TP.HCM', city: 'TP. Hồ Chí Minh' },
      { branchId: 'br-ergo-hn', name: 'Văn phòng Hà Nội', city: 'Hà Nội' },
    ],
    brandIds: ['brand-ergoviet'],
    partnerId: 'prt-ergoviet',
    workspaceId: 'ws-ergoviet',
    activities: ['seller', 'manufacturer', 'sponsor', 'organizer'],
    isDemo: true,
  },
  {
    organizationId: 'co-anphat',
    legalEntityId: 'leg-anphat-vn',
    taxCode: '0312000202',
    name: 'An Phát Office Solutions',
    branches: [{ branchId: 'br-anphat-hcm', name: 'Trụ sở Quận 1', city: 'TP. Hồ Chí Minh' }],
    brandIds: ['brand-anphat'],
    partnerId: 'prt-anphat',
    workspaceId: 'ws-anphat',
    activities: ['buyer', 'service_provider', 'broker', 'volunteer'],
    isDemo: true,
  },
  {
    organizationId: 'co-saigonhub',
    legalEntityId: 'leg-saigonhub-vn',
    taxCode: '0312000303',
    name: 'Saigon Hub Spaces',
    branches: [{ branchId: 'br-sgh-q3', name: 'Quận 3 Center', city: 'TP. Hồ Chí Minh' }],
    brandIds: ['brand-saigonhub'],
    workspaceId: 'ws-saigonhub',
    activities: ['landlord', 'organizer', 'sponsor'],
    isDemo: true,
  },
];

export const SEED_SUPER_MEMBERSHIPS: SuperMembership[] = [
  {
    membershipId: 'mem-001',
    personId: 'per-minhtuan',
    organizationId: 'co-ergoviet',
    roleTitle: 'Business Owner / Sponsor',
    permissions: ['view', 'edit', 'approve', 'admin', 'organizer'],
    status: 'active',
  },
  {
    membershipId: 'mem-002',
    personId: 'per-minhtuan',
    organizationId: 'co-saigonhub',
    roleTitle: 'Club Advisor',
    permissions: ['view', 'organizer'],
    status: 'active',
  },
  {
    membershipId: 'mem-003',
    personId: 'per-thuhang',
    organizationId: 'co-anphat',
    roleTitle: 'Procurement Manager',
    permissions: ['view', 'edit', 'approve'],
    status: 'active',
  },
  {
    membershipId: 'mem-004',
    personId: 'per-minhtuan-2',
    organizationId: 'co-anphat',
    roleTitle: 'Volunteer Coordinator',
    permissions: ['view', 'edit'],
    status: 'active',
  },
];

export const demoAuthAdapter: AuthAdapter = {
  mode: 'demo',
  getCurrentPerson: () => SEED_SUPER_PERSONS[0],
  isLiveAuthEnabled: () => false,
};

export const productionAuthAdapterStub: AuthAdapter = {
  mode: 'production_disabled',
  getCurrentPerson: () => null,
  isLiveAuthEnabled: () => false,
};
