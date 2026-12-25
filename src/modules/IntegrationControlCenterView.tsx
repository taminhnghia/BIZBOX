import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Plug,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Locale } from '../data/types';

type IntegrationStatus =
  | 'not_configured'
  | 'configured'
  | 'verification_pending'
  | 'connected'
  | 'connection_failed'
  | 'disabled'
  | 'restricted';

interface ServiceCard {
  key: string;
  name: string;
  category: string;
  purpose: string;
  status: IntegrationStatus;
  environment: string;
  requiredVariables: string[];
  missingVariables: string[];
  capabilities: string[];
  docFile: string;
  mandatoryForProduction: boolean;
}

interface TestResult {
  serviceKey: string;
  ok: boolean;
  status: IntegrationStatus;
  message: string;
  testedAt: string;
}

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    refresh: string;
    testing: string;
    testBtn: string;
    allTab: string;
    missingVars: string;
    noMissing: string;
    mandatory: string;
    optional: string;
    docLabel: string;
    loadError: string;
    secretGuard: string;
    statuses: Record<IntegrationStatus, string>;
    categories: Record<string, string>;
  }
> = {
  vi: {
    eyebrow: 'BIZBOX 360 V14.0 · Quản lý tích hợp',
    title: 'Trung tâm kiểm soát tích hợp hệ thống',
    subtitle:
      'Hiển thị trạng thái cấu hình thực tế của 16 dịch vụ nền tảng và 9 đầu nối hệ sinh thái NEXO. Không bao giờ hiển thị giá trị bí mật ra trình duyệt.',
    refresh: 'Làm mới',
    testing: 'Đang kiểm tra...',
    testBtn: 'Kiểm tra kết nối',
    allTab: 'Tất cả',
    missingVars: 'Biến cấu hình còn thiếu',
    noMissing: 'Đủ tên biến cấu hình (chờ xác minh kết nối thực tế)',
    mandatory: 'Bắt buộc cho vận hành thực tế',
    optional: 'Tùy chọn',
    docLabel: 'Tài liệu hướng dẫn',
    loadError: 'Không thể tải danh sách tích hợp từ máy chủ.',
    secretGuard: 'Toàn bộ khóa bí mật chỉ nằm trên máy chủ và không bao giờ xuất hiện trong giao diện.',
    statuses: {
      not_configured: 'Chưa cấu hình',
      configured: 'Đã cấu hình',
      verification_pending: 'Chờ xác minh',
      connected: 'Đã kết nối',
      connection_failed: 'Kết nối thất bại',
      disabled: 'Đang tắt',
      restricted: 'Đang giới hạn',
    },
    categories: {
      platform: 'Nền tảng',
      payment: 'Thanh toán',
      messaging: 'Thư điện tử',
      ai: 'Trợ lý thông minh',
      security: 'Bảo mật',
      observability: 'Giám sát',
      automation: 'Tự động hóa',
      ecosystem: 'Hệ sinh thái',
    },
  },
  en: {
    eyebrow: 'BIZBOX 360 V14.0 · Integration Management',
    title: 'Integration Control Center',
    subtitle:
      'Displays real configuration status for 16 platform services and 9 NEXO ecosystem connectors. Secret values are never exposed to browsers.',
    refresh: 'Refresh',
    testing: 'Testing...',
    testBtn: 'Test connection',
    allTab: 'All',
    missingVars: 'Missing variables',
    noMissing: 'Required variable names present (pending live verification)',
    mandatory: 'Mandatory for production',
    optional: 'Optional',
    docLabel: 'Setup guide',
    loadError: 'Unable to load integration registry from server.',
    secretGuard: 'All secret keys remain strictly server-side and are never displayed in the browser.',
    statuses: {
      not_configured: 'Not configured',
      configured: 'Configured',
      verification_pending: 'Verification pending',
      connected: 'Connected',
      connection_failed: 'Connection failed',
      disabled: 'Disabled',
      restricted: 'Restricted',
    },
    categories: {
      platform: 'Platform',
      payment: 'Payment',
      messaging: 'Email',
      ai: 'AI',
      security: 'Security',
      observability: 'Observability',
      automation: 'Automation',
      ecosystem: 'Ecosystem',
    },
  },
  zh: {
    eyebrow: 'BIZBOX 360 V14.0 · 集成管理',
    title: '集成控制中心',
    subtitle: '展示 16 项平台服务与 9 项 NEXO 生态连接器的真实配置状态，绝不在浏览器中暴露密钥值。',
    refresh: '刷新',
    testing: '测试中...',
    testBtn: '测试连接',
    allTab: '全部',
    missingVars: '缺少的配置变量',
    noMissing: '变量名已齐备（待线上验证）',
    mandatory: '生产环境必选',
    optional: '可选',
    docLabel: '配置文档',
    loadError: '无法从服务器加载集成清单。',
    secretGuard: '所有密钥仅保存在服务端，绝不在界面展示。',
    statuses: {
      not_configured: '未配置',
      configured: '已配置',
      verification_pending: '待验证',
      connected: '已连接',
      connection_failed: '连接失败',
      disabled: '已禁用',
      restricted: '受限制',
    },
    categories: {
      platform: '基础平台',
      payment: '支付',
      messaging: '邮件',
      ai: '智能助手',
      security: '安全',
      observability: '监控',
      automation: '自动化',
      ecosystem: '生态',
    },
  },
  ja: {
    eyebrow: 'BIZBOX 360 V14.0 · 連携管理',
    title: '連携コントロールセンター',
    subtitle: '16の基盤サービスと9のNEXOエコシステム接続の実構成状態を表示します。秘密鍵の値はブラウザに露出しません。',
    refresh: '更新',
    testing: '確認中...',
    testBtn: '接続テスト',
    allTab: 'すべて',
    missingVars: '未設定の環境変数',
    noMissing: '変数名は設定済み（実接続の検証待ち）',
    mandatory: '本番必須',
    optional: '任意',
    docLabel: '設定ガイド',
    loadError: 'サーバーから連携一覧を取得できませんでした。',
    secretGuard: 'すべての秘密鍵はサーバー側のみで管理され、画面には表示されません。',
    statuses: {
      not_configured: '未設定',
      configured: '設定済み',
      verification_pending: '検証待ち',
      connected: '接続済み',
      connection_failed: '接続失敗',
      disabled: '無効',
      restricted: '制限中',
    },
    categories: {
      platform: '基盤',
      payment: '決済',
      messaging: 'メール',
      ai: 'AI',
      security: 'セキュリティ',
      observability: '監視',
      automation: '自動化',
      ecosystem: 'エコシステム',
    },
  },
  ko: {
    eyebrow: 'BIZBOX 360 V14.0 · 연동 관리',
    title: '연동 제어 센터',
    subtitle: '16개 플랫폼 서비스와 9개 NEXO 생태계 커넥터의 실제 구성 상태를 표시합니다. 비밀 키 값은 브라우저에 노출되지 않습니다.',
    refresh: '새로고침',
    testing: '확인 중...',
    testBtn: '연결 테스트',
    allTab: '전체',
    missingVars: '누락된 환경 변수',
    noMissing: '필수 변수명이 존재합니다(실제 연결 검증 대기)',
    mandatory: '운영 필수',
    optional: '선택',
    docLabel: '설정 안내서',
    loadError: '서버에서 연동 목록을 불러오지 못했습니다.',
    secretGuard: '모든 비밀 키는 서버에만 보관되며 화면에 표시되지 않습니다.',
    statuses: {
      not_configured: '미구성',
      configured: '구성됨',
      verification_pending: '검증 대기',
      connected: '연결됨',
      connection_failed: '연결 실패',
      disabled: '비활성',
      restricted: '제한됨',
    },
    categories: {
      platform: '플랫폼',
      payment: '결제',
      messaging: '이메일',
      ai: 'AI',
      security: '보안',
      observability: '모니터링',
      automation: '자동화',
      ecosystem: '생태계',
    },
  },
};

function badgeClass(status: IntegrationStatus): string {
  switch (status) {
    case 'connected':
      return 'bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]';
    case 'configured':
    case 'verification_pending':
      return 'bg-[#EFF8FF] text-[#175CD3] border-[#B2DDFF]';
    case 'connection_failed':
      return 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]';
    case 'restricted':
      return 'bg-[#FFF4E5] text-[#B54708] border-[#FEDF89]';
    default:
      return 'bg-[#F5F7FA] text-[#475467] border-[#E4E7EC]';
  }
}

export function IntegrationControlCenterView() {
  const { locale, toast } = useApp();
  const tx = COPY[locale];
  const [services, setServices] = useState<ServiceCard[]>([]);
  const [mode, setMode] = useState('DEMO_MODE');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [testingKey, setTestingKey] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, TestResult>>({});

  const loadRegistry = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/v1/integrations/control');
      if (!resp.ok) throw new Error(tx.loadError);
      const data = (await resp.json()) as { mode: string; services: ServiceCard[] };
      setMode(data.mode);
      setServices(data.services || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : tx.loadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRegistry();
  }, []);

  const handleTest = async (serviceKey: string) => {
    setTestingKey(serviceKey);
    try {
      const resp = await fetch('/api/v1/integrations/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceKey }),
      });
      const data = (await resp.json()) as TestResult;
      setResults((prev) => ({ ...prev, [serviceKey]: data }));
      toast(data.message, data.ok ? 'success' : 'info');
    } catch {
      toast(tx.loadError, 'warning');
    } finally {
      setTestingKey(null);
    }
  };

  const categories = useMemo(() => ['all', ...Array.from(new Set(services.map((s) => s.category)))], [services]);
  const visibleServices = useMemo(
    () => (categoryFilter === 'all' ? services : services.filter((s) => s.category === categoryFilter)),
    [services, categoryFilter]
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <header className="bg-white border border-[#E4E7EC] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1.5">
            <Plug className="w-4 h-4" /> {tx.eyebrow} · {mode}
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#101828]">{tx.title}</h1>
          <p className="text-sm text-[#475467]">{tx.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => void loadRegistry()}
          className="h-9 px-4 border border-[#D0D5DD] rounded-md text-xs font-semibold text-[#101828] hover:border-[#155EEF] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {tx.refresh}
        </button>
      </header>

      <div className="p-3.5 bg-[#EFF8FF] border border-[#B2DDFF] rounded-lg text-xs text-[#175CD3] flex items-center gap-2">
        <KeyRound className="w-4 h-4 shrink-0" />
        <span>{tx.secretGuard}</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`h-8 px-3 rounded-md text-xs font-medium border cursor-pointer ${
              categoryFilter === cat
                ? 'bg-[#101828] text-white border-[#101828]'
                : 'bg-white text-[#475467] border-[#E4E7EC] hover:border-[#155EEF]'
            }`}
          >
            {cat === 'all' ? `${tx.allTab} (${services.length})` : tx.categories[cat] || cat}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 bg-[#FEF3F2] border border-[#FECDCA] rounded-lg text-xs text-[#B42318] flex items-center gap-2">
          <XCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleServices.map((svc) => {
          const testRes = results[svc.key];
          return (
            <article key={svc.key} className="bg-white border border-[#E4E7EC] rounded-lg p-5 flex flex-col gap-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-[#667085]">{tx.categories[svc.category] || svc.category}</p>
                  <h2 className="text-sm font-bold text-[#101828] mt-0.5">{svc.name}</h2>
                </div>
                <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap ${badgeClass(svc.status)}`}>
                  {tx.statuses[svc.status]}
                </span>
              </div>

              <p className="text-[#475467] leading-relaxed">{svc.purpose}</p>

              <div className="space-y-1 bg-[#F5F7FA] border border-[#E4E7EC] rounded p-3">
                <p className="font-semibold text-[#344054]">{tx.missingVars}:</p>
                {svc.missingVariables.length > 0 ? (
                  <p className="font-mono text-[11px] text-[#B42318] break-words">
                    {svc.missingVariables.join(', ')}
                  </p>
                ) : (
                  <p className="text-[11px] text-[#067647] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {tx.noMissing}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#667085]">
                <span>{svc.mandatoryForProduction ? tx.mandatory : tx.optional}</span>
                <span className="font-mono truncate max-w-[170px]" title={svc.docFile}>
                  {tx.docLabel}: {svc.docFile}
                </span>
              </div>

              {testRes && (
                <div className="p-2.5 rounded border border-[#E4E7EC] bg-[#F9FAFB] text-[11px] text-[#344054] flex items-start gap-1.5">
                  {testRes.ok ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#067647] shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5 text-[#B54708] shrink-0 mt-0.5" />
                  )}
                  <span className="break-words">{testRes.message}</span>
                </div>
              )}

              <button
                type="button"
                disabled={testingKey === svc.key}
                onClick={() => void handleTest(svc.key)}
                className="mt-auto h-9 px-3 border border-[#D0D5DD] rounded-md font-semibold text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF] cursor-pointer disabled:opacity-60"
              >
                {testingKey === svc.key ? tx.testing : tx.testBtn}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
