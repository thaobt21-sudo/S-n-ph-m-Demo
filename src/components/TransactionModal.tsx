import React, { useState, useEffect } from 'react';
import { X, Check, Calendar, Wallet, FileText, Tag, DollarSign } from 'lucide-react';
import {
  Transaction,
  TransactionType,
  Category,
  WalletAccount,
} from '../types';
import { ALL_EXPENSE_CATEGORIES, ALL_INCOME_CATEGORIES } from '../lib/formatters';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  editingTransaction?: Transaction | null;
  wallets: WalletAccount[];
  initialData?: Partial<Transaction> | null;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingTransaction,
  wallets,
  initialData,
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<Category>('Ăn uống');
  const [walletId, setWalletId] = useState(wallets[0]?.id || 'w1');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmountStr(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setWalletId(editingTransaction.walletId);
      setDate(editingTransaction.date);
      setNote(editingTransaction.note || '');
    } else if (initialData) {
      if (initialData.type) setType(initialData.type);
      if (initialData.amount) setAmountStr(initialData.amount.toString());
      if (initialData.category) setCategory(initialData.category);
      if (initialData.walletId) setWalletId(initialData.walletId);
      if (initialData.date) setDate(initialData.date);
      if (initialData.note) setNote(initialData.note);
    } else {
      setType('expense');
      setAmountStr('');
      setCategory('Ăn uống');
      setWalletId(wallets[0]?.id || 'w1');
      setDate(new Date().toISOString().split('T')[0]);
      setNote('');
    }
  }, [editingTransaction, initialData, isOpen, wallets]);

  useEffect(() => {
    // Default category when type changes
    if (type === 'expense' && !ALL_EXPENSE_CATEGORIES.includes(category as any)) {
      setCategory(ALL_EXPENSE_CATEGORIES[0]);
    } else if (type === 'income' && !ALL_INCOME_CATEGORIES.includes(category as any)) {
      setCategory(ALL_INCOME_CATEGORIES[0]);
    }
  }, [type]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amountStr.replace(/[^0-9]/g, ''));
    if (isNaN(numericAmount) || numericAmount <= 0) {
      alert('Vui lòng nhập số tiền hợp lệ lớn hơn 0');
      return;
    }

    const selectedWallet = wallets.find((w) => w.id === walletId);
    const walletName = selectedWallet ? selectedWallet.name : 'Chưa chọn';

    onSave({
      type,
      amount: numericAmount,
      category,
      walletId,
      walletName,
      date,
      note,
    });

    onClose();
  };

  const categories = type === 'expense' ? ALL_EXPENSE_CATEGORIES : ALL_INCOME_CATEGORIES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-800">
            {editingTransaction ? 'Chỉnh sửa giao dịch' : 'Thêm giao dịch mới'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Transaction Type Segmented Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                type === 'expense'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chi tiêu (-)
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                type === 'income'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Thu nhập (+)
            </button>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center space-x-1">
              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
              <span>Số tiền (VNĐ) *</span>
            </label>
            <div className="relative">
              <input
                type="number"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="0"
                required
                min="1000"
                step="1000"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
              />
              <span className="absolute right-4 top-3.5 text-xs font-semibold text-slate-400">
                VNĐ
              </span>
            </div>
            {amountStr && !isNaN(Number(amountStr)) && Number(amountStr) > 0 && (
              <p className="mt-1 text-xs text-slate-500 italic">
                {new Intl.NumberFormat('vi-VN').format(Number(amountStr))} VNĐ
              </p>
            )}
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center space-x-1">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              <span>Danh mục *</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Wallet & Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center space-x-1">
                <Wallet className="w-3.5 h-3.5 text-slate-400" />
                <span>Ví / Tài khoản *</span>
              </label>
              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Ngày giao dịch *</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Note Input */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center space-x-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Ghi chú / Mô tả</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Ăn trưa cùng đồng nghiệp, Tiền mạng Viettel..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Lưu giao dịch</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
