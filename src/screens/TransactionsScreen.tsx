import { useState, useMemo } from 'react';
import { SlidersHorizontal, Search } from 'lucide-react';
import { type Wallet, type Category, type Transaction } from '../db';
import { formatArabicDate, formatArabicTime } from '../utils';
import { CategoryIcon } from '../components/Icons';

interface Props {
  currency: string;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  onEditTx: (tx: Transaction) => void;
}

export function TransactionsScreen({ currency, wallets, categories, transactions, onEditTx }: Props) {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income' | 'transfer'>('all');
  const [filterWallet, setFilterWallet] = useState<string>('all');

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const walMap = useMemo(() => new Map(wallets.map((w) => [w.id, w])), [wallets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions
      .filter((t) => {
        if (filterType !== 'all' && t.type !== filterType) return false;
        if (filterWallet !== 'all' && String(t.walletId) !== filterWallet) return false;
        if (!q) return true;
        const catName = catMap.get(t.categoryId)?.name || '';
        const walName = walMap.get(t.walletId)?.name || '';
        const tags = (t.tags || []).join(' ');
        return (
          t.title.toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q) ||
          walName.toLowerCase().includes(q) ||
          tags.toLowerCase().includes(q) ||
          (t.notes || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
  }, [transactions, query, filterType, filterWallet, catMap, walMap]);

  const grouped = useMemo(() => {
    const map: Record<string, Transaction[]> = {};
    for (const tx of filtered) {
      (map[tx.date] ||= []).push(tx);
    }
    return Object.entries(map);
  }, [filtered]);

  return (
    <div className="px-5 pt-5 pb-28 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-bold text-[#1E2430] dark:text-white">جميع المعاملات</h1>
        <button
          onClick={() => setShowFilters((s) => !s)}
          aria-label="تصفية"
          className={`p-2 rounded-xl transition-colors cursor-pointer ${
            showFilters
              ? 'bg-[#2F3643] text-white'
              : 'text-[#1E2430] dark:text-white hover:bg-white dark:hover:bg-[#181C25]'
          }`}
        >
          <SlidersHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Search bar matching screenshot */}
      <div className="flex items-center gap-2.5">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن كلمة"
          className="flex-1 h-12 px-4 rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] text-[14px] text-[#1E2430] dark:text-white placeholder:text-[#8E96A4] focus:outline-none focus:border-[#4F6EF7]"
        />
        <button
          aria-label="بحث"
          className="w-12 h-12 rounded-2xl bg-[#E4E7EE] dark:bg-[#252C3D] flex items-center justify-center text-[#1E2430] dark:text-white shrink-0 cursor-pointer"
        >
          <Search className="w-5 h-5" />
        </button>
      </div>

      {/* Expandable filters */}
      {showFilters && (
        <div className="rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-3.5 space-y-3">
          <div className="flex gap-2 flex-wrap">
            {([
              ['all', 'الكل'],
              ['expense', 'مصروف'],
              ['income', 'دخل'],
              ['transfer', 'تحويل'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilterType(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  filterType === key
                    ? 'bg-[#2F3643] text-white'
                    : 'bg-[#EEF1F6] dark:bg-[#252C3D] text-[#4A5365] dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <select
            value={filterWallet}
            onChange={(e) => setFilterWallet(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm text-[#1E2430] dark:text-white border border-[#E4E8F0] dark:border-[#2A3142]"
          >
            <option value="all">جميع المحافظ</option>
            {wallets.map((w) => (
              <option key={w.id} value={String(w.id)}>{w.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Daily Grouped List */}
      <div className="space-y-5">
        {grouped.length === 0 ? (
          <div className="py-16 text-center text-[#7C8495] text-sm">لا توجد معاملات مطابقة.</div>
        ) : (
          grouped.map(([date, list]) => {
            const delta = list.reduce(
              (acc, t) => acc + (t.type === 'income' ? t.amount : t.type === 'expense' ? -t.amount : 0),
              0
            );
            return (
              <div key={date} className="space-y-3">
                <div className="flex items-center justify-between text-[13px] font-medium text-[#6C7587] dark:text-slate-400">
                  <span>{formatArabicDate(date)}</span>
                  <span className="tabular-nums" dir="ltr">
                    Δ {delta < 0 ? '-' : delta > 0 ? '+' : ''}{currency} {Math.abs(delta).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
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
            );
          })
        )}
      </div>
    </div>
  );
}
