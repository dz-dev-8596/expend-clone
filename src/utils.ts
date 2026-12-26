import { db, type Transaction } from './db';

export function formatMoney(amount: number, currency = 'دج', showSign = false): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (amount < 0) return `- ${currency} ${formatted}`;
  if (showSign && amount > 0) return `+ ${currency} ${formatted}`;
  return `${formatted} ${currency}`;
}

export function formatMoneyCompact(amount: number, currency = 'دج'): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-${currency} ${formatted}` : `${formatted} ${currency}`;
}

const ARABIC_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export function formatArabicDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return `${ARABIC_MONTHS[m - 1]} ${d}, ${y}`;
}

export function formatArabicTime(timeStr: string): string {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  let h = Number(hStr);
  const period = h >= 12 ? 'م' : 'ص';
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${h}:${mStr} ${period}`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'صباح الخير';
  if (hour < 18) return 'مساء الخير';
  return 'مساء الخير';
}

export function getMonthLabel(year: number, monthIndex: number): string {
  const now = new Date();
  if (year === now.getFullYear() && monthIndex === now.getMonth()) {
    return 'هذا الشهر';
  }
  return `${ARABIC_MONTHS[monthIndex]} ${year}`;
}

export function exportTransactionsCSV(transactions: Transaction[], currency: string) {
  const header = ['التاريخ', 'الوقت', 'الاسم', 'النوع', 'المبلغ', 'العملة', 'الوسوم', 'ملاحظات'];
  const rows = transactions.map((t) => [
    t.date,
    t.time,
    `"${(t.title || '').replace(/"/g, '""')}"`,
    t.type === 'expense' ? 'مصروف' : t.type === 'income' ? 'دخل' : 'تحويل',
    t.amount.toFixed(2),
    currency,
    `"${(t.tags || []).join(', ')}"`,
    `"${(t.notes || '').replace(/"/g, '""')}"`,
  ]);
  const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expend-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportJSONBackup() {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    wallets: await db.wallets.toArray(),
    categories: await db.categories.toArray(),
    transactions: await db.transactions.toArray(),
    budgets: await db.budgets.toArray(),
    goals: await db.goals.toArray(),
    debts: await db.debts.toArray(),
    templates: await db.templates.toArray(),
    planned: await db.planned.toArray(),
    settings: await db.settings.toArray(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expend-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importJSONBackup(file: File): Promise<boolean> {
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    await db.transaction('rw', [db.wallets, db.categories, db.transactions, db.budgets, db.goals, db.debts, db.templates, db.planned, db.settings], async () => {
      await Promise.all([
        db.wallets.clear(),
        db.categories.clear(),
        db.transactions.clear(),
        db.budgets.clear(),
        db.goals.clear(),
        db.debts.clear(),
        db.templates.clear(),
        db.planned.clear(),
        db.settings.clear(),
      ]);
      if (data.wallets?.length) await db.wallets.bulkAdd(data.wallets);
      if (data.categories?.length) await db.categories.bulkAdd(data.categories);
      if (data.transactions?.length) await db.transactions.bulkAdd(data.transactions);
      if (data.budgets?.length) await db.budgets.bulkAdd(data.budgets);
      if (data.goals?.length) await db.goals.bulkAdd(data.goals);
      if (data.debts?.length) await db.debts.bulkAdd(data.debts);
      if (data.templates?.length) await db.templates.bulkAdd(data.templates);
      if (data.planned?.length) await db.planned.bulkAdd(data.planned);
      if (data.settings?.length) await db.settings.bulkPut(data.settings);
    });
    return true;
  } catch {
    return false;
  }
}
