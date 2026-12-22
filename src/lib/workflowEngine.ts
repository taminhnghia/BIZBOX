/**
 * BIZBOX 360 V10.0 — Unified Workflow Engine (Phase 107)
 * Covers all 13 business & community workflows with explicit state transitions,
 * authorized actor checks, required evidence rules, and auditable transition history.
 */

export type WorkflowType =
  | 'company_onboarding'
  | 'supplier_approval'
  | 'rfq'
  | 'purchase_approval'
  | 'referral'
  | 'service_booking'
  | 'office_rental'
  | 'project_execution'
  | 'event_registration'
  | 'sponsorship'
  | 'contribution'
  | 'trust_appeal'
  | 'fund_proposal';

export type WorkflowState =
  | 'draft'
  | 'submitted'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'executing'
  | 'completed'
  | 'cancelled'
  | 'reopened';

export interface WorkflowHistoryEntry {
  at: string;
  actor: string;
  role: string;
  from: WorkflowState;
  to: WorkflowState;
  evidenceRef?: string;
  note?: string;
}

export interface WorkflowDefinition {
  type: WorkflowType;
  label: string;
  requiresEvidenceOnApprove: boolean;
  allowReopenFrom: WorkflowState[];
  authorizedApproverRoles: string[];
}

export const WORKFLOW_DEFINITIONS: Record<WorkflowType, WorkflowDefinition> = {
  company_onboarding: { type: 'company_onboarding', label: 'Đăng ký / Nhận quyền DN', requiresEvidenceOnApprove: true, allowReopenFrom: ['rejected'], authorizedApproverRoles: ['platform_admin', 'reviewer'] },
  supplier_approval: { type: 'supplier_approval', label: 'Phê duyệt Nhà cung cấp', requiresEvidenceOnApprove: true, allowReopenFrom: ['rejected'], authorizedApproverRoles: ['platform_admin', 'reviewer'] },
  rfq: { type: 'rfq', label: 'Yêu cầu báo giá (RFQ)', requiresEvidenceOnApprove: false, allowReopenFrom: ['cancelled', 'rejected'], authorizedApproverRoles: ['buyer', 'procurement_manager', 'business_owner'] },
  purchase_approval: { type: 'purchase_approval', label: 'Phê duyệt Đơn mua (PO)', requiresEvidenceOnApprove: true, allowReopenFrom: ['rejected'], authorizedApproverRoles: ['finance', 'business_owner', 'procurement_manager'] },
  referral: { type: 'referral', label: 'Giới thiệu (1 cấp, không MLM)', requiresEvidenceOnApprove: true, allowReopenFrom: ['rejected'], authorizedApproverRoles: ['receiver', 'platform_admin'] },
  service_booking: { type: 'service_booking', label: 'Đặt dịch vụ vận hành', requiresEvidenceOnApprove: false, allowReopenFrom: ['cancelled'], authorizedApproverRoles: ['service_provider', 'buyer', 'business_owner'] },
  office_rental: { type: 'office_rental', label: 'Khảo sát & Thuê văn phòng', requiresEvidenceOnApprove: false, allowReopenFrom: ['cancelled'], authorizedApproverRoles: ['landlord', 'broker', 'business_owner'] },
  project_execution: { type: 'project_execution', label: 'Triển khai Project Room', requiresEvidenceOnApprove: true, allowReopenFrom: ['rejected'], authorizedApproverRoles: ['project_lead', 'business_owner'] },
  event_registration: { type: 'event_registration', label: 'Đăng ký Sự kiện', requiresEvidenceOnApprove: false, allowReopenFrom: ['cancelled'], authorizedApproverRoles: ['organizer', 'platform_admin', 'member'] },
  sponsorship: { type: 'sponsorship', label: 'Tài trợ Sự kiện (Sponsored)', requiresEvidenceOnApprove: true, allowReopenFrom: ['rejected'], authorizedApproverRoles: ['organizer', 'finance', 'platform_admin'] },
  contribution: { type: 'contribution', label: 'Đóng góp CON01–CON15', requiresEvidenceOnApprove: true, allowReopenFrom: ['rejected'], authorizedApproverRoles: ['community_manager', 'verifier', 'platform_admin'] },
  trust_appeal: { type: 'trust_appeal', label: 'Khiếu nại Trust Index', requiresEvidenceOnApprove: true, allowReopenFrom: ['rejected'], authorizedApproverRoles: ['trust_committee', 'platform_admin'] },
  fund_proposal: { type: 'fund_proposal', label: 'Đề xuất Quỹ (Maker-Checker)', requiresEvidenceOnApprove: true, allowReopenFrom: ['rejected'], authorizedApproverRoles: ['checker', 'finance', 'platform_admin'] },
};

const VALID_TRANSITIONS: Record<WorkflowState, WorkflowState[]> = {
  draft: ['submitted', 'cancelled'],
  submitted: ['in_review', 'approved', 'rejected', 'cancelled'],
  in_review: ['approved', 'rejected', 'cancelled'],
  approved: ['executing', 'completed', 'cancelled'],
  rejected: ['reopened', 'cancelled'],
  executing: ['completed', 'cancelled'],
  completed: [],
  cancelled: ['reopened'],
  reopened: ['submitted', 'in_review', 'cancelled'],
};

export function canTransitionWorkflow(type: WorkflowType, from: WorkflowState, to: WorkflowState): boolean {
  const def = WORKFLOW_DEFINITIONS[type];
  if (!def) return false;
  if (to === 'reopened' && !def.allowReopenFrom.includes(from)) return false;
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function transitionWorkflow(input: {
  type: WorkflowType;
  from: WorkflowState;
  to: WorkflowState;
  actor: string;
  role: string;
  evidenceRef?: string;
  note?: string;
  requesterActor?: string;
  history?: WorkflowHistoryEntry[];
}): { ok: boolean; state?: WorkflowState; history?: WorkflowHistoryEntry[]; error?: string } {
  const def = WORKFLOW_DEFINITIONS[input.type];
  if (!def) return { ok: false, error: `Loại quy trình không tồn tại: ${input.type}` };

  if (!canTransitionWorkflow(input.type, input.from, input.to)) {
    return {
      ok: false,
      error: `Không thể chuyển trạng thái "${input.from}" → "${input.to}" trong quy trình ${def.label}.`,
    };
  }

  // Maker-checker self-approval guard on fund_proposal and purchase_approval
  if (
    (input.type === 'fund_proposal' || input.type === 'purchase_approval') &&
    (input.to === 'approved' || input.to === 'rejected') &&
    input.requesterActor &&
    input.requesterActor.trim().toLowerCase() === input.actor.trim().toLowerCase()
  ) {
    return { ok: false, error: 'Kiểm soát Maker-Checker: Người duyệt phải khác người lập đề xuất.' };
  }

  // Approver role validation for approve/reject
  if (
    (input.to === 'approved' || input.to === 'rejected') &&
    !def.authorizedApproverRoles.includes(input.role) &&
    input.role !== 'platform_admin'
  ) {
    return { ok: false, error: `Vai trò "${input.role}" không có quyền phê duyệt quy trình ${def.label}.` };
  }

  // Evidence requirement on approval
  if (input.to === 'approved' && def.requiresEvidenceOnApprove && !input.evidenceRef?.trim()) {
    return { ok: false, error: `Quy trình ${def.label} yêu cầu đính kèm mã chứng cứ trước khi phê duyệt.` };
  }

  const entry: WorkflowHistoryEntry = {
    at: new Date().toISOString().slice(0, 10),
    actor: input.actor.trim() || 'Demo User',
    role: input.role,
    from: input.from,
    to: input.to,
    evidenceRef: input.evidenceRef?.trim() || undefined,
    note: input.note?.trim() || undefined,
  };

  return {
    ok: true,
    state: input.to,
    history: [...(input.history || []), entry],
  };
}
