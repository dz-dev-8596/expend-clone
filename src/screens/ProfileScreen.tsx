import {
  Plus, Target, FileText, Shapes, Clock, FileSpreadsheet,
  Tag, Upload, Settings,
} from 'lucide-react';
import { type Wallet, type Goal, type Debt } from '../db';
import { formatMoneyCompact } from '../utils';
import { WalletIcon } from '../components/Icons';

export type ProfileSection =
  | 'wallets' | 'goals' | 'debts'
  | 'categories' | 'planned' | 'templates'
  | 'tags' | 'backup' | 'settings';

interface Props {
  currency: string;
  wallets: Wallet[];
  goals: Goal[];
  debts: Debt[];
  onOpenSection: (section: ProfileSection) => void;
}

export function ProfileScreen({ currency, wallets, goals, debts, onOpenSection }: Props) {
  const prefs: { key: ProfileSection; title: string; subtitle: string; icon: React.ReactNode }[] = [
    { key: 'categories', title: 'إدارة الفئات', subtitle: 'إنشاء وتعديل الفئات', icon: <Shapes className="w-5 h-5" /> },
    { key: 'planned', title: 'إدارة المعاملات المخططة', subtitle: 'إنشاء المعاملات المخططة وتعديلها', icon: <Clock className="w-5 h-5" /> },
    { key: 'templates', title: 'إدارة القوالب', subtitle: 'إنشاء وتعديل قوالب المعاملات', icon: <FileSpreadsheet className="w-5 h-5" /> },
    { key: 'tags', title: 'إدارة الوسوم', subtitle: 'جمّع معاملاتك وحساباتك وأكثر باستخدام الوسوم', icon: <Tag className="w-5 h-5" /> },
    { key: 'backup', title: 'النسخ الاحتياطي والاستعادة', subtitle: 'إنشاء أو استعادة نسخة احتياطية من البيانات الخاصة بك', icon: <Upload className="w-5 h-5" /> },
    { key: 'settings', title: 'الإعدادات', subtitle: 'الاسم، السمات، العملة والمحفظة الافتراضية..', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="px-5 pt-5 pb-28 space-y-6">
      <h1 className="text-[22px] font-bold text-[#1E2430] dark:text-white">ملفي الشخصي</h1>

      {/* Wallets Horizontal Scroll */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold text-[#1E2430] dark:text-white">البطاقات والمحفظة</h2>
          <button
            onClick={() => onOpenSection('wallets')}
            className="text-[13px] font-medium px-4 py-1.5 rounded-full border border-[#D8DEE9] dark:border-[#2D3546] text-[#4A5365] dark:text-slate-300 hover:bg-white dark:hover:bg-[#181C25] transition-colors cursor-pointer"
          >
            عرض الكل
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-5 px-5">
          {wallets.map((w) => (
            <button
              key={w.id}
              onClick={() => onOpenSection('wallets')}
              className="w-[152px] h-[168px] shrink-0 rounded-[24px] p-4 flex flex-col justify-between text-right text-white shadow-md cursor-pointer active:scale-[0.98] transition-transform"
              style={{
                background: `linear-gradient(145deg, ${w.gradientFrom}, ${w.gradientTo})`,
              }}
            >
              <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
                <WalletIcon name={w.icon} className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-[14px] font-semibold text-white/95 truncate">{w.name}</p>
                <p className="text-[15px] font-extrabold tabular-nums" dir="ltr">
                  {formatMoneyCompact(w.balance, w.currency || currency)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Goals */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold text-[#1E2430] dark:text-white">الأهداف</h2>
          {goals.length > 0 && (
            <button onClick={() => onOpenSection('goals')} className="text-xs font-semibold text-[#4F6EF7] cursor-pointer">
              إدارة
            </button>
          )}
        </div>
        {goals.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#CBD2DF] dark:border-[#2F374A] bg-white/50 dark:bg-[#181C25]/50 py-8 px-6 flex flex-col items-center gap-3 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#EEF2FF] dark:bg-[#232A45] flex items-center justify-center text-[#4F6EF7]">
              <Target className="w-9 h-9" strokeWidth={1.7} />
            </div>
            <p className="text-[14px] text-[#7C8495]">لم تضف أي أهداف.</p>
            <button
              onClick={() => onOpenSection('goals')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#E8ECF3] dark:bg-[#252C3D] text-[14px] font-semibold text-[#1E2430] dark:text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" /> إضافة هدف
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {goals.map((g) => {
              const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
              return (
                <button
                  key={g.id}
                  onClick={() => onOpenSection('goals')}
                  className="w-full text-right rounded-2xl bg-white dark:bg-[#181C25] border border-[#E8ECF2] dark:border-[#262C3A] p-4 cursor-pointer"
                >
                  <div className="flex justify-between mb-2">
                    <span className="font-bold text-sm text-[#1E2430] dark:text-white">{g.name}</span>
                    <span className="text-xs font-semibold text-[#4F6EF7]">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EEF1F6] dark:bg-[#252C3D] overflow-hidden">
                    <div className="h-full rounded-full bg-[#4F6EF7]" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Debts */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold text-[#1E2430] dark:text-white">الديون</h2>
          {debts.length > 0 && (
            <button onClick={() => onOpenSection('debts')} className="text-xs font-semibold text-[#4F6EF7] cursor-pointer">
              إدارة
            </button>
          )}
        </div>
        {debts.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#CBD2DF] dark:border-[#2F374A] bg-white/50 dark:bg-[#181C25]/50 py-8 px-6 flex flex-col items-center gap-3 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#EEF2FF] dark:bg-[#232A45] flex items-center justify-center text-[#4F6EF7]">
              <FileText className="w-9 h-9" strokeWidth={1.7} />
            </div>
            <p className="text-[14px] text-[#7C8495]">لم تضف أي ديون حتى الآن.</p>
            <button
              onClick={() => onOpenSection('debts')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#E8ECF3] dark:bg-[#252C3D] text-[14px] font-semibold text-[#1E2430] dark:text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" /> إضافة دَين
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {debts.map((d) => (
              <button
                key={d.id}
                onClick={() => onOpenSection('debts')}
                className="w-full flex items-center justify-between rounded-2xl bg-white dark:bg-[#181C25] border border-[#E8ECF2] dark:border-[#262C3A] p-4 cursor-pointer"
              >
                <div className="text-right">
                  <p className="font-bold text-sm text-[#1E2430] dark:text-white">{d.person}</p>
                  <p className="text-xs text-[#7C8495]">{d.type === 'payable' ? 'دَين عليك' : 'دَين لك'}</p>
                </div>
                <span className={`font-bold text-sm tabular-nums ${d.type === 'payable' ? 'text-[#F06458]' : 'text-[#10B981]'}`} dir="ltr">
                  {currency} {(d.amount - d.paidAmount).toFixed(2)}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Preferences */}
      <section className="space-y-2">
        <h2 className="text-[19px] font-bold text-[#1E2430] dark:text-white mb-2">التفضيلات</h2>
        <div className="divide-y divide-[#E6EAF2] dark:divide-[#262C3A]">
          {prefs.map((p) => (
            <button
              key={p.key}
              onClick={() => onOpenSection(p.key)}
              className="w-full flex items-center gap-4 py-4 text-right hover:bg-white/60 dark:hover:bg-[#181C25]/60 rounded-xl px-2 -mx-2 transition-colors cursor-pointer"
            >
              <span className="text-[#1E2430] dark:text-white shrink-0">{p.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[15px] text-[#1E2430] dark:text-white">{p.title}</p>
                <p className="text-[12.5px] text-[#7C8495] dark:text-slate-400 truncate">{p.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
