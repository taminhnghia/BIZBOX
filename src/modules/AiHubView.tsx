import { useState } from 'react';
import { Sparkles, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { runAiAssist, type AiAssistRequest, type AiAssistResponse } from '../lib/ai';

export function AiHubView() {
  const { catalog, addRfq, setActiveNav, activeOrg } = useApp();
  const [task, setTask] = useState<AiAssistRequest['task']>('extract_list');
  const [prompt, setPrompt] = useState(
    '20 ghế công thái học lưới\n15 thùng giấy in A4 80gsm\n6kg cà phê hạt văn phòng\nBảo trì 4 máy lạnh âm trần'
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiAssistResponse | null>(null);

  const tasks: { id: AiAssistRequest['task']; label: string; sample: string }[] = [
    {
      id: 'extract_list',
      label: 'Bóc tách danh sách mua sắm',
      sample: '20 ghế công thái học lưới\n15 thùng giấy in A4 80gsm\n6kg cà phê hạt văn phòng',
    },
    {
      id: 'draft_rfq',
      label: 'Soạn nháp RFQ chuẩn',
      sample: 'Cần mua 30 bộ bàn ghế làm việc gỗ MDF lõi xanh giao lắp tại Quận 1 trong tháng 1/2027.',
    },
    {
      id: 'office_health',
      label: 'Office Health & Cost Check',
      sample: 'Đánh giá chi phí vận hành và mật độ văn phòng hiện tại của công ty.',
    },
    {
      id: 'smart_reorder',
      label: 'Gợi ý Smart Reorder',
      sample: 'Kiểm tra danh mục vật tư tiêu hao nên đặt lặp lại định kỳ tháng.',
    },
    {
      id: 'search',
      label: 'Tìm kiếm ngôn ngữ tự nhiên',
      sample: 'ghế công thái học',
    },
  ];

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const totalArea = activeOrg.branches.reduce((s, b) => s + b.areaM2, 0);
    const totalHeadcount = activeOrg.branches.reduce((s, b) => s + b.headcount, 0);
    const res = await runAiAssist(
      {
        task,
        prompt,
        context: {
          headcount: totalHeadcount,
          areaM2: totalArea,
          monthlySpendVnd: activeOrg.usedBudgetVnd,
        },
      },
      catalog.products,
      catalog.services
    );
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 lg:px-6 py-8 space-y-6 pb-20">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-2">
        <h1 className="text-2xl font-bold text-[#101828] flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#155EEF]" />
          BIZBOX AI Intelligence Hub
        </h1>
        <p className="text-sm text-[#475467]">
          Hỗ trợ bóc tách danh sách mua sắm, soạn nháp RFQ, Smart Reorder và kiểm tra sức khỏe chi phí văn phòng. AI không tự bịa giá, tồn kho hoặc tự động đặt hàng khi chưa có phê duyệt.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleRun} className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#101828]">Chọn tác vụ AI</label>
            <div className="flex flex-col gap-1.5">
              {tasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTask(t.id);
                    setPrompt(t.sample);
                    setResult(null);
                  }}
                  className={`px-3 py-2 text-left text-xs font-medium rounded border cursor-pointer ${
                    task === t.id
                      ? 'border-[#155EEF] bg-[#155EEF]/5 text-[#155EEF]'
                      : 'border-[#E4E7EC] text-[#475467] hover:border-[#D0D5DD]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#101828]">Dữ liệu đầu vào</label>
            <textarea
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full p-3 text-xs border border-[#D0D5DD] rounded-md bg-[#F5F7FA] focus:bg-white focus:border-[#155EEF] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 bg-[#155EEF] text-white text-xs font-semibold rounded-md hover:bg-[#104BC4] disabled:opacity-60 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {loading ? 'Đang phân tích...' : 'Chạy phân tích AI'}
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-4">
          {!result ? (
            <div className="py-16 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-[#D0D5DD] mx-auto" />
              <p className="text-sm font-medium text-[#101828]">Sẵn sàng phân tích</p>
              <p className="text-xs text-[#667085]">
                Sử dụng API server-side khi cấu hình GEMINI_API_KEY, hoặc tự động dùng bộ xử lý deterministic rõ ràng trong DEMO_MODE.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-[#FFF4E5] border border-[#FDB022] rounded text-[11px] text-[#7A2E0E]">
                <strong>Nguồn: {result.source === 'gemini_server' ? 'Gemini Server API' : 'Deterministic Demo Engine'}</strong>
                {' · '}
                {result.disclaimer}
              </div>

              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#101828]">Tóm tắt phân tích</h2>
                <p className="text-sm text-[#475467] leading-relaxed">{result.summary}</p>
              </div>

              {result.extractedItems && result.extractedItems.length > 0 && (
                <div className="border-t border-[#E4E7EC] pt-3">
                  <h3 className="text-xs font-bold text-[#101828] mb-2">Danh sách đã bóc tách (Cần duyệt)</h3>
                  <table className="w-full text-xs text-left">
                    <thead className="text-[#667085] border-b border-[#E4E7EC]">
                      <tr>
                        <th className="py-1.5 pr-2">Hạng mục</th>
                        <th className="py-1.5 px-2">Nhóm gợi ý</th>
                        <th className="py-1.5 pl-2 text-right">SL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E7EC]">
                      {result.extractedItems.map((i, idx) => (
                        <tr key={idx}>
                          <td className="py-2 pr-2 font-medium text-[#101828]">{i.name}</td>
                          <td className="py-2 px-2 text-[#155EEF]">{i.matchedCategory}</td>
                          <td className="py-2 pl-2 text-right font-mono tabular-nums">{i.qty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {result.rfqDraft && (
                <div className="p-4 bg-[#F5F7FA] border border-[#E4E7EC] rounded space-y-2 text-xs">
                  <p className="font-bold text-[#101828]">{result.rfqDraft.title}</p>
                  <p className="text-[#475467]">{result.rfqDraft.scope}</p>
                  <ul className="space-y-1 text-[#475467]">
                    {result.rfqDraft.terms.map((t) => (
                      <li key={t}>· {t}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      addRfq({
                        title: result.rfqDraft!.title,
                        type: 'multi_product',
                        mode: 'sealed',
                        buyerOrg: activeOrg.name,
                        contactProtected: true,
                        budgetVnd: 80_000_000,
                        deadline: '2027-01-30',
                        itemSummary: result.rfqDraft!.scope,
                      });
                      setActiveNav('rfq');
                    }}
                    className="mt-2 h-8 px-4 bg-[#101828] text-white rounded text-xs font-semibold cursor-pointer"
                  >
                    Phê duyệt & Chuyển sang màn hình RFQ
                  </button>
                </div>
              )}

              <div className="border-t border-[#E4E7EC] pt-3 space-y-1.5">
                <h3 className="text-xs font-bold text-[#101828]">Đề xuất hành động</h3>
                <ul className="space-y-1.5 text-xs text-[#475467]">
                  {result.recommendations.map((rec) => (
                    <li key={rec}>· {rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
