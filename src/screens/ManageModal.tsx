import { useState, useRef } from 'react';
import { ArrowRight, Trash2, Download, Upload, FileSpreadsheet, Moon, Sun } from 'lucide-react';
import {
  db, type Wallet, type Category, type Budget, type Goal, type Debt,
  type Template, type PlannedTx, type Transaction,
} from '../db';
import { type ProfileSection } from './ProfileScreen';
import { exportTransactionsCSV, exportJSONBackup, importJSONBackup, formatMoneyCompact } from '../utils';

interface Props {
  section: ProfileSection | 'budgets' | null;
  currency: string;
  userName: string;
  theme: 'light' | 'dark';
  wallets: Wallet[];
  categories: Category[];
  budgets: Budget[];
  goals: Goal[];
  debts: Debt[];
  templates: Template[];
  planned: PlannedTx[];
  transactions: Transaction[];
  onClose: () => void;
  onUpdateSetting: (key: string, value: string) => void;
}

const TITLES: Record<string, string> = {
  wallets: 'إدارة المحافظ والبطاقات',
  budgets: 'إدارة الميزانيات',
  goals: 'إدارة الأهداف',
  debts: 'إدارة الديون',
  categories: 'إدارة الفئات',
  planned: 'المعاملات المخططة والتقسيط',
  templates: 'إدارة القوالب',
  tags: 'إدارة الوسوم',
  backup: 'النسخ الاحتياطي والاستعادة',
  settings: 'الإعدادات',
};

export function ManageModal({
  section, currency, userName, theme,
  wallets, categories, budgets, goals, debts, templates, planned, transactions,
  onClose, onUpdateSetting,
}: Props) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [subType, setSubType] = useState('expense');
  const [statusMsg, setStatusMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  if (!section) return null;

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const resetForm = () => {
    setName('');
    setAmount('');
  };

  const uniqueTags = Array.from(
    new Set(transactions.flatMap((t) => t.tags || []))
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-black/30 backdrop-blur-[2px]">
      <div className="w-full max-w-[440px] h-full bg-[#F4F6FA] dark:bg-[#0F1218] flex flex-col">
        {/* Header */}
        <div className="px-5 pt-5 pb-4 flex items-center gap-3 border-b border-[#E6EAF2] dark:border-[#242B3A]">
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#E4E7EE] dark:bg-[#222734] flex items-center justify-center text-[#1E2430] dark:text-white cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <h2 className="text-[19px] font-bold text-[#1E2430] dark:text-white">{TITLES[section]}</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {statusMsg && (
            <div className="rounded-2xl bg-[#4F6EF7]/10 text-[#4F6EF7] text-xs font-bold py-2.5 px-4 text-center">
              {statusMsg}
            </div>
          )}

          {/* WALLETS */}
          {section === 'wallets' && (
            <>
              <div className="rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4 space-y-3">
                <p className="text-sm font-bold text-[#1E2430] dark:text-white">إضافة محفظة جديدة</p>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم المحفظة" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="الرصيد الابتدائي" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <button
                  onClick={async () => {
                    if (!name.trim()) return;
                    await db.wallets.add({
                      name: name.trim(),
                      type: 'cash',
                      balance: parseFloat(amount) || 0,
                      currency,
                      gradientFrom: '#4F6EF7',
                      gradientTo: '#6B4CE6',
                      softBg: '#E8ECFE',
                      accentColor: '#4F6EF7',
                      icon: 'wallet',
                      createdAt: Date.now(),
                    });
                    resetForm();
                    notify('تمت إضافة المحفظة ✓');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#2F3643] text-white text-sm font-bold cursor-pointer"
                >
                  إضافة
                </button>
              </div>
              <div className="space-y-2.5">
                {wallets.map((w) => (
                  <div key={w.id} className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4">
                    <div>
                      <p className="font-bold text-sm text-[#1E2430] dark:text-white">{w.name}</p>
                      <p className="text-xs text-[#7C8495] tabular-nums" dir="ltr">{formatMoneyCompact(w.balance, w.currency || currency)}</p>
                    </div>
                    <button onClick={() => w.id && db.wallets.delete(w.id)} className="text-[#F06458] p-2 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* BUDGETS */}
          {section === 'budgets' && (
            <>
              <div className="rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4 space-y-3">
                <p className="text-sm font-bold text-[#1E2430] dark:text-white">إنشاء ميزانية</p>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم الميزانية (مثال: الطعام)" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="الحد الشهري" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <button
                  onClick={async () => {
                    if (!name.trim() || !parseFloat(amount)) return;
                    await db.budgets.add({ name: name.trim(), limitAmount: parseFloat(amount), period: 'monthly', createdAt: Date.now() });
                    resetForm();
                    notify('تمت إضافة الميزانية ✓');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#2F3643] text-white text-sm font-bold cursor-pointer"
                >
                  حفظ الميزانية
                </button>
              </div>
              {budgets.map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4">
                  <div>
                    <p className="font-bold text-sm dark:text-white">{b.name}</p>
                    <p className="text-xs text-[#7C8495]">{b.limitAmount} {currency} / شهرياً</p>
                  </div>
                  <button onClick={() => b.id && db.budgets.delete(b.id)} className="text-[#F06458] p-2 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </>
          )}

          {/* GOALS */}
          {section === 'goals' && (
            <>
              <div className="rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4 space-y-3">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم الهدف (مثال: شراء سيارة)" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="المبلغ المستهدف" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <button
                  onClick={async () => {
                    if (!name.trim() || !parseFloat(amount)) return;
                    await db.goals.add({ name: name.trim(), targetAmount: parseFloat(amount), currentAmount: 0, color: '#4F6EF7', createdAt: Date.now() });
                    resetForm();
                    notify('تمت إضافة الهدف ✓');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#2F3643] text-white text-sm font-bold cursor-pointer"
                >
                  إضافة هدف
                </button>
              </div>
              {goals.map((g) => (
                <div key={g.id} className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4">
                  <div>
                    <p className="font-bold text-sm dark:text-white">{g.name}</p>
                    <p className="text-xs text-[#7C8495]">{g.currentAmount} / {g.targetAmount} {currency}</p>
                  </div>
                  <button onClick={() => g.id && db.goals.delete(g.id)} className="text-[#F06458] p-2 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </>
          )}

          {/* DEBTS */}
          {section === 'debts' && (
            <>
              <div className="rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4 space-y-3">
                <select value={subType} onChange={(e) => setSubType(e.target.value)} className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white">
                  <option value="payable">دَين عليك (مستحق الدفع)</option>
                  <option value="receivable">دَين لك (مستحق القبض)</option>
                </select>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم الشخص / الجهة" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="المبلغ" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <button
                  onClick={async () => {
                    if (!name.trim() || !parseFloat(amount)) return;
                    await db.debts.add({ person: name.trim(), type: subType as 'payable' | 'receivable', amount: parseFloat(amount), paidAmount: 0, createdAt: Date.now() });
                    resetForm();
                    notify('تمت إضافة الدَين ✓');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#2F3643] text-white text-sm font-bold cursor-pointer"
                >
                  إضافة دَين
                </button>
              </div>
              {debts.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4">
                  <div>
                    <p className="font-bold text-sm dark:text-white">{d.person}</p>
                    <p className="text-xs text-[#7C8495]">{d.type === 'payable' ? 'دَين عليك' : 'دَين لك'} — {d.amount} {currency}</p>
                  </div>
                  <button onClick={() => d.id && db.debts.delete(d.id)} className="text-[#F06458] p-2 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </>
          )}

          {/* CATEGORIES */}
          {section === 'categories' && (
            <>
              <div className="rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4 space-y-3">
                <select value={subType} onChange={(e) => setSubType(e.target.value)} className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white">
                  <option value="expense">مصروف</option>
                  <option value="income">دخل</option>
                </select>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم الفئة" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <button
                  onClick={async () => {
                    if (!name.trim()) return;
                    await db.categories.add({
                      name: name.trim(),
                      type: subType as 'expense' | 'income',
                      icon: 'tag',
                      color: subType === 'income' ? '#10B981' : '#4F6EF7',
                      bgColor: subType === 'income' ? '#E0F7EE' : '#E6EBFE',
                    });
                    resetForm();
                    notify('تمت إضافة الفئة ✓');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#2F3643] text-white text-sm font-bold cursor-pointer"
                >
                  إضافة فئة
                </button>
              </div>
              {categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-3.5">
                  <div>
                    <p className="font-bold text-sm dark:text-white">{c.name}</p>
                    <p className="text-xs text-[#7C8495]">{c.type === 'expense' ? 'مصروف' : 'دخل'}</p>
                  </div>
                  <button onClick={() => c.id && db.categories.delete(c.id)} className="text-[#F06458] p-2 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </>
          )}

          {/* PLANNED / INSTALLMENTS */}
          {section === 'planned' && (
            <>
              <div className="rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4 space-y-3">
                <p className="text-sm font-bold dark:text-white">إضافة معاملة مخططة / قسط</p>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="الوصف (مثال: إيجار، قسط هاتف)" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="المبلغ" className="w-full h-11 px-3 rounded-xl bg-[#F4F6FA] dark:bg-[#222734] text-sm dark:text-white" />
                <button
                  onClick={async () => {
                    if (!name.trim() || !parseFloat(amount)) return;
                    await db.planned.add({
                      title: name.trim(),
                      amount: parseFloat(amount),
                      type: 'expense',
                      walletId: wallets[0]?.id || 1,
                      frequency: 'monthly',
                      nextDate: new Date().toISOString().slice(0, 10),
                      isInstallment: true,
                      paidCount: 0,
                      totalCount: 12,
                    });
                    resetForm();
                    notify('تمت إضافة المعاملة المخططة ✓');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#2F3643] text-white text-sm font-bold cursor-pointer"
                >
                  حفظ
                </button>
              </div>
              {planned.length === 0 ? (
                <p className="text-center text-sm text-[#7C8495]">لا توجد معاملات مخططة.</p>
              ) : planned.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4">
                  <div>
                    <p className="font-bold text-sm dark:text-white">{p.title}</p>
                    <p className="text-xs text-[#7C8495]">{p.amount} {currency} • شهرياً</p>
                  </div>
                  <button onClick={() => p.id && db.planned.delete(p.id)} className="text-[#F06458] p-2 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </>
          )}

          {/* TEMPLATES */}
          {section === 'templates' && (
            <div className="space-y-2.5">
              {templates.length === 0 ? (
                <p className="text-center text-sm text-[#7C8495] py-10">لا توجد قوالب محفوظة. يمكنك حفظ أي معاملة كقالب من شاشة الإضافة.</p>
              ) : templates.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4">
                  <div>
                    <p className="font-bold text-sm dark:text-white">{t.title}</p>
                    <p className="text-xs text-[#7C8495]">{t.amount} {currency}</p>
                  </div>
                  <button onClick={() => t.id && db.templates.delete(t.id)} className="text-[#F06458] p-2 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}

          {/* TAGS */}
          {section === 'tags' && (
            <div className="flex flex-wrap gap-2">
              {uniqueTags.length === 0 ? (
                <p className="w-full text-center text-sm text-[#7C8495] py-10">لا توجد وسوم بعد.</p>
              ) : uniqueTags.map((tag) => (
                <span key={tag} className="px-4 py-2 rounded-full bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] text-sm font-semibold text-[#4F6EF7]">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* BACKUP & EXPORT */}
          {section === 'backup' && (
            <div className="space-y-3">
              <button
                onClick={async () => { await exportJSONBackup(); notify('تم تحميل النسخة الاحتياطية JSON ✓'); }}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-[#2F3643] text-white font-bold text-sm cursor-pointer"
              >
                <Download className="w-5 h-5" /> تصدير نسخة احتياطية (JSON)
              </button>

              <button
                onClick={() => fileRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] text-[#1E2430] dark:text-white font-bold text-sm cursor-pointer"
              >
                <Upload className="w-5 h-5" /> استعادة من ملف (JSON)
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const ok = await importJSONBackup(file);
                  notify(ok ? 'تمت استعادة البيانات بنجاح ✓' : 'ملف غير صالح');
                }}
              />

              <button
                onClick={() => { exportTransactionsCSV(transactions, currency); notify('تم تصدير CSV بنجاح ✓'); }}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-[#10B981]/10 text-[#059669] dark:text-[#34D399] font-bold text-sm cursor-pointer"
              >
                <FileSpreadsheet className="w-5 h-5" /> تصدير المعاملات إلى CSV (Excel)
              </button>
            </div>
          )}

          {/* SETTINGS */}
          {section === 'settings' && (
            <div className="space-y-4">
              <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4">
                <span className="block text-xs text-[#7C8495] mb-1">اسم المستخدم</span>
                <input
                  type="text"
                  defaultValue={userName}
                  onBlur={(e) => onUpdateSetting('userName', e.target.value || 'Obada')}
                  className="w-full bg-transparent font-bold text-sm text-[#1E2430] dark:text-white focus:outline-none"
                />
              </label>
              <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4">
                <span className="block text-xs text-[#7C8495] mb-1">العملة الافتراضية</span>
                <input
                  type="text"
                  defaultValue={currency}
                  onBlur={(e) => onUpdateSetting('currency', e.target.value || 'دج')}
                  className="w-full bg-transparent font-bold text-sm text-[#1E2430] dark:text-white focus:outline-none"
                />
              </label>
              <button
                onClick={() => onUpdateSetting('theme', theme === 'dark' ? 'light' : 'dark')}
                className="w-full flex items-center justify-between rounded-2xl bg-white dark:bg-[#181C25] border border-[#E4E8F0] dark:border-[#2A3142] p-4 cursor-pointer"
              >
                <span className="font-bold text-sm text-[#1E2430] dark:text-white">المظهر ({theme === 'dark' ? 'داكن' : 'فاتح'})</span>
                {theme === 'dark' ? <Moon className="w-5 h-5 text-[#4F6EF7]" /> : <Sun className="w-5 h-5 text-[#F59E0B]" />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
