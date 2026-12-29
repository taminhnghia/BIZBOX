import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Lock,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { isDemoMode } from '../../lib/runtimeMode';
import { WIKI_CATEGORIES, WIKI_TOPICS_100, getWikiTopicsByCategory } from '../../lib/wikiTopics';
import {
  getFeatureStatusLabel,
  getPublicationStatusLabel,
  resolveWikiArticle,
} from '../../lib/wikiContent';
import type { WikiAudienceRole, WikiCategoryId, WikiLocalized } from '../../lib/wikiTypes';
import type { Locale } from '../../data/types';

const UI_COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    popularTitle: string;
    categoriesTitle: string;
    roleTitle: string;
    roles: { id: 'all' | WikiAudienceRole; label: string }[];
    topicsCount: string;
    publishedOnlyNote: string;
    backToWiki: string;
    openFeature: string;
    sections: {
      objective: string;
      audience: string;
      prerequisites: string;
      plan: string;
      status: string;
      steps: string;
      outcome: string;
      faq: string;
      trouble: string;
      related: string;
      meta: string;
    };
    tocTitle: string;
    prev: string;
    next: string;
    noResults: string;
    adminBlockedTitle: string;
    adminBlockedDesc: string;
    supportTitle: string;
    supportDesc: string;
    supportCta: string;
  }
> = {
  vi: {
    eyebrow: 'BIZBOX Business Wiki & Help Center · Chuẩn TIM Wiki V1.0',
    title: 'Trung tâm Hướng dẫn & Tự vận hành BIZBOX 360',
    subtitle: 'Tự đăng ký, tự triển khai, tự tìm hiểu — không cần chờ hỗ trợ thủ công. Phân biệt rõ chức năng LIVE, DEMO và đang phát triển.',
    searchPlaceholder: 'Tìm hướng dẫn theo từ khóa, chức năng (VD: RFQ, đăng ký, Starter, claim)...',
    popularTitle: 'Hướng dẫn đã xuất bản nên đọc trước',
    categoriesTitle: '9 nhóm chủ đề (100 bài định hướng WK001–WK100)',
    roleTitle: 'Lọc theo vai trò',
    roles: [
      { id: 'all', label: 'Tất cả' },
      { id: 'visitor', label: 'Khách mới' },
      { id: 'buyer', label: 'Mua hàng' },
      { id: 'supplier', label: 'Nhà cung cấp' },
      { id: 'org_admin', label: 'Quản trị DN' },
      { id: 'intl_buyer', label: 'Quốc tế' },
    ],
    topicsCount: 'chủ đề',
    publishedOnlyNote: 'Các bài có nhãn “Bản nháp / Chờ tích hợp” sẽ được xuất bản đầy đủ ngay sau khi chức năng hoàn tất nghiệm thu.',
    backToWiki: 'Quay lại Wiki',
    openFeature: 'Mở chức năng',
    sections: {
      objective: 'Mục tiêu',
      audience: 'Đối tượng sử dụng',
      prerequisites: 'Điều kiện sử dụng',
      plan: 'Gói hội viên',
      status: 'Trạng thái tính năng',
      steps: 'Hướng dẫn từng bước',
      outcome: 'Kết quả mong đợi',
      faq: 'Câu hỏi thường gặp',
      trouble: 'Lỗi thường gặp & cách xử lý',
      related: 'Bài viết liên quan',
      meta: 'Thông tin phiên bản',
    },
    tocTitle: 'Mục lục bài viết',
    prev: 'Bài trước',
    next: 'Bài tiếp theo',
    noResults: 'Không tìm thấy bài hướng dẫn phù hợp.',
    adminBlockedTitle: 'Tài liệu quản trị nội bộ (RBAC)',
    adminBlockedDesc: 'Nội dung này chỉ dành cho quản trị viên nền tảng đã được cấp quyền. Không lập chỉ mục công khai.',
    supportTitle: 'Cần thêm hỗ trợ hoặc muốn gửi góp ý?',
    supportDesc: 'Không bao giờ gửi mật khẩu, mã OTP hay khóa bí mật qua biểu mẫu hỗ trợ.',
    supportCta: 'Gửi biểu mẫu quan tâm / hỗ trợ',
  },
  en: {
    eyebrow: 'BIZBOX Business Wiki & Help Center · TIM Wiki Standard V1.0',
    title: 'Self-Service Guides & Documentation Center',
    subtitle: 'Self-onboarding, self-learning, and self-service operations. Clear separation of LIVE, DEMO, and pending features.',
    searchPlaceholder: 'Search guides by keyword or module (e.g., RFQ, register, Starter, claim)...',
    popularTitle: 'Published starter guides',
    categoriesTitle: '9 topic groups (100-topic blueprint WK001–WK100)',
    roleTitle: 'Filter by role',
    roles: [
      { id: 'all', label: 'All' },
      { id: 'visitor', label: 'Visitor' },
      { id: 'buyer', label: 'Buyer' },
      { id: 'supplier', label: 'Supplier' },
      { id: 'org_admin', label: 'Org Admin' },
      { id: 'intl_buyer', label: 'International' },
    ],
    topicsCount: 'topics',
    publishedOnlyNote: 'Draft and pending-integration guides stay clearly tagged until live acceptance completes.',
    backToWiki: 'Back to Wiki',
    openFeature: 'Open feature',
    sections: {
      objective: 'Objective',
      audience: 'Target audience',
      prerequisites: 'Prerequisites',
      plan: 'Membership tier',
      status: 'Feature status',
      steps: 'Step-by-step guide',
      outcome: 'Expected outcome',
      faq: 'Frequently asked questions',
      trouble: 'Troubleshooting',
      related: 'Related articles',
      meta: 'Version info',
    },
    tocTitle: 'On this page',
    prev: 'Previous',
    next: 'Next',
    noResults: 'No matching guide found.',
    adminBlockedTitle: 'Internal Admin Runbook (RBAC)',
    adminBlockedDesc: 'Restricted to authorized platform administrators. Excluded from public indexing.',
    supportTitle: 'Need additional help?',
    supportDesc: 'Never share passwords, OTP codes, or secret keys in support messages.',
    supportCta: 'Open interest / support form',
  },
  zh: {
    eyebrow: 'BIZBOX 商业百科与帮助中心 · TIM Wiki 标准 V1.0',
    title: '自助使用指南与文档中心',
    subtitle: '自助入驻、自助学习、自助运营；明确区分已上线、演示与开发中功能。',
    searchPlaceholder: '按关键词搜索指南（如 RFQ、注册、Starter）...',
    popularTitle: '推荐已发布指南',
    categoriesTitle: '9 大主题组（WK001–WK100 蓝图）',
    roleTitle: '按角色筛选',
    roles: [
      { id: 'all', label: '全部' },
      { id: 'visitor', label: '访客' },
      { id: 'buyer', label: '采购' },
      { id: 'supplier', label: '供应商' },
      { id: 'org_admin', label: '企业管理' },
      { id: 'intl_buyer', label: '跨境' },
    ],
    topicsCount: '主题',
    publishedOnlyNote: '草稿及待集成文档在完成验收前均明确标注状态。',
    backToWiki: '返回百科',
    openFeature: '打开功能',
    sections: {
      objective: '目标',
      audience: '适用对象',
      prerequisites: '前置条件',
      plan: '所需套餐',
      status: '功能状态',
      steps: '分步操作',
      outcome: '预期结果',
      faq: '常见问题',
      trouble: '常见错误与处理',
      related: '相关文章',
      meta: '版本信息',
    },
    tocTitle: '本页目录',
    prev: '上一篇',
    next: '下一篇',
    noResults: '未找到匹配的指南。',
    adminBlockedTitle: '平台内部文档（RBAC）',
    adminBlockedDesc: '仅限已授权平台管理员访问，禁止公开索引。',
    supportTitle: '需要进一步协助？',
    supportDesc: '切勿通过任何表单发送密码、验证码或密钥。',
    supportCta: '前往咨询表单',
  },
  ja: {
    eyebrow: 'BIZBOX ビジネスWiki・ヘルプセンター · TIM Wiki V1.0',
    title: 'セルフサービス利用ガイド＆ドキュメント',
    subtitle: '自己登録・自己学習・自己運用を支援。稼働中・デモ・開発中を明確に区別します。',
    searchPlaceholder: 'キーワードで検索（例：RFQ、登録、Starter）...',
    popularTitle: '公開中の推奨ガイド',
    categoriesTitle: '9カテゴリ（WK001–WK100 全100テーマ）',
    roleTitle: 'ロールで絞り込み',
    roles: [
      { id: 'all', label: 'すべて' },
      { id: 'visitor', label: '訪問者' },
      { id: 'buyer', label: '購買' },
      { id: 'supplier', label: 'サプライヤー' },
      { id: 'org_admin', label: '組織管理者' },
      { id: 'intl_buyer', label: '海外' },
    ],
    topicsCount: '件',
    publishedOnlyNote: '下書き・連携待ちの記事は検収完了まで状態を明示します。',
    backToWiki: 'Wikiへ戻る',
    openFeature: '機能を開く',
    sections: {
      objective: '目的',
      audience: '対象者',
      prerequisites: '前提条件',
      plan: '対象プラン',
      status: '機能ステータス',
      steps: '手順',
      outcome: '期待される結果',
      faq: 'よくある質問',
      trouble: 'トラブルシューティング',
      related: '関連記事',
      meta: 'バージョン情報',
    },
    tocTitle: '目次',
    prev: '前へ',
    next: '次へ',
    noResults: '一致するガイドが見つかりません。',
    adminBlockedTitle: '管理者専用ドキュメント (RBAC)',
    adminBlockedDesc: '権限のあるプラットフォーム管理者のみ閲覧可能です。',
    supportTitle: 'さらにサポートが必要ですか？',
    supportDesc: 'パスワード・OTP・秘密鍵は絶対に送信しないでください。',
    supportCta: '相談フォームを開く',
  },
  ko: {
    eyebrow: 'BIZBOX 비즈니스 위키 & 도움말 센터 · TIM Wiki V1.0',
    title: '셀프서비스 가이드 및 문서 센터',
    subtitle: '자가 온보딩·학습·운영을 지원하며 운영·데모·개발 중 상태를 명확히 구분합니다.',
    searchPlaceholder: '키워드로 검색 (예: RFQ, 가입, Starter)...',
    popularTitle: '게시된 주요 가이드',
    categoriesTitle: '9개 주제 그룹 (WK001–WK100 총 100개)',
    roleTitle: '역할별 필터',
    roles: [
      { id: 'all', label: '전체' },
      { id: 'visitor', label: '방문자' },
      { id: 'buyer', label: '구매자' },
      { id: 'supplier', label: '공급사' },
      { id: 'org_admin', label: '조직 관리자' },
      { id: 'intl_buyer', label: '해외' },
    ],
    topicsCount: '주제',
    publishedOnlyNote: '초안 및 연동 대기 문서는 검수 완료 시까지 상태를 명확히 표시합니다.',
    backToWiki: '위키로 돌아가기',
    openFeature: '기능 열기',
    sections: {
      objective: '목표',
      audience: '대상 사용자',
      prerequisites: '사전 조건',
      plan: '필요 요금제',
      status: '기능 상태',
      steps: '단계별 안내',
      outcome: '예상 결과',
      faq: '자주 묻는 질문',
      trouble: '문제 해결',
      related: '관련 문서',
      meta: '버전 정보',
    },
    tocTitle: '목차',
    prev: '이전 글',
    next: '다음 글',
    noResults: '일치하는 가이드를 찾을 수 없습니다.',
    adminBlockedTitle: '내부 관리자 문서 (RBAC)',
    adminBlockedDesc: '권한이 부여된 플랫폼 관리자만 열람할 수 있습니다.',
    supportTitle: '추가 도움이 필요하신가요?',
    supportDesc: '비밀번호·OTP·비밀키는 절대 전송하지 마세요.',
    supportCta: '상담 폼 열기',
  },
};

function tx(obj: WikiLocalized, locale: Locale): string {
  return obj[locale] ?? obj.vi;
}

export function BusinessWikiView({
  categoryId,
  articleSlug,
}: {
  categoryId?: string;
  articleSlug?: string;
}) {
  const { locale, navigate } = useApp();
  const auth = useAuth();
  const c = UI_COPY[locale] ?? UI_COPY.vi;

  // Strictly enforce RBAC on internal platform-admin docs outside DEMO_MODE
  const canViewAdminDocs = isDemoMode() || Boolean(auth.isAuthenticated && auth.isPlatformAdmin);

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | WikiAudienceRole>('all');
  const [tocOpenMobile, setTocOpenMobile] = useState(false);

  const visibleTopics = useMemo(
    () => WIKI_TOPICS_100.filter((t) => (!t.adminOnly ? true : canViewAdminDocs)),
    [canViewAdminDocs]
  );

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleTopics.filter((t) => {
      if (categoryId && t.categoryId !== categoryId) return false;
      if (roleFilter !== 'all' && !t.audienceRoles.includes(roleFilter)) return false;
      if (!q) return true;
      const hay = [
        t.articleId,
        t.title.vi,
        t.title.en,
        t.summary.vi,
        t.summary.en,
        ...t.keywords,
        ...t.relatedRoutes,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [visibleTopics, categoryId, roleFilter, query]);

  // Article Detail View
  if (categoryId && articleSlug) {
    const isAdminCat = categoryId === 'platform-admin';
    if (isAdminCat && !canViewAdminDocs) {
      return (
        <div className="max-w-lg mx-auto px-4 py-16">
          <div className="bg-white border border-[#FECACA] rounded-xl p-8 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FEF2F2] text-[#B42318] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-[#101828]">{c.adminBlockedTitle}</h1>
            <p className="text-xs text-[#475467]">{c.adminBlockedDesc}</p>
            <button
              type="button"
              onClick={() => navigate('/wiki')}
              className="h-10 px-5 text-xs font-semibold bg-[#101828] text-white rounded-md cursor-pointer"
            >
              {c.backToWiki}
            </button>
          </div>
        </div>
      );
    }

    const article = resolveWikiArticle(categoryId, articleSlug);
    if (!article) {
      return (
        <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
          <p className="text-sm text-[#475467]">{c.noResults}</p>
          <button
            type="button"
            onClick={() => navigate('/wiki')}
            className="h-10 px-5 text-xs font-semibold bg-[#155EEF] text-white rounded-md cursor-pointer"
          >
            {c.backToWiki}
          </button>
        </div>
      );
    }

    const catTopics = getWikiTopicsByCategory(article.categoryId);
    const idx = catTopics.findIndex((t) => t.slug === article.slug);
    const prevTopic = idx > 0 ? catTopics[idx - 1] : null;
    const nextTopic = idx >= 0 && idx < catTopics.length - 1 ? catTopics[idx + 1] : null;
    const relatedArticles = article.relatedArticleIds
      .map((id) => visibleTopics.find((t) => t.articleId === id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return (
      <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 pb-20">
        <div className="mb-4 flex items-center gap-2 text-xs text-[#667085]">
          <button type="button" onClick={() => navigate('/wiki')} className="hover:text-[#155EEF] cursor-pointer inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> {c.backToWiki}
          </button>
          <span>/</span>
          <button type="button" onClick={() => navigate(`/wiki/${article.categoryId}`)} className="hover:text-[#155EEF] cursor-pointer">
            {tx(WIKI_CATEGORIES.find((x) => x.id === article.categoryId)?.name ?? { vi: article.categoryId, en: article.categoryId, zh: article.categoryId, ja: article.categoryId, ko: article.categoryId }, locale)}
          </button>
          <span>/</span>
          <span className="font-mono">{article.articleId}</span>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Category Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E4E7EC] rounded-xl p-4 space-y-1">
            <p className="text-xs font-bold text-[#101828] px-2 pb-2">
              {tx(WIKI_CATEGORIES.find((x) => x.id === article.categoryId)?.name ?? { vi: '', en: '', zh: '', ja: '', ko: '' }, locale)}
            </p>
            {catTopics.map((t) => (
              <button
                key={t.articleId}
                type="button"
                onClick={() => navigate(`/wiki/${t.categoryId}/${t.slug}`)}
                className={`w-full text-left px-2.5 py-2 rounded-md text-xs cursor-pointer transition-colors ${
                  t.slug === article.slug
                    ? 'bg-[#EFF4FF] text-[#155EEF] font-semibold'
                    : 'text-[#475467] hover:bg-[#F5F7FA]'
                }`}
              >
                <span className="font-mono text-[10px] mr-1.5 opacity-75">{t.articleId}</span>
                {tx(t.title, locale)}
              </button>
            ))}
          </aside>

          {/* Center Article Content (16-section standardized template) */}
          <article className="lg:col-span-6 bg-white border border-[#E4E7EC] rounded-xl p-6 sm:p-8 space-y-6">
            <header className="space-y-2 border-b border-[#E4E7EC] pb-5">
              <p className="text-xs font-mono text-[#155EEF]">
                {article.articleId} · {getFeatureStatusLabel(article.featureStatus, locale)} · {getPublicationStatusLabel(article.publicationStatus, locale)}
              </p>
              <h1 className="text-2xl font-bold text-[#101828] text-balance">{tx(article.title, locale)}</h1>
              <p className="text-sm text-[#475467] leading-relaxed">{tx(article.objective, locale)}</p>
            </header>

            {/* Mobile Collapsible TOC */}
            <div className="lg:hidden border border-[#E4E7EC] rounded-lg">
              <button
                type="button"
                onClick={() => setTocOpenMobile((v) => !v)}
                className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#101828] flex items-center justify-between cursor-pointer"
              >
                {c.tocTitle}
                <ChevronRight className={`w-4 h-4 transition-transform ${tocOpenMobile ? 'rotate-90' : ''}`} />
              </button>
              {tocOpenMobile && (
                <ul className="px-4 pb-3 space-y-1.5 text-xs text-[#155EEF]">
                  <li><a href="#sec-steps">{c.sections.steps}</a></li>
                  <li><a href="#sec-outcome">{c.sections.outcome}</a></li>
                  <li><a href="#sec-faq">{c.sections.faq}</a></li>
                  <li><a href="#sec-trouble">{c.sections.trouble}</a></li>
                </ul>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-[#F5F7FA] rounded-lg">
                <p className="font-semibold text-[#101828]">{c.sections.prerequisites}</p>
                <p className="text-[#475467] mt-1">{tx(article.prerequisites, locale)}</p>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-lg">
                <p className="font-semibold text-[#101828]">{c.sections.plan}</p>
                <p className="text-[#475467] mt-1">{tx(article.requiredPlanLabel, locale)}</p>
              </div>
            </div>

            <section id="sec-steps" className="space-y-3">
              <h2 className="text-base font-bold text-[#101828]">{c.sections.steps}</h2>
              <ol className="space-y-3">
                {article.steps.map((s) => (
                  <li key={s.stepNumber} className="p-4 border border-[#E4E7EC] rounded-lg space-y-1">
                    <p className="text-sm font-bold text-[#101828]">
                      {s.stepNumber}. {tx(s.heading, locale)}
                    </p>
                    <p className="text-xs sm:text-sm text-[#475467] leading-relaxed">{tx(s.instruction, locale)}</p>
                    {s.whereToClick && (
                      <p className="text-[11px] font-medium text-[#155EEF] pt-0.5">{tx(s.whereToClick, locale)}</p>
                    )}
                  </li>
                ))}
              </ol>
              {article.diagramNote && (
                <div className="p-3.5 bg-[#F8FAFF] border border-[#D1E0FF] rounded-lg text-xs text-[#1849A9]">
                  {tx(article.diagramNote, locale)}
                </div>
              )}
            </section>

            <section id="sec-outcome" className="space-y-2">
              <h2 className="text-base font-bold text-[#101828]">{c.sections.outcome}</h2>
              <p className="text-sm text-[#475467] leading-relaxed">{tx(article.expectedOutcome, locale)}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {article.relatedRoutes.map((r) => (
                  <button
                    key={r.path}
                    type="button"
                    onClick={() => navigate(r.path)}
                    className="h-9 px-3.5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {tx(r.label, locale)}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </section>

            {article.faq.length > 0 && (
              <section id="sec-faq" className="space-y-2 border-t border-[#E4E7EC] pt-5">
                <h2 className="text-base font-bold text-[#101828]">{c.sections.faq}</h2>
                {article.faq.map((f, i) => (
                  <div key={i} className="p-3.5 bg-[#F5F7FA] rounded-lg text-xs space-y-1">
                    <p className="font-bold text-[#101828]">{tx(f.question, locale)}</p>
                    <p className="text-[#475467]">{tx(f.answer, locale)}</p>
                  </div>
                ))}
              </section>
            )}

            {article.troubleshooting.length > 0 && (
              <section id="sec-trouble" className="space-y-2 border-t border-[#E4E7EC] pt-5">
                <h2 className="text-base font-bold text-[#101828]">{c.sections.trouble}</h2>
                {article.troubleshooting.map((tr, i) => (
                  <div key={i} className="p-3.5 border border-[#FECACA] bg-[#FEF3F2]/50 rounded-lg text-xs space-y-1">
                    <p className="font-bold text-[#B42318]">{tx(tr.symptom, locale)}</p>
                    <p className="text-[#475467]">{tx(tr.cause, locale)}</p>
                    <p className="text-[#101828] font-medium">{tx(tr.resolution, locale)}</p>
                  </div>
                ))}
              </section>
            )}

            <footer className="border-t border-[#E4E7EC] pt-4 text-[11px] text-[#667085] flex flex-wrap justify-between gap-2">
              <span>{c.sections.meta}: v{article.appVersion}</span>
              <span>{article.lastVerifiedAt}</span>
            </footer>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E4E7EC]">
              {prevTopic ? (
                <button
                  type="button"
                  onClick={() => navigate(`/wiki/${prevTopic.categoryId}/${prevTopic.slug}`)}
                  className="text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> {c.prev}
                </button>
              ) : (
                <span />
              )}
              {nextTopic && (
                <button
                  type="button"
                  onClick={() => navigate(`/wiki/${nextTopic.categoryId}/${nextTopic.slug}`)}
                  className="text-xs font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {c.next} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </article>

          {/* Desktop Right TOC + Related */}
          <aside className="hidden lg:block lg:col-span-3 space-y-4">
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-4 space-y-2 text-xs">
              <p className="font-bold text-[#101828]">{c.tocTitle}</p>
              <ul className="space-y-1.5 text-[#475467]">
                <li><a href="#sec-steps" className="hover:text-[#155EEF]">{c.sections.steps}</a></li>
                <li><a href="#sec-outcome" className="hover:text-[#155EEF]">{c.sections.outcome}</a></li>
                {article.faq.length > 0 && <li><a href="#sec-faq" className="hover:text-[#155EEF]">{c.sections.faq}</a></li>}
                {article.troubleshooting.length > 0 && <li><a href="#sec-trouble" className="hover:text-[#155EEF]">{c.sections.trouble}</a></li>}
              </ul>
            </div>

            {relatedArticles.length > 0 && (
              <div className="bg-white border border-[#E4E7EC] rounded-xl p-4 space-y-2 text-xs">
                <p className="font-bold text-[#101828]">{c.sections.related}</p>
                {relatedArticles.map((rt) => (
                  <button
                    key={rt.articleId}
                    type="button"
                    onClick={() => navigate(`/wiki/${rt.categoryId}/${rt.slug}`)}
                    className="block w-full text-left py-1 text-[#155EEF] hover:underline cursor-pointer"
                  >
                    {rt.articleId} · {tx(rt.title, locale)}
                  </button>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // Wiki Hub & Category View
  const activeCatDef = categoryId ? WIKI_CATEGORIES.find((x) => x.id === categoryId) : undefined;
  const publishedStarters = visibleTopics.filter((t) => t.publicationStatus === 'published').slice(0, 8);

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-8 pb-20">
      {/* Header + Search */}
      <section className="bg-white border border-[#E4E7EC] rounded-2xl p-6 sm:p-10 space-y-5">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#155EEF]">{c.eyebrow}</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#101828] text-balance">
            {activeCatDef ? tx(activeCatDef.name, locale) : c.title}
          </h1>
          <p className="text-sm text-[#475467] leading-relaxed">
            {activeCatDef ? tx(activeCatDef.description, locale) : c.subtitle}
          </p>
        </div>

        <div className="max-w-2xl relative">
          <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            aria-label={c.searchPlaceholder}
            className="w-full h-12 pl-10 pr-4 text-sm bg-[#F5F7FA] border border-[#D0D5DD] rounded-lg text-[#101828] focus:bg-white focus:border-[#155EEF] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-medium text-[#667085] mr-1">{c.roleTitle}:</span>
          {c.roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRoleFilter(r.id)}
              className={`h-8 px-3 rounded-md text-xs font-medium cursor-pointer border transition-colors whitespace-nowrap ${
                roleFilter === r.id
                  ? 'bg-[#101828] text-white border-[#101828]'
                  : 'bg-white text-[#475467] border-[#D0D5DD] hover:border-[#155EEF]'
              }`}
            >
              {r.label}
            </button>
          ))}
          {activeCatDef && (
            <button
              type="button"
              onClick={() => navigate('/wiki')}
              className="h-8 px-3 text-xs font-semibold text-[#155EEF] hover:underline cursor-pointer whitespace-nowrap ml-auto"
            >
              {c.backToWiki}
            </button>
          )}
        </div>
      </section>

      {/* Categories Grid (when on root /wiki without active search) */}
      {!categoryId && !query.trim() && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#101828]">{c.categoriesTitle}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WIKI_CATEGORIES.filter((cat) => (!cat.adminOnly ? true : canViewAdminDocs)).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/wiki/${cat.id}`)}
                className="text-left bg-white border border-[#E4E7EC] rounded-xl p-5 hover:border-[#155EEF] transition-colors flex flex-col cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#155EEF]">{cat.codeRange}</span>
                  <span className="text-[11px] text-[#667085] tabular-nums">
                    {cat.targetTopicCount} {c.topicsCount}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#101828] mt-2 inline-flex items-center gap-1.5">
                  {cat.adminOnly ? <ShieldAlert className="w-4 h-4 text-[#B42318]" /> : <BookOpen className="w-4 h-4 text-[#155EEF]" />}
                  {tx(cat.name, locale)}
                </h3>
                <p className="text-xs text-[#475467] mt-1.5 leading-relaxed flex-1">{tx(cat.description, locale)}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Search / Category / Popular Articles List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-[#101828]">
            {query.trim() || activeCatDef || roleFilter !== 'all'
              ? `${filteredTopics.length} ${c.topicsCount}`
              : c.popularTitle}
          </h2>
          <span className="text-xs text-[#667085]">{c.publishedOnlyNote}</span>
        </div>

        {(query.trim() || activeCatDef || roleFilter !== 'all' ? filteredTopics : publishedStarters).length === 0 ? (
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-8 text-center text-sm text-[#667085]">
            {c.noResults}
          </div>
        ) : (
          <div className="bg-white border border-[#E4E7EC] rounded-xl divide-y divide-[#E4E7EC]">
            {(query.trim() || activeCatDef || roleFilter !== 'all' ? filteredTopics : publishedStarters).map((topic) => (
              <button
                key={topic.articleId}
                type="button"
                onClick={() => navigate(`/wiki/${topic.categoryId}/${topic.slug}`)}
                className="w-full text-left px-5 py-4 hover:bg-[#F5F7FA] transition-colors flex flex-wrap items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#101828]">
                    <span className="font-mono text-xs text-[#155EEF] mr-2">{topic.articleId}</span>
                    {tx(topic.title, locale)}
                  </p>
                  <p className="text-xs text-[#475467] mt-0.5 line-clamp-1">{tx(topic.summary, locale)}</p>
                </div>
                <span className="text-[11px] font-medium text-[#475467] whitespace-nowrap">
                  {getFeatureStatusLabel(topic.featureStatus, locale)} · {getPublicationStatusLabel(topic.publicationStatus, locale)}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Support Footer */}
      <section className="bg-[#101828] text-white rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold inline-flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#FF7500]" />
            {c.supportTitle}
          </h2>
          <p className="text-xs text-white/75">{c.supportDesc}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/gioi-thieu')}
          className="h-10 px-5 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] cursor-pointer whitespace-nowrap"
        >
          {c.supportCta}
        </button>
      </section>
    </div>
  );
}
