export type TransactionType = 'expense' | 'income';

export type ExpenseCategory =
  | 'Ăn uống'
  | 'Mua sắm'
  | 'Di chuyển'
  | 'Hóa đơn & Dịch vụ'
  | 'Giải trí'
  | 'Sức khỏe & Y tế'
  | 'Giáo dục'
  | 'Nhà cửa'
  | 'Điện thoại & Internet'
  | 'Tiết kiệm & Đầu tư'
  | 'Chi tiêu khác';

export type IncomeCategory =
  | 'Lương'
  | 'Thưởng'
  | 'Bán hàng'
  | 'Đầu tư'
  | 'Quà tặng'
  | 'Thu nhập khác';

export type Category = ExpenseCategory | IncomeCategory;

export type WalletType = 'cash' | 'bank' | 'e-wallet' | 'credit';

export interface WalletAccount {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  accountNumber?: string;
  color: string;
  icon: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  walletId: string;
  walletName: string;
  date: string; // YYYY-MM-DD
  note: string;
  receiptImage?: string; // base64 or url
  createdAt: string;
}

export interface Budget {
  category: ExpenseCategory;
  monthlyLimit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  category?: string;
  color: string;
  icon: string;
}

export interface ParsedTransactionAI {
  type: TransactionType;
  amount: number;
  category: Category;
  note: string;
  date?: string;
  walletName?: string;
}

export interface ReceiptParsedResult {
  storeName?: string;
  date?: string;
  totalAmount: number;
  suggestedCategory: ExpenseCategory;
  items: { name: string; price: number; quantity?: number }[];
  note: string;
}

export interface FinancialAdvice {
  healthScore: number; // 0-100
  summary: string;
  positivePoints: string[];
  warningPoints: string[];
  actionableTips: string[];
  savingPotentialMonth: number;
}
