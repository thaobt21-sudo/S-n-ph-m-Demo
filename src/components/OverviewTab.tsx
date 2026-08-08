import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Scale,
  Percent,
  Plus,
  ArrowRight,
  ShieldCheck,
  Bot,
  AlertTriangle,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Transaction, Budget, SavingsGoal, WalletAccount } from '../types';
import {
  formatVND,
  formatDateVietnamese,
  getCategoryBadgeColor,
} from '../lib/formatters';

interface OverviewTabProps {
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  wallets: WalletAccount[];
  onAddClick: () => void;
  onOpenAiTab: () => void;
  setActiveTab: (tab: string) => void;
  onQuickParseText: (text: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  transactions,
  budgets,
  savingsGoals,
  wallets,
  onAddClick,
  onOpenAiTab,
  setActiveTab,
  onQuickParseText,
}) => {
  const [quickInput, setQuickInput] = useState('');

  // Calculate totals
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0
      ? Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100))
      : 0;

  // Expenses by Category
  const expenseByCategoryMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      expenseByCategoryMap[t.category] =
        (expenseByCategoryMap[t.category] || 0) + t.amount;
    });

  // Recent 5 transactions
  const recentTransactions = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime() ||
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    onQuickParseText(quickInput.trim());
    setQuickInput('');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* AI Quick Natural Language Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-4 sm:p-6 text-white shadow-lg border border-indigo-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Nhập nhanh giao dịch bằng AI
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                  Ghi âm / Lời nhắn
                </span>
              </h2>
              <p className="text-xs text-indigo-200/80 mt-0.5">
                Nhập tự nhiên như: &quot;Ăn trưa bún chả 50k, đổ xăng 60k, nhận thưởng 2 triệu&quot;
              </p>
            </div>
          </div>
          <button
            onClick={onOpenAiTab}
            className="text-xs text-indigo-300 hover:text-white flex items-center space-x-1 font-semibold transition-colors cursor-pointer"
          >
            <span>Mở trợ lý AI</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleQuickSubmit} className="mt-4 flex gap-2">
          <input
            type="text"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            placeholder="Ví dụ: Ăn phở 45k, cà phê 30k..."
            className="flex-1 px-4 py-2.5 bg-white/10 border border-white/15 rounded-xl text-xs text-white placeholder-indigo-200/50 focus:outline-hidden focus:ring-2 focus:ring-indigo-400 focus:bg-white/15 transition-all"
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all cursor-pointer flex items-center space-x-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Phân tích</span>
          </button>
        </form>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Income */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/70 shadow-xs relative overflow-hidden group hover:border-emerald-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">Tổng Thu Nhập</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            {formatVND(totalIncome)}
          </div>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            + Thu nhập tích lũy
          </p>
        </div>

        {/* Total Expense */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/70 shadow-xs relative overflow-hidden group hover:border-rose-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">Tổng Chi Tiêu</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            {formatVND(totalExpense)}
          </div>
          <p className="text-[11px] text-rose-600 font-medium mt-1">
            - Khoản đã chi ra
          </p>
        </div>

        {/* Net Flow */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/70 shadow-xs relative overflow-hidden group hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">Số Dư Thu Chi</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div
            className={`text-lg sm:text-xl font-bold tracking-tight ${
              netBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
          >
            {formatVND(netBalance)}
          </div>
          <p className="text-[11px] text-slate-500 font-medium mt-1">
            Thực thu trừ thực chi
          </p>
        </div>

        {/* Savings Rate */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/70 shadow-xs relative overflow-hidden group hover:border-teal-200 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">Tỷ Lệ Tiết Kiệm</span>
            <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            {savingsRate}%
          </div>
          <p className="text-[11px] text-teal-600 font-medium mt-1">
            {savingsRate >= 20 ? 'Khá tốt (khuyên dùng >20%)' : 'Cần tiết kiệm thêm'}
          </p>
        </div>
      </div>

      {/* Main Grid: Budget Highlights & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Budget Progress & Savings Goals */}
        <div className="lg:col-span-2 space-y-6">
          {/* Category Budgets Monitor */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Tình Hình Ngân Sách Hàng Tháng
                </h3>
                <p className="text-xs text-slate-500">
                  Theo dõi hạn mức chi tiêu từng danh mục
                </p>
              </div>
              <button
                onClick={() => setActiveTab('budgets')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1 cursor-pointer"
              >
                <span>Quản lý</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              {budgets.slice(0, 4).map((budget) => {
                const spent = expenseByCategoryMap[budget.category] || 0;
                const percent = Math.min(
                  100,
                  Math.round((spent / budget.monthlyLimit) * 100)
                );
                const isOver = spent > budget.monthlyLimit;
                const isWarning = percent >= 80 && !isOver;

                return (
                  <div key={budget.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-800">
                          {budget.category}
                        </span>
                        {isOver && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-xs text-[10px] font-bold bg-rose-100 text-rose-700">
                            <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />
                            Vượt hạn mức
                          </span>
                        )}
                        {isWarning && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-xs text-[10px] font-bold bg-amber-100 text-amber-800">
                            Sắp chạm ngưỡng
                          </span>
                        )}
                      </div>
                      <div className="text-slate-500">
                        <span className="font-medium text-slate-800">
                          {formatVND(spent)}
                        </span>{' '}
                        / {formatVND(budget.monthlyLimit)} ({percent}%)
                      </div>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          isOver
                            ? 'bg-rose-500'
                            : isWarning
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Savings Goals Overview */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Mục Tiêu Tích Lũy & Tiết Kiệm
                </h3>
                <p className="text-xs text-slate-500">Động lực tích lũy tài chính</p>
              </div>
              <button
                onClick={() => setActiveTab('budgets')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1 cursor-pointer"
              >
                <span>Chi tiết</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {savingsGoals.map((goal) => {
                const percent = Math.min(
                  100,
                  Math.round((goal.currentAmount / goal.targetAmount) * 100)
                );
                return (
                  <div
                    key={goal.id}
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {goal.name}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {percent}%
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 flex justify-between">
                      <span>Đã có: {formatVND(goal.currentAmount)}</span>
                      <span>Mục tiêu: {formatVND(goal.targetAmount)}</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (1 col): Recent Transactions */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900">Giao Dịch Gần Đây</h3>
                <button
                  onClick={() => setActiveTab('transactions')}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1 cursor-pointer"
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {recentTransactions.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  Chưa có giao dịch nào
                </p>
              ) : (
                <div className="space-y-3">
                  {recentTransactions.map((tx) => {
                    const badge = getCategoryBadgeColor(tx.category);
                    return (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
                      >
                        <div className="flex items-center space-x-3 min-w-0">
                          <div
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border ${badge.bg} ${badge.text} ${badge.border} whitespace-nowrap`}
                          >
                            {tx.category}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-800 truncate">
                              {tx.note || tx.category}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {formatDateVietnamese(tx.date)} • {tx.walletName}
                            </p>
                          </div>
                        </div>
                        <div
                          className={`text-xs font-bold whitespace-nowrap ml-2 ${
                            tx.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                          }`}
                        >
                          {tx.type === 'income' ? '+' : '-'}
                          {formatVND(tx.amount)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Add Button inside column */}
            <div className="pt-4 mt-4 border-t border-slate-100">
              <button
                onClick={onAddClick}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm giao dịch thủ công</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
