import React, { useState } from 'react';
import {
  Bot,
  Sparkles,
  Camera,
  MessageSquare,
  TrendingUp,
  Check,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Loader2,
  Plus,
  FileText,
  Upload,
} from 'lucide-react';
import {
  Transaction,
  ParsedTransactionAI,
  ReceiptParsedResult,
  FinancialAdvice,
  Budget,
  SavingsGoal,
  WalletAccount,
} from '../types';
import { formatVND } from '../lib/formatters';

interface AiAssistantTabProps {
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  wallets: WalletAccount[];
  onAddParsedTransactions: (parsed: ParsedTransactionAI[]) => void;
  initialInputText?: string;
}

export const AiAssistantTab: React.FC<AiAssistantTabProps> = ({
  transactions,
  budgets,
  savingsGoals,
  wallets,
  onAddParsedTransactions,
  initialInputText = '',
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'quick' | 'receipt' | 'advisor'>('quick');

  // Quick Text State
  const [quickText, setQuickText] = useState(initialInputText);
  const [isParsingQuick, setIsParsingQuick] = useState(false);
  const [parsedItems, setParsedItems] = useState<ParsedTransactionAI[]>([]);
  const [quickError, setQuickError] = useState('');

  // Receipt Scanner State
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [receiptText, setReceiptText] = useState('');
  const [isScanningReceipt, setIsScanningReceipt] = useState(false);
  const [receiptResult, setReceiptResult] = useState<ReceiptParsedResult | null>(null);
  const [receiptError, setReceiptError] = useState('');

  // Financial Advisor State
  const [isGeneratingAdvisor, setIsGeneratingAdvisor] = useState(false);
  const [adviceResult, setAdviceResult] = useState<FinancialAdvice | null>(null);
  const [advisorError, setAdvisorError] = useState('');

  // Handle Quick Text Submit
  const handleQuickParse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickText.trim()) return;

    setIsParsingQuick(true);
    setQuickError('');
    setParsedItems([]);

    try {
      const res = await fetch('/api/gemini/quick-parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: quickText }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi kết nối máy chủ AI');

      if (data.transactions && Array.isArray(data.transactions)) {
        setParsedItems(data.transactions);
      } else {
        setQuickError('Không thể nhận diện giao dịch từ đoạn văn bản trên.');
      }
    } catch (err: any) {
      setQuickError(err.message || 'Lỗi xử lý AI');
    } finally {
      setIsParsingQuick(false);
    }
  };

  // Import Parsed Quick Items
  const handleImportQuickItems = () => {
    if (parsedItems.length === 0) return;
    onAddParsedTransactions(parsedItems);
    setParsedItems([]);
    setQuickText('');
    alert(`Đã thêm thành công ${parsedItems.length} giao dịch vào sổ thu chi!`);
  };

  // Handle Receipt Upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Receipt Scan Submit
  const handleScanReceipt = async () => {
    if (!receiptImage && !receiptText.trim()) {
      alert('Vui lòng chọn ảnh hóa đơn hoặc dán nội dung hóa đơn');
      return;
    }

    setIsScanningReceipt(true);
    setReceiptError('');
    setReceiptResult(null);

    try {
      const res = await fetch('/api/gemini/parse-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: receiptImage || undefined,
          textContent: receiptText.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi quét hóa đơn');

      if (data.receipt) {
        setReceiptResult(data.receipt);
      }
    } catch (err: any) {
      setReceiptError(err.message || 'Không thể đọc thông tin hóa đơn');
    } finally {
      setIsScanningReceipt(false);
    }
  };

  // Import Receipt Result
  const handleImportReceiptResult = () => {
    if (!receiptResult) return;
    onAddParsedTransactions([
      {
        type: 'expense',
        amount: receiptResult.totalAmount,
        category: receiptResult.suggestedCategory,
        note: receiptResult.storeName
          ? `Hóa đơn tại ${receiptResult.storeName} - ${receiptResult.note}`
          : receiptResult.note,
        date: receiptResult.date || new Date().toISOString().split('T')[0],
      },
    ]);
    setReceiptResult(null);
    setReceiptImage(null);
    setReceiptText('');
    alert('Đã lưu hóa đơn vào sổ chi tiêu!');
  };

  // Handle Financial Advisor Request
  const handleGenerateAdvisor = async () => {
    setIsGeneratingAdvisor(true);
    setAdvisorError('');

    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);

    const totalExpense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    const balance = totalIncome - totalExpense;

    const expensesByCategory: Record<string, number> = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
      });

    try {
      const res = await fetch('/api/gemini/financial-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalIncome,
          totalExpense,
          balance,
          expensesByCategory,
          budgets: budgets.map((b) => ({ category: b.category, limit: b.monthlyLimit })),
          savingsGoals: savingsGoals.map((g) => ({ name: g.name, current: g.currentAmount, target: g.targetAmount })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi tạo tư vấn AI');

      if (data.advice) {
        setAdviceResult(data.advice);
      }
    } catch (err: any) {
      setAdvisorError(err.message || 'Không thể tạo lời khuyên tài chính từ Gemini AI');
    } finally {
      setIsGeneratingAdvisor(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-6 rounded-2xl text-white shadow-md border border-indigo-700/50 relative overflow-hidden">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-500/20 border border-indigo-400/30 rounded-2xl text-indigo-300">
            <Bot className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Trợ Lý Tài Chính Thông Minh AI (Gemini 3.6)
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200">
                AI Chuyên Sâu
              </span>
            </h2>
            <p className="text-xs text-indigo-200/80 mt-1">
              Phân tích thu chi qua lời nhắn, quét ảnh hóa đơn siêu thị & tư vấn tài chính cá nhân
            </p>
          </div>
        </div>

        {/* Sub Navigation */}
        <div className="flex space-x-2 mt-6 pt-4 border-t border-indigo-700/50 overflow-x-auto">
          <button
            onClick={() => setActiveSubTab('quick')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'quick'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'bg-indigo-950/40 text-indigo-200 hover:bg-indigo-950/70'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Nhập nhanh thu chi</span>
          </button>

          <button
            onClick={() => setActiveSubTab('receipt')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'receipt'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'bg-indigo-950/40 text-indigo-200 hover:bg-indigo-950/70'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Quét Hóa Đơn Ảnh</span>
          </button>

          <button
            onClick={() => setActiveSubTab('advisor')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'advisor'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'bg-indigo-950/40 text-indigo-200 hover:bg-indigo-950/70'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Tư vấn tài chính AI</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: Quick Text Logger */}
      {activeSubTab === 'quick' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              Ghi Chép Thu Chi Bằng Ngôn Ngữ Tự Nhiên
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Gõ hoặc dán tin nhắn thu chi bất kỳ, AI sẽ tự động bóc tách số tiền, danh mục & ghi chú.
            </p>
          </div>

          <form onSubmit={handleQuickParse} className="space-y-3">
            <textarea
              rows={3}
              value={quickText}
              onChange={(e) => setQuickText(e.target.value)}
              placeholder="Ví dụ: Sáng nay ăn phở 45k, uống cà phê bọt biển 35k, đổ xăng 50k, vừa nhận lương tháng 8 18 triệu qua Vietcombank..."
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
            <div className="flex items-center justify-between">
              <div className="text-[11px] text-slate-400">
                Gợi ý: Bạn có thể nhập nhiều khoản trong 1 câu duy nhất.
              </div>
              <button
                type="submit"
                disabled={isParsingQuick || !quickText.trim()}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                {isParsingQuick ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Gemini đang phân tích...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Phân tích giao dịch</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {quickError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {quickError}
            </div>
          )}

          {/* Parsed Items Preview */}
          {parsedItems.length > 0 && (
            <div className="p-4 bg-indigo-50/60 border border-indigo-200/70 rounded-2xl space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                  Đã nhận diện thành công {parsedItems.length} giao dịch
                </span>
                <button
                  onClick={handleImportQuickItems}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Lưu tất cả vào sổ thu chi</span>
                </button>
              </div>

              <div className="space-y-2">
                {parsedItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-white rounded-xl border border-indigo-100 shadow-2xs"
                  >
                    <div className="flex items-center space-x-3">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          item.type === 'income'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.type === 'income' ? 'Thu nhập' : 'Chi tiêu'}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{item.note}</p>
                        <p className="text-[10px] text-slate-500">
                          Danh mục: {item.category} {item.walletName ? `• ${item.walletName}` : ''}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        item.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      {item.type === 'income' ? '+' : '-'}
                      {formatVND(item.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: Receipt Image Scanner */}
      {activeSubTab === 'receipt' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-800">Quét Ảnh Hóa Đơn & Phiếu Thanh Toán</h3>
            <p className="text-xs text-slate-500 mt-1">
              Tải lên ảnh hóa đơn siêu thị, nhà hàng, Grab, Shopee... Gemini AI sẽ trích xuất chi tiết.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Image Upload Area */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-700">Ảnh hóa đơn:</label>
              <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/50 rounded-2xl p-6 text-center cursor-pointer transition-all">
                {receiptImage ? (
                  <div className="relative group">
                    <img
                      src={receiptImage}
                      alt="Hóa đơn"
                      className="max-h-60 mx-auto rounded-xl object-contain border border-slate-200"
                    />
                    <button
                      onClick={() => setReceiptImage(null)}
                      className="mt-2 px-3 py-1 bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg hover:bg-rose-200"
                    >
                      Xóa ảnh
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer block space-y-2">
                    <Upload className="w-8 h-8 text-indigo-500 mx-auto" />
                    <p className="text-xs font-semibold text-slate-700">Bấm để tải lên ảnh hóa đơn</p>
                    <p className="text-[10px] text-slate-400">Hỗ trợ JPG, PNG, WEBP (Tối đa 10MB)</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Optional Raw Text / Notes */}
            <div className="space-y-3 flex flex-col justify-between">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hoặc dán nội dung hóa đơn dạng chữ:
                </label>
                <textarea
                  rows={6}
                  value={receiptText}
                  onChange={(e) => setReceiptText(e.target.value)}
                  placeholder="Ví dụ: Siêu thị WinMart - Hóa đơn #1042 - Cà chua: 25k, Thịt bò: 140k. Tổng: 165.000đ"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                onClick={handleScanReceipt}
                disabled={isScanningReceipt || (!receiptImage && !receiptText.trim())}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                {isScanningReceipt ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Gemini đang đọc hóa đơn...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Bắt đầu quét hóa đơn</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {receiptError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {receiptError}
            </div>
          )}

          {/* Receipt Result Modal/Card */}
          {receiptResult && (
            <div className="p-5 bg-indigo-50/70 border border-indigo-200 rounded-2xl space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b border-indigo-100 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-indigo-900">
                    {receiptResult.storeName || 'Hóa đơn mua hàng'}
                  </h4>
                  <p className="text-xs text-indigo-700/80">
                    Ngày: {receiptResult.date || 'Hôm nay'} • Danh mục đề xuất: {receiptResult.suggestedCategory}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-indigo-600 font-medium">Tổng tiền</p>
                  <p className="text-base font-bold text-indigo-950">
                    {formatVND(receiptResult.totalAmount)}
                  </p>
                </div>
              </div>

              {receiptResult.items && receiptResult.items.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-indigo-900 mb-1">Chi tiết danh mục món:</p>
                  <div className="bg-white/80 rounded-xl p-3 space-y-1.5 divide-y divide-slate-100 text-xs text-slate-700">
                    {receiptResult.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between pt-1">
                        <span>
                          {it.name} {it.quantity ? `(x${it.quantity})` : ''}
                        </span>
                        <span className="font-semibold">{formatVND(it.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={handleImportReceiptResult}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer flex items-center space-x-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Lưu vào danh sách chi tiêu</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: Financial Health Advisor */}
      {activeSubTab === 'advisor' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-800">Tư Vấn Sức Khỏe Tài Chính AI</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Đánh giá thói quen thu chi, phát hiện lỗ hổng ngân sách và đề xuất hành động thực tế.
              </p>
            </div>
            <button
              onClick={handleGenerateAdvisor}
              disabled={isGeneratingAdvisor}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              {isGeneratingAdvisor ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang phân tích...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{adviceResult ? 'Cập nhật phân tích' : 'Tạo đánh giá ngay'}</span>
                </>
              )}
            </button>
          </div>

          {advisorError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {advisorError}
            </div>
          )}

          {!adviceResult && !isGeneratingAdvisor && (
            <div className="p-12 text-center text-slate-400 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-3">
              <Bot className="w-10 h-10 text-indigo-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700">Chưa có đánh giá tài chính tháng này</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Bấm vào nút &quot;Tạo đánh giá ngay&quot; để Gemini AI kiểm tra toàn bộ giao dịch, ngân sách & mục tiêu tích lũy của bạn!
              </p>
            </div>
          )}

          {adviceResult && (
            <div className="space-y-6 animate-fade-in">
              {/* Score & Summary Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-gradient-to-r from-indigo-50 via-slate-50 to-emerald-50 rounded-2xl border border-indigo-100">
                <div className="flex items-center space-x-4 border-b md:border-b-0 md:border-r border-indigo-100 pb-4 md:pb-0 pr-4">
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-indigo-600 text-white font-extrabold text-xl shadow-md shadow-indigo-600/20">
                    {adviceResult.healthScore}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Điểm sức khỏe tài chính
                    </span>
                    <h4 className="text-sm font-bold text-slate-800">
                      {adviceResult.healthScore >= 80
                        ? 'Rất Tốt & Vững Chắc'
                        : adviceResult.healthScore >= 60
                        ? 'Khá Ổn Định'
                        : 'Cần Tối Ưu Lại Chi Tiêu'}
                    </h4>
                  </div>
                </div>

                <div className="md:col-span-2 flex flex-col justify-center space-y-1">
                  <span className="text-xs font-bold text-indigo-900">Đánh giá tổng quan:</span>
                  <p className="text-xs text-slate-700 leading-relaxed">{adviceResult.summary}</p>
                </div>
              </div>

              {/* Positives vs Warnings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Positives */}
                <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 space-y-2">
                  <h4 className="text-xs font-bold text-emerald-800 flex items-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Điểm cộng tích cực</span>
                  </h4>
                  <ul className="space-y-1 text-xs text-emerald-950 list-disc list-inside">
                    {adviceResult.positivePoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>

                {/* Warnings */}
                <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-100 space-y-2">
                  <h4 className="text-xs font-bold text-amber-800 flex items-center space-x-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Điểm cần chú ý / Cảnh báo</span>
                  </h4>
                  <ul className="space-y-1 text-xs text-amber-950 list-disc list-inside">
                    {adviceResult.warningPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Actionable Tips */}
              <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>Hành động đề xuất từ Chuyên gia Gemini AI</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {adviceResult.actionableTips.map((tip, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 flex items-start space-x-2"
                    >
                      <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-xs text-[10px]">
                        #{idx + 1}
                      </span>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>

                {adviceResult.savingPotentialMonth > 0 && (
                  <div className="p-3 bg-indigo-50 text-indigo-900 rounded-xl text-xs font-semibold flex items-center justify-between mt-3">
                    <span>Ước tính tiềm năng tiết kiệm thêm tháng này:</span>
                    <span className="text-sm font-extrabold text-indigo-700">
                      +{formatVND(adviceResult.savingPotentialMonth)} / tháng
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
