import React, { useState } from 'react';
import {
  CreditCard,
  Plus,
  ArrowRightLeft,
  Building2,
  Wallet,
  Smartphone,
  ShieldCheck,
  X,
  Check,
} from 'lucide-react';
import { WalletAccount, WalletType } from '../types';
import { formatVND } from '../lib/formatters';

interface WalletsTabProps {
  wallets: WalletAccount[];
  onAddWallet: (wallet: Omit<WalletAccount, 'id'>) => void;
  onTransfer: (fromWalletId: string, toWalletId: string, amount: number, note: string) => void;
}

export const WalletsTab: React.FC<WalletsTabProps> = ({
  wallets,
  onAddWallet,
  onTransfer,
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  // New Wallet state
  const [walletName, setWalletName] = useState('');
  const [walletType, setWalletType] = useState<WalletType>('bank');
  const [initialBalance, setInitialBalance] = useState('');
  const [accountNumber, setAccountNumber] = useState('');

  // Transfer state
  const [fromWalletId, setFromWalletId] = useState(wallets[0]?.id || '');
  const [toWalletId, setToWalletId] = useState(wallets[1]?.id || '');
  const [transferAmountStr, setTransferAmountStr] = useState('');
  const [transferNote, setTransferNote] = useState('');

  const totalAssets = wallets
    .filter((w) => w.balance > 0)
    .reduce((s, w) => s + w.balance, 0);

  const totalLiabilities = wallets
    .filter((w) => w.balance < 0)
    .reduce((s, w) => s + Math.abs(w.balance), 0);

  const handleAddWalletSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const balance = parseFloat(initialBalance.replace(/[^0-9]/g, '')) || 0;
    if (!walletName.trim()) {
      alert('Vui lòng nhập tên ví / tài khoản');
      return;
    }

    onAddWallet({
      name: walletName.trim(),
      type: walletType,
      balance,
      accountNumber: accountNumber.trim() || undefined,
      color: '#0284c7',
      icon: 'CreditCard',
    });

    setIsAddModalOpen(false);
    setWalletName('');
    setInitialBalance('');
    setAccountNumber('');
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromWalletId === toWalletId) {
      alert('Ví gửi và ví nhận phải khác nhau');
      return;
    }

    const amount = parseFloat(transferAmountStr.replace(/[^0-9]/g, ''));
    if (isNaN(amount) || amount <= 0) {
      alert('Vui lòng nhập số tiền hợp lệ');
      return;
    }

    onTransfer(fromWalletId, toWalletId, amount, transferNote || 'Chuyển tiền nội bộ');
    setIsTransferModalOpen(false);
    setTransferAmountStr('');
    setTransferNote('');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Wallet Overview Summary Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Quản Lý Ví & Tài Khoản</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tổng hợp tài sản thực có và dư nợ thẻ tín dụng
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-slate-500" />
            <span>Chuyển tiền giữa ví</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm tài khoản</span>
          </button>
        </div>
      </div>

      {/* Asset Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 bg-emerald-50/60 border border-emerald-100 rounded-2xl">
          <span className="text-xs font-medium text-emerald-800">Tổng Tài Sản Thực Có</span>
          <p className="text-lg font-bold text-emerald-900 mt-1">{formatVND(totalAssets)}</p>
        </div>
        <div className="p-4 bg-rose-50/60 border border-rose-100 rounded-2xl">
          <span className="text-xs font-medium text-rose-800">Tổng Dư Nợ Thẻ Tín Dụng</span>
          <p className="text-lg font-bold text-rose-900 mt-1">{formatVND(totalLiabilities)}</p>
        </div>
      </div>

      {/* Wallets List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {wallets.map((wallet) => (
          <div
            key={wallet.id}
            className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 hover:border-slate-300 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div
                  className={`p-3 rounded-xl ${
                    wallet.type === 'bank'
                      ? 'bg-blue-50 text-blue-600'
                      : wallet.type === 'e-wallet'
                      ? 'bg-amber-50 text-amber-600'
                      : wallet.type === 'credit'
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-emerald-50 text-emerald-600'
                  }`}
                >
                  {wallet.type === 'bank' && <Building2 className="w-5 h-5" />}
                  {wallet.type === 'e-wallet' && <Smartphone className="w-5 h-5" />}
                  {wallet.type === 'credit' && <CreditCard className="w-5 h-5" />}
                  {wallet.type === 'cash' && <Wallet className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{wallet.name}</h4>
                  <p className="text-[10px] text-slate-400">
                    {wallet.accountNumber || 'Loại: ' + wallet.type}
                  </p>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  wallet.type === 'credit'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {wallet.type === 'bank'
                  ? 'Ngân hàng'
                  : wallet.type === 'e-wallet'
                  ? 'Ví điện tử'
                  : wallet.type === 'credit'
                  ? 'Thẻ tín dụng'
                  : 'Tiền mặt'}
              </span>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">Số dư khả dụng:</span>
              <span
                className={`text-base font-bold ${
                  wallet.balance >= 0 ? 'text-slate-900' : 'text-rose-600'
                }`}
              >
                {formatVND(wallet.balance)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Add Wallet */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">Thêm Ví / Tài Khoản Mới</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddWalletSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Tên tài khoản / ví *
                </label>
                <input
                  type="text"
                  value={walletName}
                  onChange={(e) => setWalletName(e.target.value)}
                  placeholder="Ví dụ: MB Bank, Ví ZaloPay, Tiền tiết kiệm..."
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Loại hình ví</label>
                <select
                  value={walletType}
                  onChange={(e) => setWalletType(e.target.value as WalletType)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="bank">Ngân hàng</option>
                  <option value="e-wallet">Ví điện tử</option>
                  <option value="cash">Tiền mặt</option>
                  <option value="credit">Thẻ tín dụng</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Số dư ban đầu (VNĐ)
                </label>
                <input
                  type="number"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  placeholder="0"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Số tài khoản (Không bắt buộc)
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="1022****99"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl"
                >
                  Tạo tài khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Transfer */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900">Chuyển Tiền Giữa Các Ví</h3>
              <button
                onClick={() => setIsTransferModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTransferSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Ví chuyển đi</label>
                <select
                  value={fromWalletId}
                  onChange={(e) => setFromWalletId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} (Số dư: {formatVND(w.balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Ví nhận tiền</label>
                <select
                  value={toWalletId}
                  onChange={(e) => setToWalletId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} (Số dư: {formatVND(w.balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Số tiền chuyển (VNĐ) *
                </label>
                <input
                  type="number"
                  value={transferAmountStr}
                  onChange={(e) => setTransferAmountStr(e.target.value)}
                  placeholder="500000"
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Ghi chú</label>
                <input
                  type="text"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  placeholder="Rút tiền ATM về ví tiền mặt..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl"
                >
                  Thực hiện chuyển
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
