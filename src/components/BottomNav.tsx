import { Home, ReceiptText, Plus, PieChart, User } from 'lucide-react';

export type TabKey = 'home' | 'transactions' | 'reports' | 'profile';

interface Props {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
  onAdd: () => void;
}

export function BottomNav({ activeTab, onChange, onAdd }: Props) {
  const itemClass = (tab: TabKey) =>
    `flex flex-col items-center justify-center gap-1.5 w-12 h-12 transition-colors cursor-pointer ${
      activeTab === tab
        ? 'text-[#1E2430] dark:text-white'
        : 'text-[#647084] dark:text-[#7E899E]'
    }`;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30">
      <div className="bg-white/95 dark:bg-[#181C25]/95 backdrop-blur-md rounded-t-[28px] shadow-[0_-6px_24px_rgba(30,36,48,0.06)] dark:shadow-[0_-6px_24px_rgba(0,0,0,0.35)] border-t border-[#E8ECF2] dark:border-[#262C3A] px-5 pt-2.5 pb-4 flex items-center justify-between">
        {/* Rightmost in RTL: Home */}
        <button className={itemClass('home')} onClick={() => onChange('home')} aria-label="الرئيسية">
          <Home className="w-6 h-6" strokeWidth={activeTab === 'home' ? 2.4 : 1.7} fill={activeTab === 'home' ? 'currentColor' : 'none'} />
          <span className={`h-1 rounded-full transition-all ${activeTab === 'home' ? 'w-3.5 bg-[#1E2430] dark:bg-white' : 'w-0 bg-transparent'}`} />
        </button>

        {/* Transactions */}
        <button className={itemClass('transactions')} onClick={() => onChange('transactions')} aria-label="المعاملات">
          <ReceiptText className="w-6 h-6" strokeWidth={activeTab === 'transactions' ? 2.4 : 1.7} fill={activeTab === 'transactions' ? 'currentColor' : 'none'} />
          <span className={`h-1 rounded-full transition-all ${activeTab === 'transactions' ? 'w-3.5 bg-[#1E2430] dark:bg-white' : 'w-0 bg-transparent'}`} />
        </button>

        {/* Center Add Button */}
        <button
          onClick={onAdd}
          aria-label="إضافة معاملة"
          className="w-14 h-14 rounded-2xl bg-[#E4E7EE] dark:bg-[#2A3142] hover:bg-[#D8DCE6] dark:hover:bg-[#353E52] active:scale-95 transition-all flex items-center justify-center text-[#1E2430] dark:text-white cursor-pointer"
        >
          <Plus className="w-7 h-7" strokeWidth={1.8} />
        </button>

        {/* Reports */}
        <button className={itemClass('reports')} onClick={() => onChange('reports')} aria-label="التقرير">
          <PieChart className="w-6 h-6" strokeWidth={activeTab === 'reports' ? 2.4 : 1.7} fill={activeTab === 'reports' ? 'currentColor' : 'none'} />
          <span className={`h-1 rounded-full transition-all ${activeTab === 'reports' ? 'w-3.5 bg-[#1E2430] dark:bg-white' : 'w-0 bg-transparent'}`} />
        </button>

        {/* Leftmost in RTL: Profile */}
        <button className={itemClass('profile')} onClick={() => onChange('profile')} aria-label="ملفي الشخصي">
          <User className="w-6 h-6" strokeWidth={activeTab === 'profile' ? 2.4 : 1.7} fill={activeTab === 'profile' ? 'currentColor' : 'none'} />
          <span className={`h-1 rounded-full transition-all ${activeTab === 'profile' ? 'w-3.5 bg-[#1E2430] dark:bg-white' : 'w-0 bg-transparent'}`} />
        </button>
      </div>
    </nav>
  );
}
