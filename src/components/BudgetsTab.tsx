import React, { useState } from 'react';
import {
  Target,
  Plus,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  Calendar,
  X,
  Check,
} from 'lucide-react';
import { Budget, SavingsGoal, Transaction, ExpenseCategory } from '../types';
import {
  formatVND,
  ALL_EXPENSE_CATEGORIES,
} from '../lib/formatters';

interface BudgetsTabProps {
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  transactions: Transaction[];
  onUpdateBudget: (category: ExpenseCategory, monthlyLimit: number) => void;
  onAddSavingsGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onDepositSavingsGoal: (goalId: string, depositAmount: number) => void;
}

export const BudgetsTab: React.FC<BudgetsTabProps> = ({
  budgets,
  savingsGoals,
  transactions,
  onUpdateBudget,
  onAddSavingsGoal,
  onDepositSavingsGoal,
}) => {
  // Modal states
  const [editingBudgetCat, setEditingBudgetCat] = useState<ExpenseCategory | null>(null);
  const [budgetLimitInput, setBudgetLimitInput] = useState('');

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTargetStr, setGoalTargetStr] = useState('');
  const [goalInitialStr, setGoalInitialStr] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');

  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmountStr, setDepositAmountStr] = useState('');

  // Calculate expenses by category
  const expenseByCategoryMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      expenseByCategoryMap[t.category] =
        (expenseByCategoryMap[t.category] || 0) + t.amount;
    });

  // Handle Save Budget Limit
  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBudgetCat) return;
    const limit = parseFloat(budgetLimitInput.replace(/[^0-9]/g, ''));
    if (isNaN(limit) || limit < 0) {
      alert('Vui lòng nhập số tiền hợp lệ');
      return;
    }
    onUpdateBudget(editingBudgetCat, limit);
    setEditingBudgetCat(null);
    setBudgetLimitInput('');
  };

  // Handle Save Savings Goal
  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(goalTargetStr.replace(/[^0-9]/g, ''));
    const initial = parseFloat(goalInitialStr.replace(/[^0-9]/g, '')) || 0;

    if (!goalName.trim() || isNaN(target) || target <= 0) {
      alert('Vui lòng điền tên mục tiêu và số tiền đích hợp lệ');
      return;
    }

    onAddSavingsGoal({
      name: goalName.trim(),
      targetAmount: target,
      currentAmount: initial,
      deadline: goalDeadline || undefined,
      color: '#3b82f6',
      icon: 'Target',
    });

    setIsGoalModalOpen(false);
    setGoalName('');
    setGoalTargetStr('');
    setGoalInitialStr('');
    setGoalDeadline('');
  };

  // Handle Deposit Goal
  const handleSaveDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoalId) return;
    const amount = parseFloat(depositAmountStr.replace(/[^0-9]/g, ''));
    if (isNaN(amount) || amount <= 0) {
      alert('Vui lòng nhập số tiền hợp lệ lớn hơn 0');
      return;
    }

    onDepositSavingsGoal(depositGoalId, amount);
    setDepositGoalId(null);
    setDepositAmountStr('');
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Category Budgets Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Quản Lý Hạn Mức Ngân Sách Danh Mục
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Thiết lập hạn mức chi tiêu mỗi tháng để kiểm soát dòng tiền tốt hơn
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ALL_EXPENSE_CATEGORIES.map((category) => {
            const budgetObj = budgets.find((b) => b.category === category);
            const limit = budgetObj ? budgetObj.monthlyLimit : 0;
            const spent = expenseByCategoryMap[category] || 0;
            const percent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
            const isOver = limit > 0 && spent > limit;
            const isWarning = limit > 0 && percent >= 80 && !isOver;

            return (
              <div
                key={category}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3 hover:border-slate-200 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-800">{category}</span>
                    {isOver && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-xs text-[10px] font-bold bg-rose-100 text-rose-700">
                        <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />
                        Vượt {formatVND(spent - limit)}
                      </span>
                    )}
                    {isWarning && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-xs text-[10px] font-bold bg-amber-100 text-amber-800">
                        Cảnh báo ({percent}%)
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setEditingBudgetCat(category);
                      setBudgetLimitInput(limit ? limit.toString() : '');
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                  >
                    {limit > 0 ? 'Sửa hạn mức' : '+ Đặt ngân sách'}
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Đã chi: <strong className="text-slate-800">{formatVND(spent)}</strong></span>
                  <span>Hạn mức: <strong className="text-slate-800">{limit > 0 ? formatVND(limit) : 'Chưa đặt'}</strong></span>
                </div>

                {limit > 0 && (
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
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
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Savings Goals Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Mục Tiêu Tích Lũy & Tiết Kiệm</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lên kế hoạch và theo dõi tiến độ cho các dự định lớn
            </p>
          </div>
          <button
            onClick={() => setIsGoalModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm mục tiêu mới</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {savingsGoals.map((goal) => {
            const percent = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
            const isCompleted = goal.currentAmount >= goal.targetAmount;

            return (
              <div
                key={goal.id}
                className="p-5 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/50 space-y-4 shadow-2xs hover:shadow-xs transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{goal.name}</h4>
                      {goal.deadline && (
                        <p className="text-[10px] text-slate-400">
                          Hạn: {goal.deadline}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    {percent}%
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Hiện có:</span>
                    <strong className="text-slate-800">{formatVND(goal.currentAmount)}</strong>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Mục tiêu:</span>
                    <strong className="text-slate-800">{formatVND(goal.targetAmount)}</strong>
                  </div>
                </div>

                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <button
                  onClick={() => {
                    setDepositGoalId(goal.id);
                    setDepositAmountStr('');
                  }}
                  className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-xl border border-emerald-200 transition-all cursor-pointer flex items-center justify-center space-x-1"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Nạp thêm tiền tích lũy</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Edit Budget */}
      {editingBudgetCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Đặt hạn mức ngân sách tháng cho danh mục: {editingBudgetCat}
            </h3>
            <form onSubmit={handleSaveBudget} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Hạn mức chi tiêu tối đa (VNĐ)
                </label>
                <input
                  type="number"
                  value={budgetLimitInput}
                  onChange={(e) => setBudgetLimitInput(e.target.value)}
                  placeholder="Ví dụ: 5000000"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingBudgetCat(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold"
                >
                  Lưu hạn mức
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add Savings Goal */}
      {isGoalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">Tạo Mục Tiêu Tích Lũy Mới</h3>
              <button
                onClick={() => setIsGoalModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGoal} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Tên mục tiêu tích lũy *
                </label>
                <input
                  type="text"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="Ví dụ: Mua máy ảnh, Đổi xe tay ga..."
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Số tiền cần tích lũy (VNĐ) *
                </label>
                <input
                  type="number"
                  value={goalTargetStr}
                  onChange={(e) => setGoalTargetStr(e.target.value)}
                  placeholder="30000000"
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Số tiền đã có sẵn (VNĐ)
                </label>
                <input
                  type="number"
                  value={goalInitialStr}
                  onChange={(e) => setGoalInitialStr(e.target.value)}
                  placeholder="0"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Thời hạn hoàn thành
                </label>
                <input
                  type="date"
                  value={goalDeadline}
                  onChange={(e) => setGoalDeadline(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGoalModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl"
                >
                  Tạo mục tiêu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Deposit Goal */}
      {depositGoalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Nạp Tiền Vào Quỹ Tích Lũy</h3>
            <form onSubmit={handleSaveDeposit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Số tiền nạp thêm (VNĐ)
                </label>
                <input
                  type="number"
                  value={depositAmountStr}
                  onChange={(e) => setDepositAmountStr(e.target.value)}
                  placeholder="Ví dụ: 1000000"
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setDepositGoalId(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold"
                >
                  Cập nhật quỹ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
