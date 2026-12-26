import Dexie, { type EntityTable } from 'dexie';

export type TxType = 'expense' | 'income' | 'transfer';

export interface Wallet {
  id?: number;
  name: string;
  type: 'cash' | 'debit' | 'credit' | 'savings';
  balance: number;
  currency: string;
  gradientFrom: string;
  gradientTo: string;
  softBg: string;
  accentColor: string;
  icon: 'banknote' | 'credit-card' | 'wallet' | 'landmark';
  createdAt: number;
}

export interface Category {
  id?: number;
  name: string;
  type: 'expense' | 'income';
  icon: string;
  color: string;
  bgColor: string;
}

export interface Transaction {
  id?: number;
  title: string;
  amount: number;
  type: TxType;
  categoryId?: number;
  walletId: number;
  toWalletId?: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  notes?: string;
  tags?: string[];
  createdAt: number;
}

export interface Budget {
  id?: number;
  name: string;
  categoryId?: number;
  limitAmount: number;
  period: 'monthly' | 'weekly';
  tempAdjustment?: number;
  createdAt: number;
}

export interface Goal {
  id?: number;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
  color: string;
  createdAt: number;
}

export interface Debt {
  id?: number;
  person: string;
  type: 'payable' | 'receivable';
  amount: number;
  paidAmount: number;
  dueDate?: string;
  notes?: string;
  createdAt: number;
}

export interface Template {
  id?: number;
  title: string;
  amount: number;
  type: TxType;
  categoryId?: number;
  walletId: number;
  notes?: string;
  tags?: string[];
}

export interface PlannedTx {
  id?: number;
  title: string;
  amount: number;
  type: TxType;
  categoryId?: number;
  walletId: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextDate: string;
  isInstallment: boolean;
  paidCount: number;
  totalCount: number;
}

export interface Setting {
  key: string;
  value: string;
}

class ExpendDB extends Dexie {
  wallets!: EntityTable<Wallet, 'id'>;
  categories!: EntityTable<Category, 'id'>;
  transactions!: EntityTable<Transaction, 'id'>;
  budgets!: EntityTable<Budget, 'id'>;
  goals!: EntityTable<Goal, 'id'>;
  debts!: EntityTable<Debt, 'id'>;
  templates!: EntityTable<Template, 'id'>;
  planned!: EntityTable<PlannedTx, 'id'>;
  settings!: EntityTable<Setting, 'key'>;

  constructor() {
    super('ExpendCloneDB');
    this.version(1).stores({
      wallets: '++id, name, type, createdAt',
      categories: '++id, name, type',
      transactions: '++id, type, categoryId, walletId, date, createdAt',
      budgets: '++id, categoryId, period',
      goals: '++id, name',
      debts: '++id, type, person',
      templates: '++id, title',
      planned: '++id, nextDate, isInstallment',
      settings: 'key',
    });
  }
}

export const db = new ExpendDB();

export async function seedDatabaseIfEmpty() {
  const walletCount = await db.wallets.count();
  if (walletCount > 0) return;

  const now = Date.now();

  const w1 = await db.wallets.add({
    name: 'الجيب',
    type: 'cash',
    balance: -2450,
    currency: 'دج',
    gradientFrom: '#4F6EF7',
    gradientTo: '#6B4CE6',
    softBg: '#E8ECFE',
    accentColor: '#4F6EF7',
    icon: 'banknote',
    createdAt: now - 3000,
  });

  await db.wallets.add({
    name: 'الحساب 1',
    type: 'debit',
    balance: 0,
    currency: 'دج',
    gradientFrom: '#F57F6E',
    gradientTo: '#E84C72',
    softBg: '#FBE6E8',
    accentColor: '#E84C72',
    icon: 'credit-card',
    createdAt: now - 2000,
  });

  await db.wallets.add({
    name: 'الادخار',
    type: 'savings',
    balance: 0,
    currency: 'دج',
    gradientFrom: '#10B981',
    gradientTo: '#059669',
    softBg: '#E2F6EF',
    accentColor: '#059669',
    icon: 'landmark',
    createdAt: now - 1000,
  });

  const cShopping = await db.categories.add({
    name: 'التسوق والطعام',
    type: 'expense',
    icon: 'shopping-cart',
    color: '#D97757',
    bgColor: '#F6E2DC',
  });

  const cHome = await db.categories.add({
    name: 'المنزل',
    type: 'expense',
    icon: 'home',
    color: '#3B9E9F',
    bgColor: '#D7EAEB',
  });

  await db.categories.bulkAdd([
    { name: 'المواصلات', type: 'expense', icon: 'car', color: '#4F6EF7', bgColor: '#E6EBFE' },
    { name: 'الصحة', type: 'expense', icon: 'heart', color: '#E84C72', bgColor: '#FCE4EA' },
    { name: 'الفواتير', type: 'expense', icon: 'zap', color: '#EAB308', bgColor: '#FEF6D8' },
    { name: 'الترفيه', type: 'expense', icon: 'gamepad-2', color: '#8B5CF6', bgColor: '#EFE9FE' },
    { name: 'الراتب', type: 'income', icon: 'briefcase', color: '#10B981', bgColor: '#E0F7EE' },
    { name: 'عمل حر', type: 'income', icon: 'trending-up', color: '#059669', bgColor: '#D1FAE5' },
  ]);

  await db.transactions.bulkAdd([
    {
      title: 'فواكه',
      amount: 800,
      type: 'expense',
      categoryId: cShopping,
      walletId: w1 as number,
      date: '2026-08-02',
      time: '23:11',
      tags: ['طعام'],
      createdAt: now - 100,
    },
    {
      title: 'خبز',
      amount: 20,
      type: 'expense',
      categoryId: cShopping,
      walletId: w1 as number,
      date: '2026-08-02',
      time: '23:09',
      tags: ['طعام'],
      createdAt: now - 200,
    },
    {
      title: 'حليب ومشتقاته',
      amount: 190,
      type: 'expense',
      categoryId: cShopping,
      walletId: w1 as number,
      date: '2026-08-02',
      time: '23:08',
      tags: ['طعام'],
      createdAt: now - 300,
    },
    {
      title: 'خبز',
      amount: 60,
      type: 'expense',
      categoryId: cShopping,
      walletId: w1 as number,
      date: '2026-08-02',
      time: '23:06',
      tags: ['طعام'],
      createdAt: now - 400,
    },
    {
      title: 'المنزل',
      amount: 300,
      type: 'expense',
      categoryId: cHome,
      walletId: w1 as number,
      date: '2026-08-01',
      time: '23:49',
      tags: ['منزل'],
      createdAt: now - 500,
    },
    {
      title: 'مشتريات منزلية',
      amount: 1080,
      type: 'expense',
      categoryId: cShopping,
      walletId: w1 as number,
      date: '2026-08-01',
      time: '19:20',
      tags: ['منزل'],
      createdAt: now - 600,
    },
  ]);

  await db.settings.bulkPut([
    { key: 'userName', value: 'Obada' },
    { key: 'currency', value: 'دج' },
    { key: 'theme', value: 'light' },
    { key: 'hideBalance', value: 'false' },
    { key: 'defaultWalletId', value: String(w1) },
  ]);
}
