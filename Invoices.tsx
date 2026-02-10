import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, X, FileText, Eye, PlusCircle, MinusCircle } from 'lucide-react';
import { Invoice, InvoiceItem } from '../types';
import { invoicesDB, clientsDB, productsDB } from '../db';
import { ConfirmDialog } from './ConfirmDialog';

export function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>(invoicesDB.getAll());
  const [showModal, setShowModal] = useState(false);
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'sale' | 'purchase'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'partial' | 'unpaid'>('all');
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);

  const clients = clientsDB.getAll();
  const products = productsDB.getAll();

  const [form, setForm] = useState({
    type: 'sale' as 'sale' | 'purchase',
    clientId: '',
    items: [{ productId: '', productName: '', quantity: 1, price: 0, total: 0 }] as InvoiceItem[],
    tax: 15,
    discount: 0,
    paid: 0,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const refresh = () => setInvoices(invoicesDB.getAll());

  const filtered = invoices.filter(inv => {
    const matchSearch = inv.number.includes(search) || inv.clientName.includes(search);
    const matchType = filterType === 'all' || inv.type === filterType;
    const matchStatus = filterStatus === 'all' || inv.status === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  const openAdd = () => {
    setForm({ type: 'sale', clientId: '', items: [{ productId: '', productName: '', quantity: 1, price: 0, total: 0 }], tax: 15, discount: 0, paid: 0, date: new Date().toISOString().split('T')[0], notes: '' });
    setShowModal(true);
  };

  const addItem = () => setForm({ ...form, items: [...form.items, { productId: '', productName: '', quantity: 1, price: 0, total: 0 }] });
  const removeItem = (idx: number) => { if (form.items.length > 1) setForm({ ...form, items: form.items.filter((_, i) => i !== idx) }); };

  const updateItem = (idx: number, field: string, value: string | number) => {
    const items = [...form.items];
    if (field === 'productId') {
      const prod = products.find(p => p.id === value);
      if (prod) {
        items[idx] = { ...items[idx], productId: prod.id, productName: prod.name, price: form.type === 'sale' ? prod.sellPrice : prod.buyPrice, total: (form.type === 'sale' ? prod.sellPrice : prod.buyPrice) * items[idx].quantity };
      }
    } else if (field === 'quantity') {
      items[idx] = { ...items[idx], quantity: Number(value), total: Number(value) * items[idx].price };
    } else if (field === 'price') {
      items[idx] = { ...items[idx], price: Number(value), total: items[idx].quantity * Number(value) };
    }
    setForm({ ...form, items });
  };

  const subtotal = form.items.reduce((s, item) => s + item.total, 0);
  const taxAmount = (subtotal * form.tax) / 100;
  const total = subtotal + taxAmount - form.discount;

  const handleSave = () => {
    const client = clients.find(c => c.id === form.clientId);
    if (!client || form.items.some(i => !i.productId)) return;
    const status = form.paid >= total ? 'paid' : form.paid > 0 ? 'partial' : 'unpaid';
    invoicesDB.add({
      type: form.type, clientId: form.clientId, clientName: client.name,
      items: form.items, subtotal, tax: taxAmount, discount: form.discount,
      total, paid: form.paid, status, date: form.date, notes: form.notes
    });
    refresh(); setShowModal(false);
  };

  const handleDelete = () => { if (deleteTarget) { invoicesDB.delete(deleteTarget.id); refresh(); setDeleteTarget(null); } };

  const totalSales = invoices.filter(i => i.type === 'sale').reduce((s, i) => s + i.total, 0);
  const totalPurchases = invoices.filter(i => i.type === 'purchase').reduce((s, i) => s + i.total, 0);
  const totalUnpaid = invoices.filter(i => i.status !== 'paid').reduce((s, i) => s + (i.total - i.paid), 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">الفواتير</h2>
          <p className="text-gray-400 text-sm mt-1">إدارة فواتير المبيعات والمشتريات</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={openAdd} className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30">
          <Plus size={20} /> فاتورة جديدة
        </motion.button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'إجمالي المبيعات', value: totalSales.toLocaleString() + ' ر.س', color: 'text-green-400' },
          { label: 'إجمالي المشتريات', value: totalPurchases.toLocaleString() + ' ر.س', color: 'text-blue-400' },
          { label: 'المستحقات', value: totalUnpaid.toLocaleString() + ' ر.س', color: 'text-red-400' },
          { label: 'عدد الفواتير', value: invoices.length.toString(), color: 'text-gold-400' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
            <p className="text-gray-400 text-xs sm:text-sm">{stat.label}</p>
            <p className={`text-base sm:text-xl font-bold mt-1 ${stat.color} truncate`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input type="text" placeholder="بحث برقم الفاتورة أو اسم العميل..." value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-dark-300 border border-gold-500/20 rounded-xl pr-11 pl-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50" />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'sale', 'purchase'] as const).map(type => (
            <button key={type} onClick={() => setFilterType(type)} className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${filterType === type ? 'bg-gold-500 text-dark-600' : 'bg-dark-300 text-gray-400 border border-gold-500/10'}`}>
              {type === 'all' ? 'الكل' : type === 'sale' ? 'مبيعات' : 'مشتريات'}
            </button>
          ))}
          <div className="w-px bg-dark-200 mx-1 hidden sm:block" />
          {(['all', 'paid', 'partial', 'unpaid'] as const).map(status => (
            <button key={status} onClick={() => setFilterStatus(status)} className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${filterStatus === status ? 'bg-gold-500 text-dark-600' : 'bg-dark-300 text-gray-400 border border-gold-500/10'}`}>
              {status === 'all' ? 'الكل' : status === 'paid' ? 'مدفوعة' : status === 'partial' ? 'جزئية' : 'غير مدفوعة'}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Table */}
      <motion.div className="hidden lg:block bg-dark-300 rounded-2xl border border-gold-500/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold-500/10">
                <th className="text-right p-4 text-gold-400 font-medium text-sm">رقم الفاتورة</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">النوع</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">العميل</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">التاريخ</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">الإجمالي</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">المدفوع</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">الحالة</th>
                <th className="text-center p-4 text-gold-400 font-medium text-sm">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map((inv, i) => (
                  <motion.tr key={inv.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="border-b border-dark-200 hover:bg-dark-200/50">
                    <td className="p-4 text-white font-mono">{inv.number}</td>
                    <td className="p-4"><span className={`text-xs px-3 py-1 rounded-full ${inv.type === 'sale' ? 'bg-green-500/10 text-green-400' : 'bg-blue-500/10 text-blue-400'}`}>{inv.type === 'sale' ? 'بيع' : 'شراء'}</span></td>
                    <td className="p-4 text-gray-300">{inv.clientName}</td>
                    <td className="p-4 text-gray-300">{inv.date}</td>
                    <td className="p-4 text-gold-400 font-bold">{inv.total.toLocaleString()} ر.س</td>
                    <td className="p-4 text-gray-300">{inv.paid.toLocaleString()} ر.س</td>
                    <td className="p-4">
                      <span className={`text-xs px-3 py-1 rounded-full ${inv.status === 'paid' ? 'bg-green-500/10 text-green-400' : inv.status === 'partial' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}`}>
                        {inv.status === 'paid' ? 'مدفوعة' : inv.status === 'partial' ? 'جزئية' : 'غير مدفوعة'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <motion.button whileHover={{ scale: 1.1 }} onClick={() => setViewInvoice(inv)} className="p-2 rounded-lg bg-gold-500/10 text-gold-400 hover:bg-gold-500/20"><Eye size={16} /></motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} onClick={() => setDeleteTarget(inv)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"><Trash2 size={16} /></motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="text-center py-12 text-gray-500"><FileText className="mx-auto mb-3" size={40} /><p>لا توجد فواتير</p></div>}
      </motion.div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-3">
        <AnimatePresence>
          {filtered.map((inv, i) => (
            <motion.div
              key={inv.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: i * 0.05 }}
              className="bg-dark-300 rounded-xl border border-gold-500/10 p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-mono text-sm">{inv.number}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${inv.type === 'sale' ? 'bg-green-500/10 text-green-400' : 'bg-blue-500/10 text-blue-400'}`}>
                      {inv.type === 'sale' ? 'بيع' : 'شراء'}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">{inv.clientName}</p>
                  <p className="text-gray-500 text-xs">{inv.date}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => setViewInvoice(inv)} className="p-2 rounded-lg bg-gold-500/10 text-gold-400"><Eye size={14} /></button>
                  <button onClick={() => setDeleteTarget(inv)} className="p-2 rounded-lg bg-red-500/10 text-red-400"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-dark-200">
                <div>
                  <p className="text-gold-400 font-bold">{inv.total.toLocaleString()} ر.س</p>
                  <p className="text-gray-500 text-xs">مدفوع: {inv.paid.toLocaleString()}</p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full ${inv.status === 'paid' ? 'bg-green-500/10 text-green-400' : inv.status === 'partial' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}`}>
                  {inv.status === 'paid' ? 'مدفوعة' : inv.status === 'partial' ? 'جزئية' : 'غير مدفوعة'}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && <div className="text-center py-12 text-gray-500"><FileText className="mx-auto mb-3" size={40} /><p>لا توجد فواتير</p></div>}
      </div>

      {/* View Invoice Modal */}
      <AnimatePresence>
        {viewInvoice && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4" onClick={() => setViewInvoice(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={e => e.stopPropagation()} className="bg-dark-300 rounded-t-2xl sm:rounded-2xl border border-gold-500/20 w-full sm:max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-5 sm:p-6 border-b border-gold-500/10 flex justify-between items-center sticky top-0 bg-dark-300 z-10">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white">فاتورة {viewInvoice.number}</h3>
                  <p className="text-gray-400 text-xs sm:text-sm mt-1">{viewInvoice.type === 'sale' ? 'فاتورة بيع' : 'فاتورة شراء'}</p>
                </div>
                <button onClick={() => setViewInvoice(null)} className="text-gray-400 hover:text-white"><X size={24} /></button>
              </div>
              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-gray-400 text-sm">العميل</p><p className="text-white font-medium text-sm sm:text-base">{viewInvoice.clientName}</p></div>
                  <div><p className="text-gray-400 text-sm">التاريخ</p><p className="text-white font-medium text-sm sm:text-base">{viewInvoice.date}</p></div>
                </div>
                <div className="overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
                  <table className="w-full mt-4 min-w-[400px]">
                    <thead><tr className="border-b border-gold-500/10"><th className="text-right p-3 text-gold-400 text-sm">المنتج</th><th className="text-right p-3 text-gold-400 text-sm">الكمية</th><th className="text-right p-3 text-gold-400 text-sm">السعر</th><th className="text-right p-3 text-gold-400 text-sm">الإجمالي</th></tr></thead>
                    <tbody>
                      {viewInvoice.items.map((item, idx) => (
                        <tr key={idx} className="border-b border-dark-200"><td className="p-3 text-white text-sm">{item.productName}</td><td className="p-3 text-gray-300 text-sm">{item.quantity}</td><td className="p-3 text-gray-300 text-sm">{item.price.toLocaleString()}</td><td className="p-3 text-gold-400 font-bold text-sm">{item.total.toLocaleString()}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-dark-400 rounded-xl p-3 sm:p-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-400">المجموع الفرعي</span><span className="text-white">{viewInvoice.subtotal.toLocaleString()} ر.س</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">الضريبة</span><span className="text-white">{viewInvoice.tax.toLocaleString()} ر.س</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">الخصم</span><span className="text-red-400">-{viewInvoice.discount.toLocaleString()} ر.س</span></div>
                  <div className="flex justify-between border-t border-gold-500/10 pt-2"><span className="text-gold-400 font-bold text-base">الإجمالي</span><span className="text-gold-400 font-bold text-base">{viewInvoice.total.toLocaleString()} ر.س</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">المدفوع</span><span className="text-green-400">{viewInvoice.paid.toLocaleString()} ر.س</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">المتبقي</span><span className="text-red-400">{(viewInvoice.total - viewInvoice.paid).toLocaleString()} ر.س</span></div>
                </div>
                {viewInvoice.notes && <div><p className="text-gray-400 text-sm">ملاحظات</p><p className="text-white text-sm">{viewInvoice.notes}</p></div>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Invoice Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={e => e.stopPropagation()} className="bg-dark-300 rounded-t-2xl sm:rounded-2xl border border-gold-500/20 w-full sm:max-w-3xl shadow-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
              <div className="p-5 sm:p-6 border-b border-gold-500/10 flex justify-between items-center sticky top-0 bg-dark-300 z-10">
                <h3 className="text-lg sm:text-xl font-bold text-white">فاتورة جديدة</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
              </div>
              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">نوع الفاتورة</label>
                    <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as 'sale' | 'purchase' })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50">
                      <option value="sale">فاتورة بيع</option>
                      <option value="purchase">فاتورة شراء</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">العميل / المورد</label>
                    <select value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50">
                      <option value="">اختر...</option>
                      {clients.filter(c => form.type === 'sale' ? c.type === 'customer' : c.type === 'supplier').map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">التاريخ</label>
                    <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" />
                  </div>
                </div>

                {/* Items */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm text-gold-400 font-medium">البنود</label>
                    <button onClick={addItem} className="flex items-center gap-1 text-gold-400 text-sm hover:text-gold-300"><PlusCircle size={16} /> إضافة بند</button>
                  </div>
                  <div className="space-y-3">
                    {form.items.map((item, idx) => (
                      <div key={idx} className="bg-dark-400/30 rounded-xl p-3 space-y-2 sm:space-y-0 sm:grid sm:grid-cols-12 sm:gap-2 sm:items-end sm:bg-transparent sm:rounded-none sm:p-0">
                        <div className="sm:col-span-4">
                          {idx === 0 && <label className="text-xs text-gray-400 mb-1 block">المنتج</label>}
                          <select value={item.productId} onChange={e => updateItem(idx, 'productId', e.target.value)} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50">
                            <option value="">اختر منتج...</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                          </select>
                        </div>
                        <div className="grid grid-cols-3 gap-2 sm:contents">
                          <div className="sm:col-span-2">
                            <label className="text-xs text-gray-400 mb-1 block sm:hidden">الكمية</label>
                            {idx === 0 && <label className="text-xs text-gray-400 mb-1 hidden sm:block">الكمية</label>}
                            <input type="number" value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50" min={1} />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-xs text-gray-400 mb-1 block sm:hidden">السعر</label>
                            {idx === 0 && <label className="text-xs text-gray-400 mb-1 hidden sm:block">السعر</label>}
                            <input type="number" value={item.price} onChange={e => updateItem(idx, 'price', e.target.value)} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50" />
                          </div>
                          <div className="sm:col-span-3 flex items-end gap-2">
                            <div className="flex-1">
                              <label className="text-xs text-gray-400 mb-1 block sm:hidden">الإجمالي</label>
                              {idx === 0 && <label className="text-xs text-gray-400 mb-1 hidden sm:block">الإجمالي</label>}
                              <div className="bg-dark-500 rounded-xl px-3 py-3 text-gold-400 font-bold text-sm">{item.total.toLocaleString()} ر.س</div>
                            </div>
                            <button onClick={() => removeItem(idx)} className="p-3 text-red-400 hover:text-red-300 shrink-0 sm:col-span-1"><MinusCircle size={18} /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الضريبة %</label>
                    <input type="number" value={form.tax} onChange={e => setForm({ ...form, tax: Number(e.target.value) })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الخصم</label>
                    <input type="number" value={form.discount} onChange={e => setForm({ ...form, discount: Number(e.target.value) })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">المبلغ المدفوع</label>
                    <input type="number" value={form.paid} onChange={e => setForm({ ...form, paid: Number(e.target.value) })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الإجمالي النهائي</label>
                    <div className="bg-dark-500 rounded-xl px-4 py-3 text-gold-400 font-bold text-lg">{total.toLocaleString()} ر.س</div>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">ملاحظات</label>
                  <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50 h-20 resize-none" />
                </div>
              </div>
              <div className="flex gap-3 p-5 sm:p-6 border-t border-gold-500/10 sticky bottom-0 bg-dark-300">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave} className="flex-1 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30">حفظ الفاتورة</motion.button>
                <button onClick={() => setShowModal(false)} className="px-6 py-3 bg-dark-400 text-gray-400 rounded-xl hover:text-white transition">إلغاء</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="حذف الفاتورة"
        message={`هل أنت متأكد من حذف الفاتورة "${deleteTarget?.number || ''}"؟ سيتم حذف الفاتورة وجميع بياناتها نهائياً.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </motion.div>
  );
}
