import React from 'react';
import {
  PieChart as PieChartIcon,
  BarChart3,
  TrendingUp,
  Award,
  Calendar,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { Transaction } from '../types';
import { formatVND, getCategoryBadgeColor } from '../lib/formatters';

interface AnalyticsTabProps {
  transactions: Transaction[];
}

const COLORS = [
  '#f59e0b',
  '#ec4899',
  '#3b82f6',
  '#a855f7',
  '#6366f1',
  '#10b981',
  '#06b6d4',
  '#f97316',
  '#8b5cf6',
  '#14b8a6',
  '#64748b',
];

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ transactions }) => {
  // 1. Expenses by Category for Pie Chart
  const categoryExpenseMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      categoryExpenseMap[t.category] =
        (categoryExpenseMap[t.category] || 0) + t.amount;
    });

  const pieData = Object.keys(categoryExpenseMap).map((cat) => ({
    name: cat,
    value: categoryExpenseMap[cat],
  }));

  const totalExpense = Object.values(categoryExpenseMap).reduce(
    (a, b) => a + b,
    0
  );

  // 2. Daily/Monthly Cash Flow Trend (Grouped by date)
  const dateMap: Record<string, { date: string; income: number; expense: number }> = {};
  transactions.forEach((t) => {
    if (!dateMap[t.date]) {
      dateMap[t.date] = { date: t.date, income: 0, expense: 0 };
    }
    if (t.type === 'income') {
      dateMap[t.date].income += t.amount;
    } else {
      dateMap[t.date].expense += t.amount;
    }
  });

  const chartData = Object.values(dateMap).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Formatter for tooltips
  const customTooltipFormatter = (value: any) => [formatVND(Number(value)), ''];

  return (
    <div className="space-y-6 pb-8">
      {/* Overview Analytics Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-2xl text-indigo-600">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Báo Cáo Phân Tích Dòng Tiền</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Trực quan hóa cấu trúc chi tiêu và xu hướng số dư theo thời gian
            </p>
          </div>
        </div>
      </div>

      {/* Grid Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Distribution Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <PieChartIcon className="w-4 h-4 text-indigo-600" />
              <span>Cơ Cấu Chi Tiêu Theo Danh Mục</span>
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              Tổng: {formatVND(totalExpense)}
            </span>
          </div>

          {pieData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              Chưa có dữ liệu chi tiêu
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={customTooltipFormatter} />
                  <Legend
                    layout="horizontal"
                    verticalAlign="bottom"
                    align="center"
                    wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Income vs Expense Cashflow Trend */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>Xu Hướng Biến Động Thu - Chi</span>
          </h3>

          {chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              Chưa có dữ liệu biến động
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip formatter={customTooltipFormatter} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Thu nhập"
                    stroke="#10b981"
                    fillOpacity={1}
                    fill="url(#colorIncome)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Chi tiêu"
                    stroke="#ef4444"
                    fillOpacity={1}
                    fill="url(#colorExpense)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Category Expense Breakdown Table */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Chi Tiết Tỷ Trọng Danh Mục</h3>

        <div className="space-y-3">
          {pieData.map((item, idx) => {
            const percent =
              totalExpense > 0 ? Math.round((item.value / totalExpense) * 100) : 0;
            const badge = getCategoryBadgeColor(item.name as any);

            return (
              <div
                key={item.name}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 text-xs"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span
                    className={`px-2.5 py-0.5 rounded-md font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                  >
                    {item.name}
                  </span>
                </div>

                <div className="flex items-center space-x-6">
                  <span className="font-semibold text-slate-800">
                    {formatVND(item.value)}
                  </span>
                  <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md w-12 text-center">
                    {percent}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
