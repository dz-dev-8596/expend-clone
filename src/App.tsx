import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, seedDatabaseIfEmpty, type Transaction } from './db';
import { BottomNav, type TabKey } from './components/BottomNav';
import { HomeScreen } from './screens/HomeScreen';
import { TransactionsScreen } from './screens/TransactionsScreen';
import { ReportsScreen } from './screens/ReportsScreen';
import { ProfileScreen, type ProfileSection } from './screens/ProfileScreen';
import { AddTransactionModal } from './screens/AddTransactionModal';
import { ManageModal } from './screens/ManageModal';

export default function App() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [addOpen, setAddOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [manageSection, setManageSection] = useState<ProfileSection | 'budgets' | null>(null);

  useEffect(() => {
    seedDatabaseIfEmpty().then(() => setReady(true));
  }, []);

  const wallets = useLiveQuery(() => db.wallets.toArray(), []) || [];
  const categories = useLiveQuery(() => db.categories.toArray(), []) || [];
  const transactions = useLiveQuery(() => db.transactions.toArray(), []) || [];
  const budgets = useLiveQuery(() => db.budgets.toArray(), []) || [];
  const goals = useLiveQuery(() => db.goals.toArray(), []) || [];
  const debts = useLiveQuery(() => db.debts.toArray(), []) || [];
  const templates = useLiveQuery(() => db.templates.toArray(), []) || [];
  const planned = useLiveQuery(() => db.planned.toArray(), []) || [];
  const settingsArr = useLiveQuery(() => db.settings.toArray(), []) || [];

  const settings = Object.fromEntries(settingsArr.map((s) => [s.key, s.value]));
  const userName = settings.userName || 'Obada';
  const currency = settings.currency || 'دج';
  const theme = (settings.theme as 'light' | 'dark') || 'light';
  const hideBalance = settings.hideBalance === 'true';
  const defaultWalletId = settings.defaultWalletId ? Number(settings.defaultWalletId) : wallets[0]?.id;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const updateSetting = async (key: string, value: string) => {
    await db.settings.put({ key, value });
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6FA] dark:bg-[#0F1218] text-[#4F6EF7] font-bold">
        جاري التحميل...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E8ECF3] dark:bg-[#090B10] flex justify-center">
      <div className="relative w-full max-w-[440px] min-h-screen bg-[#F4F6FA] dark:bg-[#0F1218] shadow-xl overflow-x-hidden">
        {activeTab === 'home' && (
          <HomeScreen
            userName={userName}
            currency={currency}
            hideBalance={hideBalance}
            onToggleHide={() => updateSetting('hideBalance', hideBalance ? 'false' : 'true')}
            wallets={wallets}
            categories={categories}
            transactions={transactions}
            budgets={budgets}
            onViewAllTx={() => setActiveTab('transactions')}
            onAddBudget={() => setManageSection('budgets')}
            onEditTx={(tx) => { setEditingTx(tx); setAddOpen(true); }}
          />
        )}

        {activeTab === 'transactions' && (
          <TransactionsScreen
            currency={currency}
            wallets={wallets}
            categories={categories}
            transactions={transactions}
            onEditTx={(tx) => { setEditingTx(tx); setAddOpen(true); }}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsScreen
            currency={currency}
            wallets={wallets}
            categories={categories}
            transactions={transactions}
            onViewAllTx={() => setActiveTab('transactions')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileScreen
            currency={currency}
            wallets={wallets}
            goals={goals}
            debts={debts}
            onOpenSection={(sec) => setManageSection(sec)}
          />
        )}

        <BottomNav
          activeTab={activeTab}
          onChange={setActiveTab}
          onAdd={() => { setEditingTx(null); setAddOpen(true); }}
        />

        <AddTransactionModal
          open={addOpen}
          editingTx={editingTx}
          currency={currency}
          wallets={wallets}
          categories={categories}
          defaultWalletId={defaultWalletId}
          onClose={() => { setAddOpen(false); setEditingTx(null); }}
        />

        <ManageModal
          section={manageSection}
          currency={currency}
          userName={userName}
          theme={theme}
          wallets={wallets}
          categories={categories}
          budgets={budgets}
          goals={goals}
          debts={debts}
          templates={templates}
          planned={planned}
          transactions={transactions}
          onClose={() => setManageSection(null)}
          onUpdateSetting={updateSetting}
        />
      </div>
    </div>
  );
}
