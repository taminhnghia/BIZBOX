import { GoogleGenAI } from '@google/genai';

export interface ServerAiConfig {
  enabled: boolean;
  provider: 'gemini' | 'deterministic';
  model: string;
  apiKeyConfigured: boolean;
  timeoutMs: number;
}

export function getAiConfig(): ServerAiConfig {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const provider = (process.env.AI_PROVIDER || 'deterministic').toLowerCase() === 'gemini' ? 'gemini' : 'deterministic';
  // Live AI remains disabled by default in public demos unless explicitly opted in with AI_ENABLED="true"
  const explicitEnabled = (process.env.AI_ENABLED || 'false').toLowerCase() === 'true';
  const model = (process.env.GEMINI_MODEL || 'gemini-helium').trim();
  const timeoutMs = Math.max(2000, Math.min(25000, Number(process.env.AI_TIMEOUT_MS) || 12000));

  return {
    enabled: explicitEnabled && provider === 'gemini' && Boolean(apiKey),
    provider,
    model,
    apiKeyConfigured: Boolean(apiKey),
    timeoutMs,
  };
}

export function buildDeterministicAiResponse(task: string, prompt: string) {
  const cleanPrompt = prompt.trim().slice(0, 180);
  return {
    source: 'demo_deterministic' as const,
    provider: 'deterministic',
    disclaimer:
      'Chế độ DEMO (Live AI mặc định tắt khi không cấu hình AI_ENABLED=true và GEMINI_API_KEY). Kết quả được sinh xác định, không tự bịa giá, tồn kho hoặc nhà cung cấp.',
    summary: `Đã xử lý yêu cầu "${task}" theo bộ quy tắc xác định BIZBOX: ${cleanPrompt}`,
    recommendations: [
      'Đối chiếu các đề xuất nhà bán từ sản phẩm chuẩn (canonical catalog) theo Tổng chi phí thực tế (Landed Cost).',
      'Xác nhận VAT (8%/10%), MOQ, phí vận chuyển và điều kiện bảo hành trước khi phê duyệt.',
      'Dùng Smart Basket hoặc gửi RFQ kín (Sealed Quotation) cho đơn hàng trên 20.000.000đ.',
    ],
  };
}

export async function runServerAiAssist(input: { task?: string; prompt: string; context?: Record<string, unknown> }) {
  const task = typeof input.task === 'string' && input.task.trim() ? input.task.trim() : 'search';
  const prompt = input.prompt.trim().slice(0, 4000);
  const cfg = getAiConfig();

  if (!cfg.enabled) {
    return {
      status: 200,
      payload: buildDeterministicAiResponse(task, prompt),
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const aiPromise = ai.interactions.create({
      model: cfg.model,
      system_instruction:
        'You are the BIZBOX Enterprise Procurement Assistant for Vietnam. Respond concisely in Vietnamese. Never invent prices, stock levels, or verified supplier claims. Clearly distinguish suggestions from confirmed catalog data.',
      input: `Task: ${task}\nContext: ${JSON.stringify(input.context || {}).slice(0, 1000)}\nUser Request: ${prompt}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            recommendations: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['summary', 'recommendations'],
        },
      },
      store: false,
    });

    const interaction = await Promise.race([
      aiPromise,
      new Promise<never>((_, reject) => {
        controller.signal.addEventListener('abort', () => reject(new Error('AI_TIMEOUT')));
      }),
    ]);

    const rawText = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(rawText);

    if (typeof parsed.summary !== 'string' || !Array.isArray(parsed.recommendations)) {
      return {
        status: 200,
        payload: buildDeterministicAiResponse(task, prompt),
      };
    }

    return {
      status: 200,
      payload: {
        source: 'gemini_server',
        provider: cfg.provider,
        model: cfg.model,
        disclaimer:
          'Gợi ý AI cần được người dùng phê duyệt trước khi đặt hàng, đặt dịch vụ hoặc gửi RFQ.',
        summary: parsed.summary,
        recommendations: parsed.recommendations.filter((x: unknown) => typeof x === 'string').slice(0, 8),
      },
    };
  } catch {
    return {
      status: 200,
      payload: {
        ...buildDeterministicAiResponse(task, prompt),
        fallbackReason: 'upstream_timeout_or_error',
      },
    };
  } finally {
    clearTimeout(timer);
  }
}
