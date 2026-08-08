import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Download,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Wallet,
  Tag,
  Upload,
  ArrowUpDown,
} from 'lucide-react';
import { Transaction, WalletAccount, TransactionType } from '../types';
import {
  formatVND,
  formatDateVietnamese,
  getCategoryBadgeColor,
  ALL_EXPENSE_CATEGORIES,
  ALL_INCOME_CATEGORIES,
} from '../lib/formatters';

interface TransactionsTabProps {
  transactions: Transaction[];
  wallets: WalletAccount[];
  onAddClick: () => void;
  onEditClick: (tx: Transaction) => void;
  onDeleteClick: (id: string) => void;
  onImportTransactions: (txs: Transaction[]) => void;
}

export const TransactionsTab: React.FC<TransactionsTabProps> = ({
  transactions,
  wallets,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onImportTransactions,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedWallet, setSelectedWallet] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const allCategories = [...ALL_EXPENSE_CATEGORIES, ...ALL_INCOME_CATEGORIES];

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        // Search term
        if (
          searchTerm &&
          !tx.note.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !tx.category.toLowerCase().includes(searchTerm.toLowerCase())
        ) {
          return false;
        }

        // Type
        if (selectedType !== 'all' && tx.type !== selectedType) {
          return false;
        }

        // Category
        if (selectedCategory !== 'all' && tx.category !== selectedCategory) {
          return false;
        }

        // Wallet
        if (selectedWallet !== 'all' && tx.walletId !== selectedWallet) {
          return false;
        }

        // Date range
        if (startDate && tx.date < startDate) return false;
        if (endDate && tx.date > endDate) return false;

        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.date).getTime();
        const timeB = new Date(b.date).getTime();
        return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
      });
  }, [
    transactions,
    searchTerm,
    selectedType,
    selectedCategory,
    selectedWallet,
    startDate,
    endDate,
    sortOrder,
  ]);

  // Total calculated for filtered
  const filteredIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);

  const filteredExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  // CSV Export
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      alert('Không có giao dịch nào để xuất CSV');
      return;
    }

    const headers = ['Mã Giao Dịch', 'Loại', 'Số Tiền (VND)', 'Danh Mục', 'Ví', 'Ngày', 'Ghi Chú'];
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.type === 'income' ? 'Thu nhập' : 'Chi tiêu',
      t.amount,
      t.category,
      t.walletName,
      t.date,
      `"${(t.note || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SoThuChi_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON Import Backup
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (Array.isArray(data)) {
          onImportTransactions(data);
          alert(`Đã nhập thành công ${data.length} giao dịch!`);
        } else {
          alert('Định dạng tập tin JSON không hợp lệ');
        }
      } catch (err) {
        alert('Lỗi đọc tệp JSON. Vui lòng kiểm tra lại.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">Sổ Thu Chi Chi Tiết</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý, tìm kiếm và lọc danh sách lịch sử thu chi
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <label className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Nhập JSON</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
          </label>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất CSV</span>
          </button>

          <button
            onClick={onAddClick}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Mới</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm kiếm theo ghi chú, danh mục..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">Tất cả loại (Thu & Chi)</option>
              <option value="expense">Chỉ chi tiêu (-)</option>
              <option value="income">Chỉ thu nhập (+)</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">Tất cả danh mục</option>
              {allCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Wallet Filter */}
          <div>
            <select
              value={selectedWallet}
              onChange={(e) => setSelectedWallet(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">Tất cả ví tài khoản</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Filters & Summary Stats Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <span className="text-slate-500 font-medium">Từ ngày:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
            />
            <span className="text-slate-500 font-medium">đến:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
            />
            {(startDate || endDate) && (
              <button
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
                className="text-xs text-rose-600 hover:underline cursor-pointer"
              >
                Xóa lọc ngày
              </button>
            )}
          </div>

          <div className="flex items-center space-x-4 text-slate-600">
            <div>
              Thu: <span className="font-bold text-emerald-600">{formatVND(filteredIncome)}</span>
            </div>
            <div>
              Chi: <span className="font-bold text-rose-600">{formatVND(filteredExpense)}</span>
            </div>
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="flex items-center space-x-1 font-semibold text-slate-700 hover:text-slate-900 cursor-pointer ml-2"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>{sortOrder === 'desc' ? 'Mới nhất' : 'Cũ nhất'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Transactions Table / Card List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Filter className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">Không tìm thấy giao dịch nào</p>
            <p className="text-xs">Thử điều chỉnh lại bộ lọc hoặc từ khóa tìm kiếm</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Ngày</th>
                  <th className="px-5 py-3.5">Danh mục</th>
                  <th className="px-5 py-3.5">Ghi chú</th>
                  <th className="px-5 py-3.5">Ví tài khoản</th>
                  <th className="px-5 py-3.5 text-right">Số tiền</th>
                  <th className="px-5 py-3.5 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredTransactions.map((tx) => {
                  const badge = getCategoryBadgeColor(tx.category);
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                        {formatDateVietnamese(tx.date)}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          {tx.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-800 max-w-xs truncate">
                        {tx.note || <span className="text-slate-400 italic">Không có</span>}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                        {tx.walletName}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-bold whitespace-nowrap ${
                          tx.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatVND(tx.amount)}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => onEditClick(tx)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all cursor-pointer"
                            title="Chỉnh sửa"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Bạn có chắc muốn xóa giao dịch này?')) {
                                onDeleteClick(tx.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                            title="Xóa"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
