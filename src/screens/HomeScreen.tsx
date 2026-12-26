import { Eye, EyeOff, Plus, ClipboardList } from 'lucide-react';
import { type Wallet, type Category, type Transaction, type Budget } from '../db';
import { formatMoneyCompact, formatArabicDate, formatArabicTime, getGreeting } from '../utils';
import { CategoryIcon } from '../components/Icons';

interface Props {
  userName: string;
  currency: string;
  hideBalance: boolean;
  onToggleHide: () => void;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  onViewAllTx: () => void;
  onAddBudget: () => void;
  onEditTx: (tx: Transaction) => void;
}

export function HomeScreen({
  userName, currency, hideBalance, onToggleHide,
  wallets, categories, transactions, budgets,
  onViewAllTx, onAddBudget, onEditTx,
}: Props) {
  const totalAssets = wallets
    .filter((w) => w.type !== 'credit')
    .reduce((acc, w) => acc + w.balance, 0);
  const totalLiabilities = wallets
    .filter((w) => w.type === 'credit')
    .reduce((acc, w) => acc + Math.abs(Math.min(0, w.balance)), 0);
  const netWorth = totalAssets - totalLiabilities;

  const mask = (val: string) => (hideBalance ? '••••••' : val);

  // Recent transactions grouped by date (max 5)
  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
    .slice(0, 5);

  const grouped = recent.reduce<Record<string, Transaction[]>>((acc, tx) => {
    (acc[tx.date] ||= []).push(tx);
    return acc;
  }, {});

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const walMap = new Map(wallets.map((w) => [w.id, w]));

  const currentMonth = new Date().toISOString().slice(0, 7);

  return (
    <div className="px-5 pt-5 pb-28 space-y-6">
      {/* Greeting */}
      <h1 className="text-center text-[22px] font-bold text-[#1E2430] dark:text-white tracking-tight">
        {getGreeting()}, {userName}.
      </h1>

      {/* Net Worth Hero Card */}
      <div className="relative overflow-hidden rounded-[28px] bg-[#5A6170] dark:bg-[#2B3344] text-white p-5 shadow-[0_14px_30px_-10px_rgba(47,54,67,0.35)]">
        {/* Decorative translucent curves matching screenshot */}
        <div className="pointer-events-none absolute -top-16 -left-16 w-48 h-48 rounded-full bg-white/6" />
        <div className="pointer-events-none absolute -bottom-20 -right-10 w-56 h-56 rounded-full border-[22px] border-white/6" />

        <div className="relative flex items-start justify-between mb-6">
          <div className="space-y-1">
            <p className="text-sm text-white/75 font-medium">صافي الثروة</p>
            <p className="text-[28px] font-extrabold tabular-nums tracking-tight leading-none" dir="ltr">
              {mask(formatMoneyCompact(netWorth, currency))}
            </p>
          </div>
          <button
            onClick={onToggleHide}
            aria-label="إخفاء أو إظهار الرصيد"
            className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer text-white/85"
          >
            {hideBalance ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        <div className="relative grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 backdrop-blur-sm py-3.5 px-3 text-center">
            <p className="text-xs text-white/70 mb-1">الأصول</p>
            <p className="text-[15px] font-bold tabular-nums" dir="ltr">
              {mask(formatMoneyCompact(totalAssets, currency))}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 backdrop-blur-sm py-3.5 px-3 text-center">
            <p className="text-xs text-white/70 mb-1">الخصوم</p>
            <p className="text-[15px] font-bold tabular-nums" dir="ltr">
              {mask(formatMoneyCompact(totalLiabilities, currency))}
            </p>
          </div>
        </div>
      </div>

      {/* Budgets Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold text-[#1E2430] dark:text-white">الميزانيات</h2>
          {budgets.length > 0 && (
            <button
              onClick={onAddBudget}
              className="text-xs font-semibold px-3 py-1.5 rounded-full border border-[#DDE2EC] dark:border-[#2C3344] text-[#4A5365] dark:text-slate-300 hover:bg-white dark:hover:bg-[#1E2433] cursor-pointer"
            >
              + إضافة
            </button>
          )}
        </div>

        {budgets.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#CBD2DF] dark:border-[#2F374A] bg-white/50 dark:bg-[#181C25]/50 py-8 px-6 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-[#EEF2FF] dark:bg-[#232A45] flex items-center justify-center text-[#4F6EF7]">
              <ClipboardList className="w-9 h-9" strokeWidth={1.7} />
            </div>
            <p className="text-[14px] text-[#7C8495] dark:text-slate-400">لم تضف أي ميزانيات.</p>
            <button
              onClick={onAddBudget}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#E8ECF3] dark:bg-[#252C3D] hover:bg-[#DDE2EC] dark:hover:bg-[#2E374B] text-[14px] font-semibold text-[#1E2430] dark:text-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              إضافة ميزانية
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {budgets.map((b) => {
              const spent = transactions
                .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonth) && (!b.categoryId || t.categoryId === b.categoryId))
                .reduce((s, t) => s + t.amount, 0);
              const limit = b.limitAmount + (b.tempAdjustment || 0);
              const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
              return (
                <div key={b.id} className="rounded-2xl bg-white dark:bg-[#181C25] border border-[#E8ECF2] dark:border-[#262C3A] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-[#1E2430] dark:text-white">{b.name}</span>
                    <span className="text-xs font-semibold tabular-nums text-[#7C8495]" dir="ltr">
                      {spent.toFixed(0)} / {limit.toFixed(0)} {currency}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EEF1F6] dark:bg-[#252C3D] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${pct >= 90 ? 'bg-[#F06458]' : 'bg-[#4F6EF7]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Transactions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold text-[#1E2430] dark:text-white">آخر المعاملات</h2>
          <button
            onClick={onViewAllTx}
            className="text-[13px] font-medium px-4 py-1.5 rounded-full border border-[#D8DEE9] dark:border-[#2D3546] text-[#4A5365] dark:text-slate-300 hover:bg-white dark:hover:bg-[#181C25] transition-colors cursor-pointer"
          >
            عرض الكل
          </button>
        </div>

        <div className="space-y-4">
          {Object.entries(grouped).map(([date, list]) => (
            <div key={date} className="space-y-2.5">
              <p className="text-[13px] font-medium text-[#7C8495] dark:text-slate-400">
                {formatArabicDate(date)}
              </p>
              <div className="space-y-3">
                {list.map((tx) => {
                  const cat = catMap.get(tx.categoryId);
                  const wal = walMap.get(tx.walletId);
                  return (
                    <button
                      key={tx.id}
                      onClick={() => onEditTx(tx)}
                      className="w-full flex items-center justify-between gap-3 py-1 text-right hover:bg-white/70 dark:hover:bg-[#181C25]/70 rounded-2xl px-1.5 -mx-1.5 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: cat?.bgColor || '#EEF1F6',
                            color: cat?.color || '#4F6EF7',
                          }}
                        >
                          <CategoryIcon name={cat?.icon} className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-[15px] text-[#1E2430] dark:text-white leading-snug">
                            {tx.title}
                          </p>
                          <p className="text-[13px] text-[#7C8495] dark:text-slate-400">
                            {wal?.name || '—'}
                          </p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p
                          className={`font-bold text-[15px] tabular-nums leading-snug ${
                            tx.type === 'expense'
                              ? 'text-[#F06458]'
                              : tx.type === 'income'
                              ? 'text-[#10B981]'
                              : 'text-[#4F6EF7]'
                          }`}
                          dir="ltr"
                        >
                          {tx.type === 'expense' ? '- ' : tx.type === 'income' ? '+ ' : ''}
                          {currency} {tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        <p className="text-[12px] text-[#8E96A4] dark:text-slate-500">
                          {formatArabicTime(tx.time)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
