/**
 * BIZBOX 360 V14.0 — Unified Email & Notification Adapter (Resend / SMTP)
 *
 * Supports 13 multilingual email templates across vi, en, zh, ja, and ko.
 * Never claims real email delivery unless a verified provider (Resend API key or SMTP)
 * is configured and returns a provider message ID.
 */

export type EmailProviderKind = 'resend' | 'smtp' | 'disabled';

export type EmailTemplateCode =
  | 'welcome'
  | 'email_verification'
  | 'password_recovery'
  | 'org_invitation'
  | 'rfq_request'
  | 'rfq_received'
  | 'order_confirmation'
  | 'payment_confirmation'
  | 'booking_confirmation'
  | 'membership_expiration'
  | 'business_verification'
  | 'event_registration'
  | 'security_alert';

export type SupportedLocaleCode = 'vi' | 'en' | 'zh' | 'ja' | 'ko';

export interface EmailConfig {
  provider: EmailProviderKind;
  resendConfigured: boolean;
  smtpConfigured: boolean;
  fromAddress: string;
  replyTo: string;
  configured: boolean;
}

export function getEmailConfig(env: NodeJS.ProcessEnv = process.env): EmailConfig {
  const raw = (env.EMAIL_PROVIDER || 'disabled').trim().toLowerCase();
  const resendKey = (env.RESEND_API_KEY || '').trim();
  const smtpHost = (env.SMTP_HOST || '').trim();
  const smtpUser = (env.SMTP_USER || '').trim();
  const smtpPass = (env.SMTP_PASSWORD || '').trim();
  const resendConfigured = Boolean(resendKey);
  const smtpConfigured = Boolean(smtpHost && smtpUser && smtpPass);
  const provider: EmailProviderKind =
    raw === 'resend' ? 'resend' : raw === 'smtp' ? 'smtp' : resendConfigured ? 'resend' : smtpConfigured ? 'smtp' : 'disabled';
  return {
    provider,
    resendConfigured,
    smtpConfigured,
    fromAddress: (env.EMAIL_FROM || '').trim(),
    replyTo: (env.EMAIL_REPLY_TO || '').trim(),
    configured: Boolean(
      (provider === 'resend' && resendConfigured && (env.EMAIL_FROM || '').trim()) ||
        (provider === 'smtp' && smtpConfigured && (env.EMAIL_FROM || '').trim())
    ),
  };
}

const TEMPLATE_SUBJECTS: Record<EmailTemplateCode, Record<SupportedLocaleCode, string>> = {
  welcome: {
    vi: 'Chào mừng bạn đến với BIZBOX 360',
    en: 'Welcome to BIZBOX 360',
    zh: '欢迎加入 BIZBOX 360',
    ja: 'BIZBOX 360へようこそ',
    ko: 'BIZBOX 360에 오신 것을 환영합니다',
  },
  email_verification: {
    vi: 'Xác minh địa chỉ thư điện tử của bạn',
    en: 'Verify your email address',
    zh: '验证您的电子邮箱',
    ja: 'メールアドレスを確認してください',
    ko: '이메일 주소를 인증해 주세요',
  },
  password_recovery: {
    vi: 'Yêu cầu đặt lại mật khẩu BIZBOX 360',
    en: 'Reset your BIZBOX 360 password',
    zh: '重置您的 BIZBOX 360 密码',
    ja: 'BIZBOX 360 パスワードの再設定',
    ko: 'BIZBOX 360 비밀번호 재설정',
  },
  org_invitation: {
    vi: 'Lời mời tham gia tổ chức trên BIZBOX 360',
    en: 'Invitation to join an organization on BIZBOX 360',
    zh: '邀请您加入 BIZBOX 360 组织',
    ja: 'BIZBOX 360 組織へのご招待',
    ko: 'BIZBOX 360 조직 초대',
  },
  rfq_request: {
    vi: 'Yêu cầu báo giá mới trên BIZBOX 360',
    en: 'New quotation request on BIZBOX 360',
    zh: 'BIZBOX 360 新的询价请求',
    ja: 'BIZBOX 360 新規見積依頼',
    ko: 'BIZBOX 360 새 견적 요청',
  },
  rfq_received: {
    vi: 'Bạn đã nhận được báo giá mới',
    en: 'You received a new quotation',
    zh: '您收到了一份新报价',
    ja: '新しい見積書が届きました',
    ko: '새 견적서가 도착했습니다',
  },
  order_confirmation: {
    vi: 'Xác nhận đơn hàng BIZBOX 360',
    en: 'BIZBOX 360 order confirmation',
    zh: 'BIZBOX 360 订单确认',
    ja: 'BIZBOX 360 ご注文確認',
    ko: 'BIZBOX 360 주문 확인',
  },
  payment_confirmation: {
    vi: 'Xác nhận thanh toán thành công',
    en: 'Payment confirmed',
    zh: '付款确认通知',
    ja: 'お支払い確認のお知らせ',
    ko: '결제 확인 안내',
  },
  booking_confirmation: {
    vi: 'Xác nhận lịch đặt văn phòng hoặc dịch vụ',
    en: 'Office or service booking confirmed',
    zh: '办公空间或服务预订已确认',
    ja: 'オフィス・サービス予約確定',
    ko: '사무실 또는 서비스 예약 확인',
  },
  membership_expiration: {
    vi: 'Thông báo sắp hết hạn gói thành viên',
    en: 'Membership expiration notice',
    zh: '会员套餐即将到期提醒',
    ja: 'メンバーシップ有効期限のお知らせ',
    ko: '멤버십 만료 예정 안내',
  },
  business_verification: {
    vi: 'Cập nhật trạng thái xác minh doanh nghiệp',
    en: 'Business verification status update',
    zh: '企业认证状态更新',
    ja: '企業認証ステータス更新',
    ko: '기업 인증 상태 업데이트',
  },
  event_registration: {
    vi: 'Xác nhận đăng ký sự kiện cộng đồng',
    en: 'Community event registration confirmed',
    zh: '社区活动报名确认',
    ja: 'コミュニティイベント参加確認',
    ko: '커뮤니티 행사 등록 확인',
  },
  security_alert: {
    vi: 'Cảnh báo bảo mật tài khoản BIZBOX 360',
    en: 'BIZBOX 360 security alert',
    zh: 'BIZBOX 360 安全提醒',
    ja: 'BIZBOX 360 セキュリティ通知',
    ko: 'BIZBOX 360 보안 알림',
  },
};

export function renderEmailTemplate(input: {
  template: EmailTemplateCode;
  locale?: string;
  recipientName?: string;
  referenceCode?: string;
}): { subject: string; text: string; locale: SupportedLocaleCode } {
  const loc: SupportedLocaleCode =
    input.locale === 'en' || input.locale === 'zh' || input.locale === 'ja' || input.locale === 'ko'
      ? input.locale
      : 'vi';
  const subject = TEMPLATE_SUBJECTS[input.template][loc];
  const ref = input.referenceCode ? ` (${input.referenceCode})` : '';
  const name = (input.recipientName || '').trim() || (loc === 'vi' ? 'Quý đối tác' : loc === 'en' ? 'Partner' : loc === 'zh' ? '合作伙伴' : loc === 'ja' ? 'お客様' : '파트너님');
  const bodyByLocale: Record<SupportedLocaleCode, string> = {
    vi: `Kính gửi ${name},\n\n${subject}${ref}.\nVui lòng đăng nhập BIZBOX 360 để xem chi tiết.\n\nTrân trọng,\nBIZBOX 360`,
    en: `Dear ${name},\n\n${subject}${ref}.\nPlease sign in to BIZBOX 360 to review the details.\n\nBest regards,\nBIZBOX 360`,
    zh: `您好 ${name}：\n\n${subject}${ref}。\n请登录 BIZBOX 360 查看详情。\n\n此致，\nBIZBOX 360`,
    ja: `${name} 様\n\n${subject}${ref}。\n詳細はBIZBOX 360にログインしてご確認ください。\n\nよろしくお願いいたします。\nBIZBOX 360`,
    ko: `${name}님 안녕하세요.\n\n${subject}${ref}.\n자세한 내용은 BIZBOX 360에 로그인하여 확인해 주세요.\n\n감사합니다.\nBIZBOX 360`,
  };
  return { subject, text: bodyByLocale[loc], locale: loc };
}

export async function dispatchTransactionalEmail(input: {
  to: string;
  template: EmailTemplateCode;
  locale?: string;
  recipientName?: string;
  referenceCode?: string;
  allowInDemo?: boolean;
  env?: NodeJS.ProcessEnv;
}): Promise<{
  ok: boolean;
  status: 'sent' | 'queued_unconfigured' | 'queued_demo_suppressed' | 'failed';
  provider: EmailProviderKind;
  messageId?: string;
  error?: string;
}> {
  const env = input.env ?? process.env;
  const appMode = (env.APP_MODE || 'DEMO_MODE').trim().toUpperCase();
  const cfg = getEmailConfig(env);
  if (appMode === 'DEMO_MODE' && !input.allowInDemo) {
    return {
      ok: false,
      status: 'queued_demo_suppressed',
      provider: cfg.provider,
      error: 'DEMO_MODE_EMAIL_SUPPRESSED',
    };
  }
  if (!cfg.configured) {
    return {
      ok: false,
      status: 'queued_unconfigured',
      provider: cfg.provider,
      error: 'EMAIL_PROVIDER_NOT_CONFIGURED',
    };
  }
  const rendered = renderEmailTemplate(input);

  if (cfg.provider === 'resend') {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${(env.RESEND_API_KEY || '').trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: cfg.fromAddress,
        to: [input.to],
        reply_to: cfg.replyTo || undefined,
        subject: rendered.subject,
        text: rendered.text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) {
      return { ok: false, status: 'failed', provider: 'resend', error: `RESEND_HTTP_${resp.status}` };
    }
    const data = (await resp.json().catch(() => ({}))) as { id?: string };
    return { ok: true, status: 'sent', provider: 'resend', messageId: data.id };
  }

  return {
    ok: false,
    status: 'queued_unconfigured',
    provider: 'smtp',
    error: 'SMTP_TRANSPORT_REQUIRES_HOSTED_WORKER',
  };
}
