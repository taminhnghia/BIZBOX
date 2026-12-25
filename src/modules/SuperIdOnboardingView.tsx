import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Download,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  acceptOrgInvitation,
  approveOrgMembership,
  buildPermissionBoundary,
  computeSuperProfileCompleteness,
  createOrgInvitation,
  FIELD_LABELS,
  INITIAL_DEMO_CONSENTS,
  INITIAL_DEMO_MEMBERSHIPS,
  ONBOARDING_ACCOUNT_TYPES,
  validateAccountDeletionConfirmation,
  type ConsentRecord,
  type OnboardingAccountType,
  type OrgInvitationRecord,
  type OrgMembershipRecord,
  type OrgMembershipRole,
  type SuperProfileDraft,
} from '../lib/superIdEngine';

type SuperIdTab = 'onboarding' | 'memberships' | 'permissions' | 'privacy';

const STORAGE_KEY_INVITES = 'bizbox_v12_demo_invites';

function readStoredInvites(): OrgInvitationRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_INVITES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function SuperIdOnboardingView() {
  const { locale, activeOrg, activeRole, activeRoleLabel, navigate, toast } = useApp();

  const [tab, setTab] = useState<SuperIdTab>('onboarding');
  const [draft, setDraft] = useState<SuperProfileDraft>({
    accountType: 'business_buyer',
    displayName: 'Nguyễn Minh Demo',
    email: 'buyer.demo@saonam.example',
    phone: '',
    orgName: activeOrg.name,
    taxCode: '0300000000-DEMO',
    province: 'TP. Hồ Chí Minh',
    department: '',
    primaryIndustry: '',
    factoryAddress: '',
    monthlyBudgetVnd: '',
    authorizationDocRef: '',
  });

  const [memberships, setMemberships] = useState<OrgMembershipRecord[]>(INITIAL_DEMO_MEMBERSHIPS);
  const [invites, setInvites] = useState<OrgInvitationRecord[]>(() =>
    typeof window !== 'undefined' ? readStoredInvites() : []
  );
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<OrgMembershipRole>('buyer_member');
  const [actingActorId, setActingActorId] = useState('usr-demo-owner');

  const [consents, setConsents] = useState<ConsentRecord[]>(INITIAL_DEMO_CONSENTS);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteResult, setDeleteResult] = useState<{
    id: string;
    scheduledPurgeAt: string;
    slaDays: number;
  } | null>(null);
  const [exporting, setExporting] = useState(false);

  const selectedSpec = useMemo(
    () =>
      ONBOARDING_ACCOUNT_TYPES.find((s) => s.id === draft.accountType) ??
      ONBOARDING_ACCOUNT_TYPES[0],
    [draft.accountType]
  );

  const completeness = useMemo(() => computeSuperProfileCompleteness(draft), [draft]);
  const boundary = useMemo(
    () => buildPermissionBoundary(activeRole, 'DEMO_MODE', null, []),
    [activeRole]
  );

  const updateField = (key: keyof SuperProfileDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmitProfile = () => {
    if (!completeness.eligibleForReview) {
      toast(
        `Hồ sơ còn thiếu ${completeness.missingFields.length} trường bắt buộc trước khi gửi kiểm duyệt.`,
        'warning'
      );
      return;
    }
    toast(
      `Đã lưu hồ sơ ${selectedSpec.labels[locale]} ở trạng thái chờ thẩm định độc lập (DEMO).`,
      'success'
    );
  };

  const handleCreateInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inviteEmail.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      toast('Vui lòng nhập email công việc hợp lệ để tạo lời mời.', 'warning');
      return;
    }
    const record = createOrgInvitation({
      id: `INV-${Date.now()}`,
      orgId: activeOrg.id,
      orgName: activeOrg.name,
      inviteeEmail: cleaned,
      role: inviteRole,
      createdBy: actingActorId,
    });
    const next = [record, ...invites];
    setInvites(next);
    try {
      window.localStorage.setItem(STORAGE_KEY_INVITES, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues in demo mode
    }
    setInviteEmail('');
    toast(`Đã tạo lời mời dùng một lần cho ${cleaned} (hiệu lực 72 giờ).`, 'success');
  };

  const handleAcceptInvite = (inv: OrgInvitationRecord) => {
    const res = acceptOrgInvitation(inv, inv.inviteeEmail);
    if (!res.ok || !res.invitation) {
      toast(res.error || 'Không thể chấp nhận lời mời.', 'warning');
      return;
    }
    const nextInvites = invites.map((i) => (i.id === inv.id ? res.invitation! : i));
    setInvites(nextInvites);
    try {
      window.localStorage.setItem(STORAGE_KEY_INVITES, JSON.stringify(nextInvites));
    } catch {
      // Ignore storage quota issues
    }
    const newMem: OrgMembershipRecord = {
      id: `mem-${Date.now()}`,
      orgId: inv.orgId,
      orgName: inv.orgName,
      memberId: `usr-${Date.now()}`,
      memberName: inv.inviteeEmail.split('@')[0],
      memberEmail: inv.inviteeEmail,
      role: inv.role,
      status: inv.role === 'org_admin' ? 'pending_approval' : 'active',
      requestedBy: inv.createdBy,
      approvedBy: inv.role === 'org_admin' ? undefined : inv.createdBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setMemberships((prev) => [newMem, ...prev]);
    toast(
      inv.role === 'org_admin'
        ? 'Đã nhận lời mời — quyền quản trị tổ chức đang chờ người duyệt độc lập (kiểm tra hai cấp).'
        : 'Đã chấp nhận lời mời và kích hoạt thành viên.',
      'success'
    );
  };

  const handleApproveMembership = (mem: OrgMembershipRecord) => {
    const res = approveOrgMembership(mem, actingActorId);
    if (!res.ok || !res.membership) {
      toast(res.error || 'Không thể phê duyệt.', 'warning');
      return;
    }
    setMemberships((prev) => prev.map((m) => (m.id === mem.id ? res.membership! : m)));
    toast(`Đã phê duyệt vai trò ${mem.role} cho ${mem.memberEmail}.`, 'success');
  };

  const toggleConsent = (id: string) => {
    setConsents((prev) =>
      prev.map((c) => {
        if (c.id !== id || c.required) return c;
        return { ...c, granted: !c.granted, updatedAt: new Date().toISOString() };
      })
    );
    toast('Đã cập nhật trạng thái đồng thuận (chế độ trải nghiệm).', 'info');
  };

  const handleExportAccountData = async () => {
    setExporting(true);
    try {
      const resp = await fetch('/api/v1/account/export');
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        toast(err.error || 'Không thể xuất dữ liệu tài khoản lúc này.', 'warning');
        return;
      }
      const payload = await resp.json();
      const exportBundle = {
        ...payload,
        localDemoProfile: draft,
        localDemoConsents: consents,
        localDemoMemberships: memberships,
      };
      const blob = new Blob([JSON.stringify(exportBundle, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bizbox-account-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Đã tải xuống bản xuất dữ liệu JSON theo phạm vi tổ chức.', 'success');
    } catch {
      toast('Lỗi mạng khi gọi endpoint xuất dữ liệu.', 'warning');
    } finally {
      setExporting(false);
    }
  };

  const handleDeletionRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateAccountDeletionConfirmation(deleteConfirmText);
    if (!check.valid) {
      toast(check.message, 'warning');
      return;
    }
    setDeleteSubmitting(true);
    try {
      const resp = await fetch('/api/v1/account/deletion-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          confirmation: deleteConfirmText.trim(),
          reason: 'Người dùng gửi yêu cầu tự phục vụ từ trang quản lý định danh (chế độ trải nghiệm).',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        toast(data.error || 'Không thể gửi yêu cầu xóa tài khoản.', 'warning');
        return;
      }
      setDeleteResult({
        id: data.requestId || 'DEL-DEMO',
        scheduledPurgeAt: data.effectiveAfterDate || '',
        slaDays: 30,
      });
      setDeleteConfirmText('');
      toast('Đã ghi nhận yêu cầu xóa tài khoản kèm nhật ký kiểm toán.', 'success');
    } catch {
      toast('Không thể kết nối máy chủ để ghi nhận yêu cầu.', 'warning');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF]">
            BIZBOX 360 V13.1 · Định danh doanh nghiệp & đăng ký hợp nhất
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">
            Một định danh doanh nghiệp thống nhất cho 11 vai trò tham gia
          </h1>
          <p className="text-sm text-[#475467]">
            Quản lý hồ sơ đăng ký đa ngôn ngữ (Việt, Anh, Trung, Nhật, Hàn), lời mời dùng một lần, phê duyệt hai cấp cho quyền quản trị và quyền xuất/xóa dữ liệu tự phục vụ.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/readiness')}
            className="h-9 px-3.5 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer"
          >
            Xem bảng mức độ sẵn sàng
          </button>
          <button
            type="button"
            onClick={() => navigate('/governance')}
            className="h-9 px-3.5 bg-[#101828] text-white rounded-md text-xs font-semibold hover:bg-[#1D2939] cursor-pointer"
          >
            Quản trị & phân quyền
          </button>
        </div>
      </header>

      {/* Tab strip */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-[#E4E7EC] rounded-lg">
        {[
          { id: 'onboarding' as SuperIdTab, label: '1. Đăng ký 11 loại tài khoản', icon: UserPlus },
          { id: 'memberships' as SuperIdTab, label: '2. Tổ chức & thành viên (kiểm tra hai cấp)', icon: Building2 },
          { id: 'permissions' as SuperIdTab, label: '3. Ranh giới quyền trải nghiệm & thực tế', icon: Lock },
          { id: 'privacy' as SuperIdTab, label: '4. Đồng thuận, xuất & xóa dữ liệu', icon: ShieldCheck },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-10 px-4 rounded-md text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#155EEF] text-white'
                  : 'text-[#475467] hover:bg-[#F5F7FA] hover:text-[#101828]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: 11-type Onboarding */}
      {tab === 'onboarding' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
            <h2 className="text-base font-bold text-[#101828]">Chọn loại tài khoản tham gia</h2>
            <p className="text-xs text-[#667085]">
              Hỗ trợ đủ 11 nhóm buyer, seller và đối tác hệ sinh thái. Nhãn hiển thị theo ngôn ngữ hiện tại ({locale.toUpperCase()}).
            </p>
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {ONBOARDING_ACCOUNT_TYPES.map((spec) => {
                const selected = spec.id === draft.accountType;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        accountType: spec.id as OnboardingAccountType,
                      }))
                    }
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#155EEF] bg-[#F5F7FA]'
                        : 'border-[#E4E7EC] bg-white hover:border-[#98A2B3]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#101828]">{spec.labels[locale]}</span>
                      <span className="text-[10px] font-mono uppercase text-[#667085]">
                        {spec.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#475467] mt-1 leading-relaxed">
                      {spec.descriptions[locale]}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E7EC] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#155EEF]">{selectedSpec.labels[locale]}</p>
                <h2 className="text-lg font-bold text-[#101828] mt-0.5">
                  Hồ sơ định danh & Mức độ hoàn thiện
                </h2>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold font-mono tabular-nums text-[#101828]">
                  {completeness.scorePct}%
                </p>
                <p className="text-[11px] text-[#667085]">
                  Trạng thái: {completeness.verificationState}
                </p>
              </div>
            </div>

            <div className="h-2 bg-[#E4E7EC] rounded overflow-hidden">
              <div
                className={`h-full transition-all ${
                  completeness.scorePct === 100 ? 'bg-[#067647]' : 'bg-[#155EEF]'
                }`}
                style={{ width: `${completeness.scorePct}%` }}
              />
            </div>

            {selectedSpec.requiresAuthorizationProof && (
              <div className="p-3.5 bg-[#FFF4E5] border border-[#FDB022] rounded-md text-xs text-[#7A2E0E] flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Loại tài khoản này yêu cầu bằng chứng ủy quyền thương hiệu trước khi cấp huy hiệu chính hãng. Các gói trả phí không tự động bỏ qua bước thẩm định này.
                </span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              {selectedSpec.requiredFields.map((fieldKey) => {
                const value = (draft as unknown as Record<string, string>)[fieldKey] ?? '';
                const isFilled = value.trim().length > 0;
                return (
                  <label key={fieldKey} className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#344054] flex items-center justify-between gap-2">
                      <span>{FIELD_LABELS[fieldKey] || fieldKey} *</span>
                      {isFilled && <CheckCircle2 className="w-3.5 h-3.5 text-[#067647]" />}
                    </span>
                    <input
                      type={fieldKey === 'email' ? 'email' : 'text'}
                      value={value}
                      onChange={(e) =>
                        updateField(fieldKey as keyof SuperProfileDraft, e.target.value)
                      }
                      placeholder={`Nhập ${FIELD_LABELS[fieldKey] || fieldKey}`}
                      className="w-full h-10 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white text-[#101828] focus:border-[#155EEF] focus:outline-none"
                    />
                  </label>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#667085]">
                {completeness.missingFields.length > 0
                  ? `Còn thiếu: ${completeness.missingFields.map((f) => FIELD_LABELS[f] || f).join(', ')}`
                  : 'Đã đủ thông tin bắt buộc để chuyển sang hàng đợi thẩm định độc lập.'}
              </p>
              <button
                type="button"
                onClick={handleSubmitProfile}
                className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
              >
                Lưu & Gửi kiểm duyệt (DEMO)
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: Multi-org Memberships & Single-use Invitations */}
      {tab === 'memberships' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#101828]">
                  Thành viên tổ chức: {activeOrg.name}
                </h2>
                <p className="text-xs text-[#667085]">
                  Quyền <span className="font-mono">org_admin</span> bắt buộc người phê duyệt khác với người tạo yêu cầu.
                </p>
              </div>
              <label className="text-xs flex items-center gap-2">
                <span className="text-[#667085]">Đóng vai người duyệt (DEMO):</span>
                <select
                  value={actingActorId}
                  onChange={(e) => setActingActorId(e.target.value)}
                  className="h-8 px-2 border border-[#D0D5DD] rounded bg-white text-xs text-[#101828]"
                >
                  <option value="usr-demo-owner">Owner (người tạo yêu cầu)</option>
                  <option value="usr-demo-checker">Checker độc lập</option>
                </select>
              </label>
            </div>

            <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-md overflow-hidden">
              {memberships.map((m) => (
                <div
                  key={m.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#101828]">{m.memberName}</p>
                    <p className="text-[11px] text-[#667085] truncate">{m.memberEmail}</p>
                    <p className="text-[11px] font-mono text-[#344054] mt-1">
                      role: {m.role} · status: {m.status}
                    </p>
                  </div>
                  <div className="shrink-0">
                    {m.status === 'pending_approval' ? (
                      <button
                        type="button"
                        onClick={() => handleApproveMembership(m)}
                        className="h-8 px-3 bg-[#101828] text-white text-xs font-semibold rounded hover:bg-[#1D2939] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Phê duyệt
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-[#067647]">Đã kích hoạt</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828]">Tạo lời mời dùng một lần</h2>
            <form onSubmit={handleCreateInvite} className="space-y-3">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="email.thanhvien@congty.example"
                className="w-full h-10 px-3 text-xs border border-[#D0D5DD] rounded-md"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as OrgMembershipRole)}
                className="w-full h-10 px-3 text-xs border border-[#D0D5DD] rounded-md bg-white"
              >
                <option value="buyer_member">buyer_member</option>
                <option value="procurement_manager">procurement_manager</option>
                <option value="finance_approver">finance_approver</option>
                <option value="seller_operator">seller_operator</option>
                <option value="org_admin">org_admin (yêu cầu Maker-Checker)</option>
              </select>
              <button
                type="submit"
                className="w-full h-10 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer"
              >
                Tạo lời mời (72 giờ)
              </button>
            </form>

            <div className="space-y-2 pt-2 border-t border-[#E4E7EC]">
              <p className="text-xs font-semibold text-[#344054]">
                Danh sách lời mời ({invites.length})
              </p>
              {invites.length === 0 ? (
                <p className="text-xs text-[#667085]">Chưa có lời mời nào được tạo trong phiên này.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {invites.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-3 border border-[#E4E7EC] rounded-md bg-[#F5F7FA] text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#101828] truncate">
                          {inv.inviteeEmail}
                        </span>
                        <span className="font-mono text-[10px] text-[#475467]">{inv.role}</span>
                      </div>
                      <p className="text-[11px] font-mono text-[#667085]">
                        mã kiểm tra: {inv.tokenHash}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#667085]">
                          {inv.usedAt ? 'Đã sử dụng' : 'Chưa sử dụng'}
                        </span>
                        {!inv.usedAt && (
                          <button
                            type="button"
                            onClick={() => handleAcceptInvite(inv)}
                            className="text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer"
                          >
                            Mô phỏng chấp nhận
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Tab 3: Demo Preview vs Real Authenticated Permissions */}
      {tab === 'permissions' && (
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#101828]">
              Phân tách tuyệt đối giữa xem trước giao diện và quyền máy chủ
            </h2>
            <p className="text-xs text-[#475467]">{boundary.explanation}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            <div className="p-5 border border-[#E4E7EC] rounded-lg bg-[#F5F7FA] space-y-2">
              <p className="text-xs font-semibold text-[#B54708]">Góc nhìn giao diện (DEMO Preview)</p>
              <p className="text-base font-bold text-[#101828]">{activeRoleLabel}</p>
              <p className="text-xs font-mono text-[#475467]">
                demoRolePreview: {boundary.demoRolePreview}
              </p>
              <p className="text-xs font-mono font-semibold text-[#B42318]">
                grantsServerAccess: {String(boundary.grantsServerAccess)}
              </p>
            </div>
            <div className="p-5 border border-[#E4E7EC] rounded-lg bg-white space-y-2">
              <p className="text-xs font-semibold text-[#067647]">Quyền máy chủ đã xác thực</p>
              <p className="text-base font-bold text-[#101828]">
                {boundary.authenticatedUserId || 'Chưa gắn phiên đăng nhập thật'}
              </p>
              <p className="text-xs font-mono text-[#475467]">
                runtimeMode: {boundary.runtimeMode}
              </p>
              <p className="text-xs text-[#667085]">
                Ở CONNECTED_STAGING và PRODUCTION_MODE, header chuyển vai trò demo bị máy chủ bỏ qua hoàn toàn.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Consents, Export & Account Deletion */}
      {tab === 'privacy' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
            <h2 className="text-base font-bold text-[#101828]">Nhật ký đồng thuận (Consent Ledger)</h2>
            <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-md">
              {consents.map((c) => (
                <div key={c.id} className="p-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#101828]">
                      {c.label} {c.required ? '(Bắt buộc)' : ''}
                    </p>
                    <p className="text-[11px] font-mono text-[#667085] mt-1">
                      purpose: {c.purpose} · updated: {c.updatedAt.slice(0, 10)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={c.required}
                    onClick={() => toggleConsent(c.id)}
                    className={`h-8 px-3 rounded text-xs font-semibold shrink-0 ${
                      c.required
                        ? 'bg-[#F5F7FA] text-[#667085] cursor-not-allowed'
                        : c.granted
                        ? 'bg-[#067647] text-white cursor-pointer'
                        : 'border border-[#D0D5DD] text-[#101828] cursor-pointer'
                    }`}
                  >
                    {c.granted ? 'Đã đồng ý' : 'Đã tắt'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3">
              <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
                <Download className="w-4 h-4 text-[#155EEF]" />
                Xuất dữ liệu tài khoản (JSON)
              </h2>
              <p className="text-xs text-[#475467]">
                Tải về bản sao dữ liệu theo đúng phạm vi tổ chức của bạn từ máy chủ API kết hợp hồ sơ nháp hiện tại.
              </p>
              <button
                type="button"
                disabled={exporting}
                onClick={handleExportAccountData}
                className="w-full h-10 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] disabled:opacity-60 cursor-pointer"
              >
                {exporting ? 'Đang tạo gói xuất...' : 'Xuất dữ liệu JSON'}
              </button>
            </div>

            <form
              onSubmit={handleDeletionRequest}
              className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-3"
            >
              <h2 className="text-base font-bold text-[#101828] flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-[#B42318]" />
                Yêu cầu xóa tài khoản
              </h2>
              <p className="text-xs text-[#475467]">
                Nhập chính xác cụm từ <span className="font-mono font-semibold">DELETE MY ACCOUNT</span> để gửi yêu cầu xử lý theo SLA 30 ngày.
              </p>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE MY ACCOUNT"
                className="w-full h-10 px-3 text-xs font-mono border border-[#D0D5DD] rounded-md"
              />
              <button
                type="submit"
                disabled={deleteSubmitting}
                className="w-full h-10 bg-[#B42318] text-white text-xs font-semibold rounded-md hover:bg-[#912018] disabled:opacity-60 cursor-pointer"
              >
                {deleteSubmitting ? 'Đang ghi nhận...' : 'Gửi yêu cầu xóa tài khoản'}
              </button>
              {deleteResult && (
                <div className="p-3 rounded-md bg-[#F5F7FA] border border-[#E4E7EC] text-[11px] text-[#344054] space-y-1">
                  <p className="font-semibold">Đã tạo yêu cầu: {deleteResult.id}</p>
                  <p>Thời hạn xử lý (SLA): {deleteResult.slaDays} ngày</p>
                  <p className="font-mono truncate">Hạn dự kiến: {deleteResult.scheduledPurgeAt}</p>
                </div>
              )}
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
