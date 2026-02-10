import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit3, Trash2, X, Receipt, CreditCard, Banknote, Building } from 'lucide-react';
import { Expense } from '../types';
import { expensesDB } from '../db';
import { ConfirmDialog } from './ConfirmDialog';

const expenseCategories = ['إيجار', 'رواتب', 'مرافق', 'نقل', 'تسويق', 'صيانة', 'مستلزمات', 'أخرى'];

export function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>(expensesDB.getAll());
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [form, setForm] = useState({ category: 'أخرى', description: '', amount: 0, date: new Date().toISOString().split('T')[0], paymentMethod: 'نقد', reference: '' });
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const refresh = () => setExpenses(expensesDB.getAll());
  const filtered = expenses.filter(e => {
    const matchSearch = e.description.includes(search) || e.reference.includes(search);
    const matchCat = filterCat === 'all' || e.category === filterCat;
    return matchSearch && matchCat;
  });

  const openAdd = () => { setEditingExpense(null); setForm({ category: 'أخرى', description: '', amount: 0, date: new Date().toISOString().split('T')[0], paymentMethod: 'نقد', reference: '' }); setShowModal(true); };
  const openEdit = (e: Expense) => { setEditingExpense(e); setForm({ category: e.category, description: e.description, amount: e.amount, date: e.date, paymentMethod: e.paymentMethod, reference: e.reference }); setShowModal(true); };

  const handleSave = () => {
    if (!form.description.trim()) return;
    if (editingExpense) { expensesDB.update(editingExpense.id, form); } else { expensesDB.add(form); }
    refresh(); setShowModal(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      expensesDB.delete(deleteTarget.id);
      refresh();
      setDeleteTarget(null);
    }
  };

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const categoryTotals = expenseCategories.map(cat => ({
    name: cat,
    total: expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0)
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'نقد': return <Banknote size={14} />;
      case 'تحويل بنكي': return <Building size={14} />;
      case 'بطاقة ائتمان': return <CreditCard size={14} />;
      default: return <Receipt size={14} />;
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">المصروفات</h2>
          <p className="text-gray-400 text-sm mt-1">تتبع وإدارة مصروفات الشركة</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={openAdd} className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30">
          <Plus size={20} /> إضافة مصروف
        </motion.button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-dark-300 rounded-xl p-4 sm:p-5 border border-gold-500/10">
          <p className="text-gray-400 text-sm">إجمالي المصروفات</p>
          <p className="text-2xl sm:text-3xl font-bold text-gold-400 mt-2">{totalExpenses.toLocaleString()} <span className="text-sm text-gray-500">ر.س</span></p>
        </motion.div>
        {categoryTotals.slice(0, 3).map((cat, i) => (
          <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: (i + 1) * 0.1 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
            <p className="text-gray-400 text-sm">{cat.name}</p>
            <p className="text-lg sm:text-xl font-bold text-white mt-1">{cat.total.toLocaleString()} ر.س</p>
            <div className="w-full bg-dark-500 rounded-full h-1.5 mt-2">
              <motion.div initial={{ width: 0 }} animate={{ width: `${(cat.total / totalExpenses) * 100}%` }} transition={{ duration: 1 }} className="h-1.5 rounded-full bg-gold-500" />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input type="text" placeholder="بحث بالوصف أو المرجع..." value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-dark-300 border border-gold-500/20 rounded-xl pr-11 pl-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50" />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilterCat('all')} className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${filterCat === 'all' ? 'bg-gold-500 text-dark-600' : 'bg-dark-300 text-gray-400 border border-gold-500/10'}`}>الكل</button>
          {expenseCategories.map(cat => (
            <button key={cat} onClick={() => setFilterCat(cat)} className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${filterCat === cat ? 'bg-gold-500 text-dark-600' : 'bg-dark-300 text-gray-400 border border-gold-500/10'}`}>{cat}</button>
          ))}
        </div>
      </div>

      {/* Desktop Table */}
      <motion.div className="hidden lg:block bg-dark-300 rounded-2xl border border-gold-500/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold-500/10">
                <th className="text-right p-4 text-gold-400 font-medium text-sm">الفئة</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">الوصف</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">المبلغ</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">التاريخ</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">طريقة الدفع</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">المرجع</th>
                <th className="text-center p-4 text-gold-400 font-medium text-sm">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map((expense, i) => (
                  <motion.tr key={expense.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="border-b border-dark-200 hover:bg-dark-200/50">
                    <td className="p-4"><span className="text-xs px-3 py-1 rounded-full bg-gold-500/10 text-gold-400">{expense.category}</span></td>
                    <td className="p-4 text-white">{expense.description}</td>
                    <td className="p-4 text-red-400 font-bold">{expense.amount.toLocaleString()} ر.س</td>
                    <td className="p-4 text-gray-300">{expense.date}</td>
                    <td className="p-4"><span className="flex items-center gap-1 text-gray-300 text-sm">{getPaymentIcon(expense.paymentMethod)} {expense.paymentMethod}</span></td>
                    <td className="p-4 text-gray-400 font-mono text-sm">{expense.reference}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <motion.button whileHover={{ scale: 1.1 }} onClick={() => openEdit(expense)} className="p-2 rounded-lg bg-gold-500/10 text-gold-400 hover:bg-gold-500/20"><Edit3 size={16} /></motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} onClick={() => setDeleteTarget(expense)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"><Trash2 size={16} /></motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="text-center py-12 text-gray-500"><Receipt className="mx-auto mb-3" size={40} /><p>لا توجد مصروفات</p></div>}
      </motion.div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-3">
        <AnimatePresence>
          {filtered.map((expense, i) => (
            <motion.div
              key={expense.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: i * 0.05 }}
              className="bg-dark-300 rounded-xl border border-gold-500/10 p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-white font-medium text-sm">{expense.description}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gold-500/10 text-gold-400">{expense.category}</span>
                    <span className="text-gray-500 text-xs">{expense.date}</span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => openEdit(expense)} className="p-2 rounded-lg bg-gold-500/10 text-gold-400"><Edit3 size={14} /></button>
                  <button onClick={() => setDeleteTarget(expense)} className="p-2 rounded-lg bg-red-500/10 text-red-400"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-dark-200">
                <span className="flex items-center gap-1 text-gray-400 text-sm">{getPaymentIcon(expense.paymentMethod)} {expense.paymentMethod}</span>
                <span className="text-red-400 font-bold">{expense.amount.toLocaleString()} ر.س</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && <div className="text-center py-12 text-gray-500"><Receipt className="mx-auto mb-3" size={40} /><p>لا توجد مصروفات</p></div>}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={e => e.stopPropagation()} className="bg-dark-300 rounded-t-2xl sm:rounded-2xl border border-gold-500/20 w-full sm:max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 sm:p-6 border-b border-gold-500/10 sticky top-0 bg-dark-300 z-10">
                <h3 className="text-lg sm:text-xl font-bold text-white">{editingExpense ? 'تعديل المصروف' : 'إضافة مصروف جديد'}</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
              </div>
              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الفئة</label>
                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50">
                      {expenseCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">المبلغ</label>
                    <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">الوصف</label>
                  <input type="text" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" placeholder="وصف المصروف" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">التاريخ</label>
                    <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">طريقة الدفع</label>
                    <select value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50">
                      <option value="نقد">نقد</option>
                      <option value="تحويل بنكي">تحويل بنكي</option>
                      <option value="بطاقة ائتمان">بطاقة ائتمان</option>
                      <option value="سداد">سداد</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">المرجع</label>
                  <input type="text" value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" placeholder="رقم مرجعي" />
                </div>
              </div>
              <div className="flex gap-3 p-5 sm:p-6 border-t border-gold-500/10 sticky bottom-0 bg-dark-300">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave} className="flex-1 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30">{editingExpense ? 'حفظ التعديلات' : 'إضافة'}</motion.button>
                <button onClick={() => setShowModal(false)} className="px-6 py-3 bg-dark-400 text-gray-400 rounded-xl hover:text-white transition">إلغاء</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="حذف المصروف"
        message={`هل أنت متأكد من حذف "${deleteTarget?.description || ''}"؟ سيتم حذف هذا المصروف نهائياً.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </motion.div>
  );
}
