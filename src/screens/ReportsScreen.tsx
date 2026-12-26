import { useState, useMemo } from 'react';
import { ChevronRight, ChevronLeft, MoreVertical, Shapes } from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, Tooltip, PieChart, Pie, Cell,
} from 'recharts';
import { type Wallet, type Category, type Transaction } from '../db';
import { getMonthLabel } from '../utils';

interface Props {
  currency: string;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  onViewAllTx: () => void;
}

const DONUT_COLORS = ['#4F6EF7', '#F06458', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

export function ReportsScreen({ currency, wallets, categories, transactions, onViewAllTx }: Props) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed
  const [activeWeek, setActiveWeek] = useState(1);
  const [cashFlowMode, setCashFlowMode] = useState<'expense' | 'income'>('expense');

  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const monthTx = useMemo(
    () => transactions.filter((t) => t.date.startsWith(monthKey)),
    [transactions, monthKey]
  );

  const totalIncome = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const netDelta = totalIncome - totalExpense;

  const weekTx = useMemo(() => {
    return monthTx.filter((t) => {
      const day = Number(t.date.split('-')[2]);
      const w = Math.min(5, Math.ceil(day / 7));
      return w === activeWeek;
    });
  }, [monthTx, activeWeek]);

  const weekIncome = weekTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const weekExpense = weekTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const currentBalance = wallets.reduce((s, w) => s + w.balance, 0);
  const openingBalance = currentBalance - netDelta;

  const balanceSeries = useMemo(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let running = openingBalance;
    const byDay: Record<number, number> = {};
    for (const t of monthTx) {
      const d = Number(t.date.split('-')[2]);
      byDay[d] = (byDay[d] || 0) + (t.type === 'income' ? t.amount : t.type === 'expense' ? -t.amount : 0);
    }
    const pts = [];
    for (let d = 1; d <= Math.min(daysInMonth, 29); d += 4) {
      for (let k = d - 3; k <= d; k++) {
        if (k >= 1 && byDay[k]) running += byDay[k];
      }
      pts.push({ label: `${d}`, balance: running });
    }
    return pts;
  }, [monthTx, openingBalance, year, month]);

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const donutData = useMemo(() => {
    const totals: Record<string, { name: string; value: number; color: string }> = {};
    monthTx
      .filter((t) => t.type === cashFlowMode)
      .forEach((t) => {
        const cat = catMap.get(t.categoryId);
        const key = String(t.categoryId || 'other');
        if (!totals[key]) {
          totals[key] = {
            name: cat?.name || 'أخرى',
            value: 0,
            color: cat?.color || DONUT_COLORS[Object.keys(totals).length % DONUT_COLORS.length],
          };
        }
        totals[key].value += t.amount;
      });
    const arr = Object.values(totals);
    return arr.length > 0 ? arr : [{ name: 'لا توجد بيانات', value: 1, color: '#D4DCFA' }];
  }, [monthTx, cashFlowMode, catMap]);

  const donutTotal = cashFlowMode === 'expense' ? totalExpense : totalIncome;
  const hasDonutData = donutTotal > 0;

  return (
    <div className="px-5 pt-5 pb-28 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-bold text-[#1E2430] dark:text-white">تقرير</h1>
        <button className="p-2 rounded-xl text-[#1E2430] dark:text-white hover:bg-white dark:hover:bg-[#181C25] cursor-pointer">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Period selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-[19px] font-bold text-[#1E2430] dark:text-white">
          {getMonthLabel(year, month)}
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => shiftMonth(1)}
            className="w-9 h-9 rounded-full bg-[#E8ECF3] dark:bg-[#252C3D] flex items-center justify-center text-[#1E2430] dark:text-white cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => shiftMonth(-1)}
            className="w-9 h-9 rounded-full bg-[#E8ECF3] dark:bg-[#252C3D] flex items-center justify-center text-[#1E2430] dark:text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Card */}
      <div className="rounded-[24px] bg-white dark:bg-[#181C25] border border-[#E8ECF2] dark:border-[#262C3A] p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[17px] text-[#1E2430] dark:text-white">ملخص</span>
          <span className="text-[13px] font-medium text-[#7C8495] tabular-nums" dir="ltr">
            Δ {currency} {netDelta.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#F4F6FA] dark:bg-[#222734] py-3.5 px-3 text-center">
            <p className="text-xs text-[#7C8495] mb-1">المداخيل</p>
            <p className="text-[15px] font-bold text-[#1E2430] dark:text-white tabular-nums" dir="ltr">
              {currency} {totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F4F6FA] dark:bg-[#222734] py-3.5 px-3 text-center">
            <p className="text-xs text-[#7C8495] mb-1">النفقات</p>
            <p className="text-[15px] font-bold text-[#1E2430] dark:text-white tabular-nums" dir="ltr">
              {currency} {totalExpense.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      {/* Weekly Breakdown Card */}
      <div className="rounded-[24px] bg-white dark:bg-[#181C25] border border-[#E8ECF2] dark:border-[#262C3A] p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[15px] text-[#1E2430] dark:text-white">
            الأسبوع {activeWeek}
          </span>
          <span className="text-[13px] text-[#7C8495] tabular-nums" dir="ltr">
            Δ {currency} {(weekIncome - weekExpense).toFixed(2)}
          </span>
        </div>

        {weekTx.length === 0 ? (
          <div className="py-10 text-center text-[#8E96A4] text-sm">لا توجد بيانات</div>
        ) : (
          <div className="py-4 text-center text-sm text-[#4F6EF7] font-semibold">
            {weekTx.length} معاملات في هذا الأسبوع
          </div>
        )}

        {/* Week tabs 1-5 */}
        <div className="grid grid-cols-5 gap-1.5 text-center border-b border-[#EEF1F6] dark:border-[#262C3A] pb-1">
          {[1, 2, 3, 4, 5].map((w) => (
            <button
              key={w}
              onClick={() => setActiveWeek(w)}
              className={`pb-2 text-[12px] font-semibold border-b-2 transition-colors cursor-pointer ${
                activeWeek === w
                  ? 'border-[#1E2430] dark:border-white text-[#1E2430] dark:text-white'
                  : 'border-transparent text-[#8E96A4]'
              }`}
            >
              أسبوع {w}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#F4F6FA] dark:bg-[#222734] py-3 px-3 text-center">
            <p className="text-xs text-[#7C8495] mb-1">المداخيل</p>
            <p className="text-sm font-bold text-[#1E2430] dark:text-white tabular-nums" dir="ltr">
              {currency} {weekIncome.toFixed(2)}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F4F6FA] dark:bg-[#222734] py-3 px-3 text-center">
            <p className="text-xs text-[#7C8495] mb-1">النفقات</p>
            <p className="text-sm font-bold text-[#1E2430] dark:text-white tabular-nums" dir="ltr">
              {currency} {weekExpense.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Balance Evolution Card */}
      <div className="rounded-[24px] bg-white dark:bg-[#181C25] border border-[#E8ECF2] dark:border-[#262C3A] p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-bold text-[17px] text-[#1E2430] dark:text-white">تطور الرصيد</span>
          <span className="text-[13px] text-[#7C8495] tabular-nums" dir="ltr">
            Δ {currency} {netDelta.toFixed(2)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div>
            <p className="text-xs text-[#7C8495]">الرصيد الافتتاحي</p>
            <p className="text-[15px] font-bold text-[#1E2430] dark:text-white tabular-nums" dir="ltr">
              {openingBalance < 0 ? '-' : ''}{currency} {Math.abs(openingBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#7C8495]">الرصيد النهائي</p>
            <p className="text-[15px] font-bold text-[#1E2430] dark:text-white tabular-nums" dir="ltr">
              {currentBalance < 0 ? '-' : ''}{currency} {Math.abs(currentBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="h-44 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={balanceSeries}>
              <defs>
                <linearGradient id="balFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F6EF7" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#4F6EF7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <Tooltip
                formatter={(v: number) => [`${currency} ${v.toFixed(2)}`, 'الرصيد']}
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Area type="monotone" dataKey="balance" stroke="#4F6EF7" strokeWidth={2.5} fill="url(#balFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl bg-[#F4F6FA] dark:bg-[#222734] p-3.5 flex items-center justify-between text-xs">
          <span className="text-[#7C8495]">مقارنة بالفترة السابقة:</span>
          <div className="space-y-0.5 text-left tabular-nums" dir="ltr">
            <p className="font-bold text-[#10B981]">+ {currency} {totalIncome.toFixed(2)}</p>
            <p className="font-bold text-[#F06458]">- {currency} {totalExpense.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Cash Flow Donut Card */}
      <div className="rounded-[24px] bg-white dark:bg-[#181C25] border border-[#E8ECF2] dark:border-[#262C3A] p-4 space-y-5">
        <div className="flex rounded-full bg-[#E4E7EE] dark:bg-[#252C3D] p-1">
          <button
            onClick={() => setCashFlowMode('expense')}
            className={`flex-1 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              cashFlowMode === 'expense'
                ? 'bg-white dark:bg-[#181C25] text-[#1E2430] dark:text-white shadow-sm'
                : 'text-[#647084]'
            }`}
          >
            - تدفق نقدي للخارج
          </button>
          <button
            onClick={() => setCashFlowMode('income')}
            className={`flex-1 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              cashFlowMode === 'income'
                ? 'bg-white dark:bg-[#181C25] text-[#1E2430] dark:text-white shadow-sm'
                : 'text-[#647084]'
            }`}
          >
            + تدفق نقدي للداخل
          </button>
        </div>

        <div className="relative h-56 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutData}
                innerRadius={68}
                outerRadius={88}
                paddingAngle={hasDonutData ? 2 : 0}
                dataKey="value"
                stroke="none"
              >
                {donutData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              {hasDonutData && (
                <Tooltip formatter={(v: number) => `${currency} ${v.toFixed(2)}`} />
              )}
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs text-[#7C8495]">جميع التصنيفات</span>
            <span className="text-lg font-extrabold text-[#1E2430] dark:text-white tabular-nums" dir="ltr">
              {currency} {donutTotal.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="flex justify-start">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#3A4151] text-white text-xs font-semibold">
            <Shapes className="w-4 h-4" />
            جميع التصنيفات
          </span>
        </div>

        <button
          onClick={onViewAllTx}
          className="w-full py-3 rounded-2xl border border-[#D8DEE9] dark:border-[#2C3344] text-[14px] font-bold text-[#1E2430] dark:text-white hover:bg-[#F4F6FA] dark:hover:bg-[#222734] transition-colors cursor-pointer"
        >
          عرض المعاملات
        </button>
      </div>
    </div>
  );
}
