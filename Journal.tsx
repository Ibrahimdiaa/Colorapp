import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, X, BookOpen, PlusCircle, MinusCircle } from 'lucide-react';
import { JournalEntry } from '../types';
import { journalDB } from '../db';
import { ConfirmDialog } from './ConfirmDialog';

const accountsList = [
  'الصندوق', 'البنك', 'المدينون', 'الدائنون', 'المبيعات', 'المشتريات',
  'مصروفات إيجار', 'مصروفات رواتب', 'مصروفات كهرباء', 'مصروفات نقل',
  'مصروفات تسويق', 'مصروفات صيانة', 'رأس المال', 'المخزون',
  'أرباح محتجزة', 'ضريبة القيمة المضافة', 'إيرادات أخرى', 'مصروفات أخرى'
];

export function Journal() {
  const [entries, setEntries] = useState<JournalEntry[]>(journalDB.getAll());
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    entries: [
      { account: '', debit: 0, credit: 0 },
      { account: '', debit: 0, credit: 0 },
    ]
  });

  const refresh = () => setEntries(journalDB.getAll());

  const addEntry = () => setForm({ ...form, entries: [...form.entries, { account: '', debit: 0, credit: 0 }] });
  const removeEntry = (idx: number) => { if (form.entries.length > 2) setForm({ ...form, entries: form.entries.filter((_, i) => i !== idx) }); };
  const updateEntry = (idx: number, field: string, value: string | number) => {
    const entries = [...form.entries];
    entries[idx] = { ...entries[idx], [field]: field === 'account' ? value : Number(value) };
    setForm({ ...form, entries });
  };

  const totalDebit = form.entries.reduce((s, e) => s + e.debit, 0);
  const totalCredit = form.entries.reduce((s, e) => s + e.credit, 0);
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;

  const handleSave = () => {
    if (!form.description.trim() || !isBalanced) return;
    journalDB.add(form);
    refresh();
    setShowModal(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      journalDB.delete(deleteTarget.id);
      refresh();
      setDeleteTarget(null);
    }
  };

  const openAdd = () => {
    setForm({ date: new Date().toISOString().split('T')[0], description: '', entries: [{ account: '', debit: 0, credit: 0 }, { account: '', debit: 0, credit: 0 }] });
    setShowModal(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">القيود المحاسبية</h2>
          <p className="text-gray-400 text-sm mt-1">إدارة القيود المحاسبية (قيد مزدوج)</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={openAdd} className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30">
          <Plus size={20} /> قيد جديد
        </motion.button>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">عدد القيود</p>
          <p className="text-xl sm:text-2xl font-bold text-gold-400">{entries.length}</p>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">إجمالي المدين</p>
          <p className="text-lg sm:text-2xl font-bold text-green-400 truncate">{entries.reduce((s, e) => s + e.entries.reduce((ss, ee) => ss + ee.debit, 0), 0).toLocaleString()}</p>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">إجمالي الدائن</p>
          <p className="text-lg sm:text-2xl font-bold text-blue-400 truncate">{entries.reduce((s, e) => s + e.entries.reduce((ss, ee) => ss + ee.credit, 0), 0).toLocaleString()}</p>
        </motion.div>
      </div>

      {/* Journal Entries List */}
      <div className="space-y-3 sm:space-y-4">
        <AnimatePresence>
          {entries.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: i * 0.05 }}
              className="bg-dark-300 rounded-xl sm:rounded-2xl border border-gold-500/10 overflow-hidden hover:border-gold-500/30 transition-all"
            >
              <div className="p-3 sm:p-4 flex items-center justify-between bg-dark-400/30">
                <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gold-500/10 flex items-center justify-center text-gold-400 shrink-0">
                    <BookOpen size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <span className="text-gold-400 font-mono text-xs sm:text-sm">{entry.number}</span>
                      <span className="text-gray-500 text-xs sm:text-sm">{entry.date}</span>
                    </div>
                    <p className="text-white font-medium text-sm sm:text-base truncate">{entry.description}</p>
                  </div>
                </div>
                <motion.button whileHover={{ scale: 1.1 }} onClick={() => setDeleteTarget(entry)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 shrink-0">
                  <Trash2 size={16} />
                </motion.button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[300px]">
                  <thead>
                    <tr className="border-b border-dark-200">
                      <th className="text-right p-2 sm:p-3 text-gold-400 text-xs sm:text-sm font-medium">الحساب</th>
                      <th className="text-right p-2 sm:p-3 text-gold-400 text-xs sm:text-sm font-medium">مدين</th>
                      <th className="text-right p-2 sm:p-3 text-gold-400 text-xs sm:text-sm font-medium">دائن</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entry.entries.map((e, idx) => (
                      <tr key={idx} className="border-b border-dark-200/50">
                        <td className="p-2 sm:p-3 text-white text-xs sm:text-sm">{e.account}</td>
                        <td className="p-2 sm:p-3 text-green-400 text-xs sm:text-sm font-medium">{e.debit > 0 ? e.debit.toLocaleString() : '-'}</td>
                        <td className="p-2 sm:p-3 text-blue-400 text-xs sm:text-sm font-medium">{e.credit > 0 ? e.credit.toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                    <tr className="bg-dark-400/30">
                      <td className="p-2 sm:p-3 text-gold-400 font-bold text-xs sm:text-sm">الإجمالي</td>
                      <td className="p-2 sm:p-3 text-green-400 font-bold text-xs sm:text-sm">{entry.entries.reduce((s, e) => s + e.debit, 0).toLocaleString()}</td>
                      <td className="p-2 sm:p-3 text-blue-400 font-bold text-xs sm:text-sm">{entry.entries.reduce((s, e) => s + e.credit, 0).toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {entries.length === 0 && (
          <div className="text-center py-12 sm:py-16 text-gray-500">
            <BookOpen className="mx-auto mb-3" size={40} />
            <p className="text-base sm:text-lg">لا توجد قيود محاسبية</p>
            <p className="text-sm mt-1">أضف قيدك المحاسبي الأول</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={e => e.stopPropagation()} className="bg-dark-300 rounded-t-2xl sm:rounded-2xl border border-gold-500/20 w-full sm:max-w-2xl shadow-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
              <div className="p-5 sm:p-6 border-b border-gold-500/10 flex justify-between items-center sticky top-0 bg-dark-300 z-10">
                <h3 className="text-lg sm:text-xl font-bold text-white">قيد محاسبي جديد</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
              </div>
              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">التاريخ</label>
                    <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">البيان</label>
                    <input type="text" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" placeholder="وصف القيد" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm text-gold-400 font-medium">بنود القيد</label>
                    <button onClick={addEntry} className="flex items-center gap-1 text-gold-400 text-sm hover:text-gold-300"><PlusCircle size={16} /> إضافة سطر</button>
                  </div>
                  <div className="space-y-3">
                    {form.entries.map((entry, idx) => (
                      <div key={idx} className="bg-dark-400/30 rounded-xl p-3 space-y-2 sm:space-y-0 sm:grid sm:grid-cols-12 sm:gap-2 sm:items-end sm:bg-transparent sm:rounded-none sm:p-0">
                        <div className="sm:col-span-5">
                          {idx === 0 && <label className="text-xs text-gray-400 mb-1 block">الحساب</label>}
                          <select value={entry.account} onChange={e => updateEntry(idx, 'account', e.target.value)} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50">
                            <option value="">اختر حساب...</option>
                            {accountsList.map(acc => <option key={acc} value={acc}>{acc}</option>)}
                          </select>
                        </div>
                        <div className="grid grid-cols-3 gap-2 sm:contents">
                          <div className="sm:col-span-3">
                            <label className="text-xs text-gray-400 mb-1 block sm:hidden">مدين</label>
                            {idx === 0 && <label className="text-xs text-gray-400 mb-1 hidden sm:block">مدين</label>}
                            <input type="number" value={entry.debit || ''} onChange={e => updateEntry(idx, 'debit', e.target.value)} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-green-500/50" placeholder="0" />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="text-xs text-gray-400 mb-1 block sm:hidden">دائن</label>
                            {idx === 0 && <label className="text-xs text-gray-400 mb-1 hidden sm:block">دائن</label>}
                            <input type="number" value={entry.credit || ''} onChange={e => updateEntry(idx, 'credit', e.target.value)} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-blue-500/50" placeholder="0" />
                          </div>
                          <div className="flex items-end sm:col-span-1">
                            <button onClick={() => removeEntry(idx)} className="p-3 text-red-400 hover:text-red-300"><MinusCircle size={18} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-dark-400 rounded-xl p-3 sm:p-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div className="flex gap-4 sm:gap-8">
                      <div>
                        <span className="text-gray-400 text-xs sm:text-sm">إجمالي المدين: </span>
                        <span className="text-green-400 font-bold">{totalDebit.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 text-xs sm:text-sm">إجمالي الدائن: </span>
                        <span className="text-blue-400 font-bold">{totalCredit.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className={`text-sm px-3 py-1 rounded-full ${isBalanced ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                      {isBalanced ? '✓ متوازن' : '✗ غير متوازن'}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-5 sm:p-6 border-t border-gold-500/10 sticky bottom-0 bg-dark-300">
                <motion.button
                  whileHover={{ scale: isBalanced ? 1.02 : 1 }}
                  whileTap={{ scale: isBalanced ? 0.98 : 1 }}
                  onClick={handleSave}
                  disabled={!isBalanced}
                  className={`flex-1 py-3 rounded-xl font-bold shadow-lg ${isBalanced ? 'bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 shadow-gold-500/30 cursor-pointer' : 'bg-dark-400 text-gray-500 cursor-not-allowed shadow-none'}`}
                >
                  حفظ القيد
                </motion.button>
                <button onClick={() => setShowModal(false)} className="px-6 py-3 bg-dark-400 text-gray-400 rounded-xl hover:text-white transition">إلغاء</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="حذف القيد"
        message={`هل أنت متأكد من حذف القيد "${deleteTarget?.number || ''}"؟ سيتم حذف القيد وجميع بياناته نهائياً.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </motion.div>
  );
}
