import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { OverviewTab } from './components/OverviewTab';
import { TransactionsTab } from './components/TransactionsTab';
import { BudgetsTab } from './components/BudgetsTab';
import { AnalyticsTab } from './components/AnalyticsTab';
import { WalletsTab } from './components/WalletsTab';
import { AiAssistantTab } from './components/AiAssistantTab';
import { TransactionModal } from './components/TransactionModal';
import {
  Transaction,
  Budget,
  SavingsGoal,
  WalletAccount,
  ParsedTransactionAI,
  ExpenseCategory,
} from './types';
import {
  INITIAL_TRANSACTIONS,
  INITIAL_BUDGETS,
  INITIAL_SAVINGS_GOALS,
  INITIAL_WALLETS,
} from './data/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');

  // Load persistent state from LocalStorage or fallback to INITIAL mock data
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('smart_expense_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('smart_expense_budgets');
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem('smart_expense_savings');
    return saved ? JSON.parse(saved) : INITIAL_SAVINGS_GOALS;
  });

  const [wallets, setWallets] = useState<WalletAccount[]>(() => {
    const saved = localStorage.getItem('smart_expense_wallets');
    return saved ? JSON.parse(saved) : INITIAL_WALLETS;
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Quick text pass state to AI tab
  const [aiQuickText, setAiQuickText] = useState('');

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('smart_expense_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('smart_expense_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('smart_expense_savings', JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  useEffect(() => {
    localStorage.setItem('smart_expense_wallets', JSON.stringify(wallets));
  }, [wallets]);

  // Net Asset Balance calculation
  const netBalance = wallets.reduce((sum, w) => sum + w.balance, 0);

  // Handlers for Transactions
  const handleSaveTransaction = (
    txData: Omit<Transaction, 'id' | 'createdAt'>
  ) => {
    if (editingTransaction) {
      // Revert old transaction wallet balance impact
      updateWalletBalance(
        editingTransaction.walletId,
        editingTransaction.type === 'income'
          ? -editingTransaction.amount
          : editingTransaction.amount
      );

      // Apply new transaction wallet balance impact
      updateWalletBalance(
        txData.walletId,
        txData.type === 'income' ? txData.amount : -txData.amount
      );

      setTransactions((prev) =>
        prev.map((t) =>
          t.id === editingTransaction.id ? { ...t, ...txData } : t
        )
      );
    } else {
      const newTx: Transaction = {
        ...txData,
        id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        createdAt: new Date().toISOString(),
      };

      // Apply balance update
      updateWalletBalance(
        txData.walletId,
        txData.type === 'income' ? txData.amount : -txData.amount
      );

      setTransactions((prev) => [newTx, ...prev]);
    }

    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (tx) {
      // Revert balance
      updateWalletBalance(
        tx.walletId,
        tx.type === 'income' ? -tx.amount : tx.amount
      );
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    }
  };

  // Bulk import from AI Parser / Receipt Scanner
  const handleAddParsedTransactions = (parsedList: ParsedTransactionAI[]) => {
    const defaultWallet = wallets[0] || INITIAL_WALLETS[0];

    const newTxs: Transaction[] = parsedList.map((item, idx) => {
      // Try to match wallet if specified
      let matchedWallet = wallets.find(
        (w) =>
          item.walletName &&
          w.name.toLowerCase().includes(item.walletName.toLowerCase())
      );
      if (!matchedWallet) matchedWallet = defaultWallet;

      // Update wallet balance
      updateWalletBalance(
        matchedWallet.id,
        item.type === 'income' ? item.amount : -item.amount
      );

      return {
        id: `tx-ai-${Date.now()}-${idx}`,
        type: item.type,
        amount: item.amount,
        category: item.category,
        walletId: matchedWallet.id,
        walletName: matchedWallet.name,
        date: item.date || new Date().toISOString().split('T')[0],
        note: item.note,
        createdAt: new Date().toISOString(),
      };
    });

    setTransactions((prev) => [...newTxs, ...prev]);
  };

  // Helper to adjust wallet balances
  const updateWalletBalance = (walletId: string, delta: number) => {
    setWallets((prevWallets) =>
      prevWallets.map((w) =>
        w.id === walletId ? { ...w, balance: w.balance + delta } : w
      )
    );
  };

  // Handlers for Budgets
  const handleUpdateBudget = (
    category: ExpenseCategory,
    monthlyLimit: number
  ) => {
    setBudgets((prev) => {
      const exists = prev.some((b) => b.category === category);
      if (exists) {
        return prev.map((b) =>
          b.category === category ? { ...b, monthlyLimit } : b
        );
      } else {
        return [...prev, { category, monthlyLimit }];
      }
    });
  };

  // Handlers for Savings Goals
  const handleAddSavingsGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: `sg-${Date.now()}`,
    };
    setSavingsGoals((prev) => [...prev, newGoal]);
  };

  const handleDepositSavingsGoal = (
    goalId: string,
    depositAmount: number
  ) => {
    setSavingsGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, currentAmount: g.currentAmount + depositAmount }
          : g
      )
    );
  };

  // Handlers for Wallets
  const handleAddWallet = (newWallet: Omit<WalletAccount, 'id'>) => {
    const wallet: WalletAccount = {
      ...newWallet,
      id: `w-${Date.now()}`,
    };
    setWallets((prev) => [...prev, wallet]);
  };

  const handleTransferWallets = (
    fromWalletId: string,
    toWalletId: string,
    amount: number,
    note: string
  ) => {
    updateWalletBalance(fromWalletId, -amount);
    updateWalletBalance(toWalletId, amount);

    const fromWallet = wallets.find((w) => w.id === fromWalletId);
    const toWallet = wallets.find((w) => w.id === toWalletId);

    // Record internal transfer transaction notes
    const transferTx: Transaction = {
      id: `tx-transfer-${Date.now()}`,
      type: 'expense',
      amount,
      category: 'Chi tiêu khác',
      walletId: fromWalletId,
      walletName: fromWallet ? fromWallet.name : 'Ví gửi',
      date: new Date().toISOString().split('T')[0],
      note: `Chuyển ${fromWallet?.name || ''} ➔ ${toWallet?.name || ''}: ${note}`,
      createdAt: new Date().toISOString(),
    };

    setTransactions((prev) => [transferTx, ...prev]);
  };

  const handleQuickParseFromOverview = (text: string) => {
    setAiQuickText(text);
    setActiveTab('ai');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        netBalance={netBalance}
        onQuickAddClick={() => {
          setEditingTransaction(null);
          setIsModalOpen(true);
        }}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'overview' && (
          <OverviewTab
            transactions={transactions}
            budgets={budgets}
            savingsGoals={savingsGoals}
            wallets={wallets}
            onAddClick={() => {
              setEditingTransaction(null);
              setIsModalOpen(true);
            }}
            onOpenAiTab={() => setActiveTab('ai')}
            setActiveTab={setActiveTab}
            onQuickParseText={handleQuickParseFromOverview}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsTab
            transactions={transactions}
            wallets={wallets}
            onAddClick={() => {
              setEditingTransaction(null);
              setIsModalOpen(true);
            }}
            onEditClick={(tx) => {
              setEditingTransaction(tx);
              setIsModalOpen(true);
            }}
            onDeleteClick={handleDeleteTransaction}
            onImportTransactions={(importedTxs) => {
              setTransactions(importedTxs);
            }}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetsTab
            budgets={budgets}
            savingsGoals={savingsGoals}
            transactions={transactions}
            onUpdateBudget={handleUpdateBudget}
            onAddSavingsGoal={handleAddSavingsGoal}
            onDepositSavingsGoal={handleDepositSavingsGoal}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab transactions={transactions} />
        )}

        {activeTab === 'wallets' && (
          <WalletsTab
            wallets={wallets}
            onAddWallet={handleAddWallet}
            onTransfer={handleTransferWallets}
          />
        )}

        {activeTab === 'ai' && (
          <AiAssistantTab
            transactions={transactions}
            budgets={budgets}
            savingsGoals={savingsGoals}
            wallets={wallets}
            onAddParsedTransactions={handleAddParsedTransactions}
            initialInputText={aiQuickText}
          />
        )}
      </main>

      {/* Manual Add / Edit Transaction Modal */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
        editingTransaction={editingTransaction}
        wallets={wallets}
      />
    </div>
  );
}
