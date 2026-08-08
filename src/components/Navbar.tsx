import React from 'react';
import {
  Wallet,
  PieChart,
  Receipt,
  Bot,
  Target,
  CreditCard,
  PlusCircle,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { formatVND } from '../lib/formatters';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  netBalance: number;
  onQuickAddClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  netBalance,
  onQuickAddClick,
}) => {
  const navItems = [
    { id: 'overview', label: 'Tổng quan', icon: Wallet },
    { id: 'transactions', label: 'Sổ thu chi', icon: Receipt },
    { id: 'budgets', label: 'Ngân sách & Quỹ', icon: Target },
    { id: 'analytics', label: 'Báo cáo & Phân tích', icon: PieChart },
    { id: 'wallets', label: 'Ví & Tài khoản', icon: CreditCard },
    { id: 'ai', label: 'Trợ lý AI', icon: Bot, isHighlight: true },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Net Worth */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-500 text-white shadow-md shadow-emerald-500/20">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-slate-900 text-lg tracking-tight">
                  Sổ Thu Chi Smart
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <Sparkles className="w-3 h-3 mr-1" />
                  AI Powered
                </span>
              </div>
              <div className="text-xs text-slate-500 flex items-center space-x-1.5">
                <span>Tổng tài sản:</span>
                <span
                  className={`font-semibold ${
                    netBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {formatVND(netBalance)}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={() => setActiveTab('ai')}
              className="hidden md:flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200/70 transition-all cursor-pointer"
            >
              <Bot className="w-4 h-4 text-indigo-600" />
              <span>Trợ lý AI</span>
            </button>

            <button
              onClick={onQuickAddClick}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/30 transition-all cursor-pointer active:scale-98"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ghi Thu Chi</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 overflow-x-auto no-scrollbar border-t border-slate-100 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs font-semibold'
                    : item.isHighlight
                    ? 'text-indigo-600 bg-indigo-50/60 hover:bg-indigo-100/70'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive
                      ? 'text-white'
                      : item.isHighlight
                      ? 'text-indigo-600'
                      : 'text-slate-500'
                  }`}
                />
                <span>{item.label}</span>
                {item.isHighlight && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
