import { ExpenseCategory, IncomeCategory, Category } from '../types';

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortVND(amount: number): string {
  if (Math.abs(amount) >= 1_000_000_000) {
    return (amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + ' Tỷ';
  }
  if (Math.abs(amount) >= 1_000_000) {
    return (amount / 1_000_000).toFixed(1).replace(/\.0$/, '') + ' Tr';
  }
  if (Math.abs(amount) >= 1_000) {
    return (amount / 1_000).toFixed(0) + 'k';
  }
  return amount.toString() + ' ₫';
}

export function formatDateVietnamese(dateStr: string): string {
  if (!dateStr) return '';
  const today = new Date().toISOString().split('T')[0];
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toISOString().split('T')[0];

  if (dateStr === today) return 'Hôm nay';
  if (dateStr === yesterday) return 'Hôm qua';

  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

export function getCategoryBadgeColor(category: Category): { bg: string; text: string; border: string; accent: string } {
  switch (category) {
    case 'Ăn uống':
      return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', accent: '#f59e0b' };
    case 'Mua sắm':
      return { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200', accent: '#ec4899' };
    case 'Di chuyển':
      return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', accent: '#3b82f6' };
    case 'Hóa đơn & Dịch vụ':
      return { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', accent: '#a855f7' };
    case 'Giải trí':
      return { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', accent: '#6366f1' };
    case 'Sức khỏe & Y tế':
      return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', accent: '#10b981' };
    case 'Giáo dục':
      return { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', accent: '#06b6d4' };
    case 'Nhà cửa':
      return { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', accent: '#f97316' };
    case 'Điện thoại & Internet':
      return { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', accent: '#8b5cf6' };
    case 'Tiết kiệm & Đầu tư':
      return { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', accent: '#14b8a6' };
    case 'Lương':
    case 'Thưởng':
    case 'Bán hàng':
    case 'Đầu tư':
    case 'Quà tặng':
      return { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-300', accent: '#059669' };
    default:
      return { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200', accent: '#64748b' };
  }
}

export const ALL_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Ăn uống',
  'Mua sắm',
  'Di chuyển',
  'Hóa đơn & Dịch vụ',
  'Giải trí',
  'Sức khỏe & Y tế',
  'Giáo dục',
  'Nhà cửa',
  'Điện thoại & Internet',
  'Tiết kiệm & Đầu tư',
  'Chi tiêu khác',
];

export const ALL_INCOME_CATEGORIES: IncomeCategory[] = [
  'Lương',
  'Thưởng',
  'Bán hàng',
  'Đầu tư',
  'Quà tặng',
  'Thu nhập khác',
];
