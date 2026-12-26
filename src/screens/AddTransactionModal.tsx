import { useState, useEffect } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { db, type Wallet, type Category, type Transaction, type TxType } from '../db';
import { formatMoneyCompact } from '../utils';
import { WalletIcon } from '../components/Icons';

interface Props {
  open: boolean;
  editingTx: Transaction | null;
  currency: string;
  wallets: Wallet[];
  categories: Category[];
  defaultWalletId?: number;
  onClose: () => void;
}

export function AddTransactionModal({
  open, editingTx, currency, wallets, categories, defaultWalletId, onClose,
}: Props) {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const [type, setType] = useState<TxType>('expense');
  const [date, setDate] = useState(todayStr);
  const [time, setTime] = useState(timeStr);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const [walletId, setWalletId] = useState<number>(defaultWalletId || wallets[0]?.id || 1);
  const [toWalletId, setToWalletId] = useState<number>(wallets[1]?.id || wallets[0]?.id || 1);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingTx) {
      setType(editingTx.type);
      setDate(editingTx.date);
      setTime(editingTx.time);
      setTitle(editingTx.title);
      setCategoryId(editingTx.categoryId);
      setWalletId(editingTx.walletId);
      setToWalletId(editingTx.toWalletId || wallets[1]?.id || wallets[0]?.id || 1);
      setAmount(String(editingTx.amount));
      setNotes(editingTx.notes || '');
      setTagsText((editingTx.tags || []).map((t) => `#${t}`).join(', '));
    } else {
      setType('expense');
      setDate(todayStr);
      setTime(timeStr);
      setTitle('');
      setCategoryId(undefined);
      setWalletId(defaultWalletId || wallets[0]?.id || 1);
      setToWalletId(wallets[1]?.id || wallets[0]?.id || 1);
      setAmount('');
      setNotes('');
      setTagsText('');
    }
    setSavedNotice('');
  }, [open, editingTx, wallets, defaultWalletId]);

  if (!open) return null;

  const parseTags = () =>
    tagsText
      .split(/[,،\s]+/)
      .map((s) => s.replace(/^#/, '').trim())
      .filter(Boolean);

  const applyBalanceDelta = async (tx: Omit<Transaction, 'id' | 'createdAt'>, sign: 1 | -1) => {
    const w = await db.wallets.get(tx.walletId);
    if (w && w.id !== undefined) {
      let delta = 0;
      if (tx.type === 'expense') delta = -tx.amount * sign;
      else if (tx.type === 'income') delta = tx.amount * sign;
      else if (tx.type === 'transfer') delta = -tx.amount * sign;
      await db.wallets.update(w.id, { balance: w.balance + delta });
    }
    if (tx.type === 'transfer' && tx.toWalletId) {
      const tw = await db.wallets.get(tx.toWalletId);
      if (tw && tw.id !== undefined) {
        await db.wallets.update(tw.id, { balance: tw.balance + tx.amount * sign });
      }
    }
  };

  const handleSave = async () => {
    const num = parseFloat(amount);
    if (!num || num <= 0) {
      setSavedNotice('يرجى إدخال مبلغ صحيح');
      return;
    }
    const payload = {
      title: title.trim() || (type === 'transfer' ? 'تحويل' : 'معاملة'),
      amount: num,
      type,
      categoryId: type === 'transfer' ? undefined : categoryId,
      walletId,
      toWalletId: type === 'transfer' ? toWalletId : undefined,
      date,
      time,
      notes: notes.trim(),
      tags: parseTags(),
    };

    if (editingTx && editingTx.id !== undefined) {
      await applyBalanceDelta(editingTx, -1);
      await db.transactions.update(editingTx.id, payload);
      await applyBalanceDelta(payload, 1);
    } else {
      await db.transactions.add({ ...payload, createdAt: Date.now() });
      await applyBalanceDelta(payload, 1);
    }
    onClose();
  };

  const handleDelete = async () => {
    if (!editingTx || editingTx.id === undefined) return;
    await applyBalanceDelta(editingTx, -1);
    await db.transactions.delete(editingTx.id);
    onClose();
  };

  const handleSaveTemplate = async () => {
    const num = parseFloat(amount) || 0;
    await db.templates.add({
      title: title.trim() || 'قالب جديد',
      amount: num,
      type,
      categoryId,
      walletId,
      notes: notes.trim(),
      tags: parseTags(),
    });
    setSavedNotice('تم حفظ القالب بنجاح ✓');
    setTimeout(() => setSavedNotice(''), 2000);
  };

  const filteredCats = categories.filter((c) => c.type === (type === 'income' ? 'income' : 'expense'));

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-black/30 backdrop-blur-[2px]">
      <div className="w-full max-w-[440px] h-full bg-[#F4F6FA] dark:bg-[#0F1218] flex flex-col">
        {/* Header */}
        <div className="px-5 pt-5 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              aria-label="رجوع"
              className="w-10 h-10 rounded-full bg-[#E4E7EE] dark:bg-[#222734] flex items-center justify-center text-[#1E2430] dark:text-white cursor-pointer"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <h2 className="text-[20px] font-bold text-[#1E2430] dark:text-white">
              {editingTx ? 'تعديل معاملة' : 'إضافة معاملة'}
            </h2>
          </div>
          {editingTx && (
            <button
              onClick={handleDelete}
              aria-label="حذف"
              className="p-2.5 rounded-full text-[#F06458] hover:bg-[#F06458]/10 cursor-pointer"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Scrollable Form */}
        <div className="flex-1 overflow-y-auto px-5 pb-28 space-y-3.5">
          {/* Type Switcher */}
          <div className="flex rounded-full bg-[#E4E7EE] dark:bg-[#1E2433] p-1">
            {([
              ['expense', 'مصروف'],
              ['income', 'دخل'],
              ['transfer', 'تحويل'],
            ] as const).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setType(k)}
                className={`flex-1 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  type === k
                    ? 'bg-white dark:bg-[#2F3643] text-[#1E2430] dark:text-white shadow-sm'
                    : 'text-[#647084]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Date & Time Row */}
          <div className="grid grid-cols-2 gap-3">
            <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] px-4 py-2.5">
              <span className="block text-[11px] text-[#7C8495] mb-0.5">التاريخ</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent text-[14px] font-bold text-[#1E2430] dark:text-white focus:outline-none"
              />
            </label>
            <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] px-4 py-2.5">
              <span className="block text-[11px] text-[#7C8495] mb-0.5">الوقت</span>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-transparent text-[14px] font-bold text-[#1E2430] dark:text-white focus:outline-none"
              />
            </label>
          </div>

          {/* Name */}
          <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] px-4 py-3">
            <span className="block text-[11px] text-[#7C8495] mb-1">الاسم</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="معاملاتي"
              className="w-full bg-transparent text-[15px] font-semibold text-[#1E2430] dark:text-white placeholder:text-[#9AA3B2] focus:outline-none"
            />
          </label>

          {/* Category */}
          {type !== 'transfer' && (
            <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] px-4 py-3">
              <span className="block text-[11px] text-[#7C8495] mb-1">الفئة</span>
              <select
                value={categoryId ?? ''}
                onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full bg-transparent text-[15px] font-semibold text-[#1E2430] dark:text-white focus:outline-none"
              >
                <option value="">حدد فئة</option>
                {filteredCats.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
          )}

          {/* Wallet Horizontal Picker */}
          <div className="space-y-2">
            <span className="block text-[12px] text-[#7C8495] font-medium">
              {type === 'transfer' ? 'من المحفظة' : 'المحفظة'}
            </span>
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-5 px-5">
              {wallets.map((w) => {
                const selected = w.id === walletId;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => w.id !== undefined && setWalletId(w.id)}
                    className="shrink-0 min-w-[146px] rounded-2xl p-3 flex items-center gap-2.5 transition-all cursor-pointer"
                    style={
                      selected
                        ? {
                            background: `linear-gradient(135deg, ${w.gradientFrom}, ${w.gradientTo})`,
                            color: '#fff',
                          }
                        : {
                            backgroundColor: w.softBg,
                            color: '#1E2430',
                          }
                    }
                  >
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: selected ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.65)',
                        color: selected ? '#fff' : w.accentColor,
                      }}
                    >
                      <WalletIcon name={w.icon} className="w-4 h-4" />
                    </span>
                    <div className="text-right">
                      <p className="text-[13px] font-bold leading-tight">{w.name}</p>
                      <p className={`text-[11px] font-semibold tabular-nums ${selected ? 'text-white/90' : 'text-[#647084]'}`} dir="ltr">
                        {formatMoneyCompact(w.balance, w.currency || currency)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {type === 'transfer' && (
            <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] px-4 py-3">
              <span className="block text-[11px] text-[#7C8495] mb-1">إلى المحفظة</span>
              <select
                value={toWalletId}
                onChange={(e) => setToWalletId(Number(e.target.value))}
                className="w-full bg-transparent text-[15px] font-semibold text-[#1E2430] dark:text-white focus:outline-none"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </label>
          )}

          {/* Amount */}
          <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] px-4 py-3">
            <span className="block text-[11px] text-[#7C8495] mb-1">المبلغ ({currency})</span>
            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              dir="ltr"
              className="w-full text-right bg-transparent text-[20px] font-extrabold text-[#1E2430] dark:text-white placeholder:text-[#9AA3B2] tabular-nums focus:outline-none"
            />
          </label>

          {/* Notes */}
          <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] px-4 py-3">
            <span className="block text-[11px] text-[#7C8495] mb-1">ملاحظات أخرى</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أدخل ملاحظاتك الإضافية هنا"
              className="w-full bg-transparent text-[14px] text-[#1E2430] dark:text-white placeholder:text-[#9AA3B2] focus:outline-none resize-none"
            />
          </label>

          {/* Tags */}
          <label className="block rounded-2xl bg-white dark:bg-[#181C25] border border-[#DCE2EC] dark:border-[#2A3142] px-4 py-3">
            <span className="block text-[11px] text-[#7C8495] mb-1">الوسوم</span>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="مثال: #ادخار، #سفر"
              className="w-full bg-transparent text-[14px] text-[#1E2430] dark:text-white placeholder:text-[#9AA3B2] focus:outline-none"
            />
          </label>

          {/* Additional Options */}
          <div className="pt-1 space-y-2">
            <span className="block text-[12px] text-[#7C8495]">خيارات إضافية</span>
            <button
              type="button"
              onClick={handleSaveTemplate}
              className="w-full py-3.5 rounded-2xl bg-[#E4E7EE] dark:bg-[#222734] hover:bg-[#D8DCE6] dark:hover:bg-[#2B3140] text-[14px] font-bold text-[#1E2430] dark:text-white transition-colors cursor-pointer"
            >
              حفظ كنموذج
            </button>
          </div>

          {savedNotice && (
            <p className="text-center text-xs font-bold text-[#4F6EF7]">{savedNotice}</p>
          )}
        </div>

        {/* Sticky Bottom Save Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#F4F6FA] via-[#F4F6FA] dark:from-[#0F1218] dark:via-[#0F1218] to-transparent">
          <button
            onClick={handleSave}
            className="w-full py-4 rounded-full bg-[#2F3643] dark:bg-[#4F6EF7] hover:bg-[#252B36] text-white text-[15px] font-bold shadow-lg active:scale-[0.99] transition-all cursor-pointer"
          >
            حفظ
          </button>
        </div>
      </div>
    </div>
  );
}
