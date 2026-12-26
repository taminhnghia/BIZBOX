import { useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, GitBranch, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SMART_BUSINESS_WORKFLOWS_10 } from '../data/businessWorkflowsV16';
import type { Locale } from '../data/types';

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    startLabel: string;
    roleLabel: string;
    dataLabel: string;
    outcomeLabel: string;
    openStep: string;
    progressLabel: (done: number, total: number) => string;
    safetyNote: string;
  }
> = {
  vi: {
    eyebrow: 'Quy trình liên phân hệ · BIZBOX 360 V19.0.0-RC.2',
    title: '10 quy trình nghiệp vụ doanh nghiệp thông minh',
    subtitle: 'Đi từ nhu cầu thực tế đến kết quả rõ ràng: mỗi quy trình kết nối trực tiếp công cụ tính toán, danh bạ, mặt bằng và thương mại — không tự tạo giao dịch khi chưa có xác nhận.',
    startLabel: 'Điểm bắt đầu',
    roleLabel: 'Vai trò yêu cầu',
    dataLabel: 'Dữ liệu sử dụng',
    outcomeLabel: 'Kết quả đầu ra',
    openStep: 'Mở bước',
    progressLabel: (d, t) => `Tiến độ: ${d}/${t} bước`,
    safetyNote: 'Nguyên tắc an toàn: đánh dấu tiến độ chỉ lưu cục bộ để hướng dẫn thao tác, tuyệt đối không tự gửi yêu cầu hay tạo nghĩa vụ tài chính.',
  },
  en: {
    eyebrow: 'Cross-Module Workflows · BIZBOX 360 V19.0.0-RC.2',
    title: '10 Smart Business Workflows',
    subtitle: 'Guided end-to-end journeys linking utilities, directory, spaces, and commerce — never creating transactions or commitments without explicit confirmation.',
    startLabel: 'Start point',
    roleLabel: 'Required role',
    dataLabel: 'Data used',
    outcomeLabel: 'Expected outcome',
    openStep: 'Open step',
    progressLabel: (d, t) => `Progress: ${d}/${t} steps`,
    safetyNote: 'Safety rule: step checkmarks stay local to guide your workflow and never submit requests or financial commitments automatically.',
  },
  zh: {
    eyebrow: '跨模块流程 · BIZBOX 360 V19.0.0-RC.2',
    title: '10大智能企业业务流程',
    subtitle: '串联实用工具、名录、空间与交易环节，未经用户明确确认绝不自动发起交易。',
    startLabel: '起点',
    roleLabel: '所需角色',
    dataLabel: '涉及数据',
    outcomeLabel: '预期结果',
    openStep: '进入步骤',
    progressLabel: (d, t) => `进度：${d}/${t} 步`,
    safetyNote: '安全原则：勾选进度仅保存在本地用于引导操作，不会自动发送请求或生成财务义务。',
  },
  ja: {
    eyebrow: 'モジュール横断フロー · BIZBOX 360 V19.0.0-RC.2',
    title: '10のスマート業務ワークフロー',
    subtitle: 'ツール・名簿・空間・商取引を横断して案内します。明示的な確認なしに取引を自動作成しません。',
    startLabel: '開始点',
    roleLabel: '必要ロール',
    dataLabel: '利用データ',
    outcomeLabel: '期待成果',
    openStep: '開く',
    progressLabel: (d, t) => `進捗: ${d}/${t} ステップ`,
    safetyNote: '安全原則：チェック状態はローカルの進行管理のみで、自動発注や契約締結は行いません。',
  },
  ko: {
    eyebrow: '모듈 통합 워크플로 · BIZBOX 360 V19.0.0-RC.2',
    title: '10대 스마트 비즈니스 워크플로',
    subtitle: '도구, 디렉토리, 공간, 커머스를 연결하며 명시적 확인 없이는 거래를 자동 생성하지 않습니다.',
    startLabel: '시작점',
    roleLabel: '필요 역할',
    dataLabel: '사용 데이터',
    outcomeLabel: '기대 결과',
    openStep: '열기',
    progressLabel: (d, t) => `진행률: ${d}/${t} 단계`,
    safetyNote: '안전 원칙: 체크 상태는 로컬 안내용이며 자동 요청이나 재무 의무를 생성하지 않습니다.',
  },
};

const STORAGE_KEY = 'bizbox_v16_workflow_checks_v1';

function loadChecks(): Record<string, boolean> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function SmartWorkflowsView() {
  const { locale, navigate } = useApp();
  const c = COPY[locale] ?? COPY.vi;
  const [checks, setChecks] = useState<Record<string, boolean>>(() => loadChecks());
  const [activeId, setActiveId] = useState<string>(SMART_BUSINESS_WORKFLOWS_10[0].id);

  const toggleStep = (stepId: string) => {
    setChecks((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] };
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        }
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const activeWf =
    SMART_BUSINESS_WORKFLOWS_10.find((w) => w.id === activeId) ?? SMART_BUSINESS_WORKFLOWS_10[0];
  const doneCount = activeWf.steps.filter((s) => Boolean(checks[s.id])).length;

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <section className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">{c.eyebrow}</p>
        <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-[#155EEF]" />
          {c.title}
        </h1>
        <p className="text-sm text-[#475467] max-w-3xl">{c.subtitle}</p>
        <p className="text-[11px] text-[#B54708] bg-[#FFFAEB] border border-[#FEDF89] rounded px-3 py-1.5 w-fit">
          {c.safetyNote}
        </p>
      </section>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-2">
          {SMART_BUSINESS_WORKFLOWS_10.map((wf) => {
            const d = wf.steps.filter((s) => Boolean(checks[s.id])).length;
            const selected = wf.id === activeWf.id;
            return (
              <button
                key={wf.id}
                type="button"
                onClick={() => setActiveId(wf.id)}
                className={`w-full text-left p-3.5 rounded-lg border transition cursor-pointer ${
                  selected
                    ? 'bg-[#EFF8FF] border-[#155EEF]'
                    : 'bg-white border-[#E4E7EC] hover:border-[#155EEF]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-[#667085]">{wf.id}</span>
                  <span className="font-mono text-[#175CD3]">{d}/{wf.steps.length}</span>
                </div>
                <p className="text-sm font-bold text-[#101828] mt-0.5">{wf.title[locale]}</p>
              </button>
            );
          })}
        </aside>

        <section className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-[#667085]">{activeWf.id}</span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#EFF8FF] text-[#175CD3] border border-[#B2DDFF]">
                {c.progressLabel(doneCount, activeWf.steps.length)}
              </span>
            </div>
            <h2 className="text-xl font-bold text-[#101828]">{activeWf.title[locale]}</h2>
            <p className="text-sm text-[#475467]">{activeWf.summary[locale]}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-[#F9FAFB] border border-[#E4E7EC] rounded-md">
              <p className="text-[#667085]">{c.startLabel}</p>
              <p className="font-semibold text-[#101828] mt-0.5">{activeWf.startPoint[locale]}</p>
            </div>
            <div className="p-3 bg-[#F9FAFB] border border-[#E4E7EC] rounded-md">
              <p className="text-[#667085]">{c.roleLabel}</p>
              <p className="font-mono font-semibold text-[#101828] mt-0.5">{activeWf.requiredRole}</p>
            </div>
            <div className="p-3 bg-[#F9FAFB] border border-[#E4E7EC] rounded-md">
              <p className="text-[#667085]">{c.dataLabel}</p>
              <p className="text-[#101828] mt-0.5">{activeWf.dataScope[locale]}</p>
            </div>
            <div className="p-3 bg-[#F9FAFB] border border-[#E4E7EC] rounded-md">
              <p className="text-[#667085]">{c.outcomeLabel}</p>
              <p className="font-semibold text-[#101828] mt-0.5">{activeWf.outcome[locale]}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {activeWf.steps.map((step, idx) => {
              const checked = Boolean(checks[step.id]);
              const target = step.toolSlug ? `/tools/${step.toolSlug}` : step.route || '/';
              return (
                <div
                  key={step.id}
                  className="p-3.5 border border-[#E4E7EC] rounded-md flex flex-wrap items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    aria-pressed={checked}
                    className="inline-flex items-center gap-2.5 text-left text-sm cursor-pointer"
                  >
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4 text-[#079455] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#98A2B3] shrink-0" />
                    )}
                    <span className="font-mono text-xs text-[#667085]">{idx + 1}.</span>
                    <span className={checked ? 'line-through text-[#667085]' : 'font-medium text-[#101828]'}>
                      {step.label[locale]}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(target)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#101828] text-white rounded hover:bg-[#155EEF] cursor-pointer"
                  >
                    {c.openStep}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <p className="p-3 bg-[#EFF8FF] border border-[#B2DDFF] rounded-md text-xs text-[#175CD3] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{activeWf.confirmationNote[locale]}</span>
          </p>
        </section>
      </div>
    </div>
  );
}
