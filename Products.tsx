import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit3, Trash2, X, Package, Tag, Hash } from 'lucide-react';
import { Product } from '../types';
import { productsDB } from '../db';
import { ConfirmDialog } from './ConfirmDialog';

export function Products() {
  const [products, setProducts] = useState<Product[]>(productsDB.getAll());
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [form, setForm] = useState({ name: '', code: '', category: '', buyPrice: 0, sellPrice: 0, stock: 0, unit: 'قطعة' });
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const refresh = () => setProducts(productsDB.getAll());
  const categories = ['all', ...new Set(products.map(p => p.category))];
  const filtered = products.filter(p => {
    const matchSearch = p.name.includes(search) || p.code.includes(search);
    const matchCat = filterCat === 'all' || p.category === filterCat;
    return matchSearch && matchCat;
  });

  const openAdd = () => { setEditingProduct(null); setForm({ name: '', code: '', category: '', buyPrice: 0, sellPrice: 0, stock: 0, unit: 'قطعة' }); setShowModal(true); };
  const openEdit = (p: Product) => { setEditingProduct(p); setForm({ name: p.name, code: p.code, category: p.category, buyPrice: p.buyPrice, sellPrice: p.sellPrice, stock: p.stock, unit: p.unit }); setShowModal(true); };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editingProduct) { productsDB.update(editingProduct.id, form); } else { productsDB.add(form); }
    refresh(); setShowModal(false);
  };

  const handleDelete = () => { if (deleteTarget) { productsDB.delete(deleteTarget.id); refresh(); setDeleteTarget(null); } };

  const totalValue = products.reduce((s, p) => s + p.stock * p.sellPrice, 0);
  const totalCost = products.reduce((s, p) => s + p.stock * p.buyPrice, 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">المنتجات والمخزون</h2>
          <p className="text-gray-400 text-sm mt-1">إدارة المنتجات والمخزون</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={openAdd} className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30">
          <Plus size={20} /> إضافة منتج
        </motion.button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'عدد المنتجات', value: products.length },
          { label: 'إجمالي المخزون', value: products.reduce((s, p) => s + p.stock, 0) + ' قطعة' },
          { label: 'قيمة المخزون (بيع)', value: totalValue.toLocaleString() + ' ر.س' },
          { label: 'قيمة المخزون (شراء)', value: totalCost.toLocaleString() + ' ر.س' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
            <p className="text-gray-400 text-xs sm:text-sm">{stat.label}</p>
            <p className="text-base sm:text-xl font-bold text-gold-400 mt-1 truncate">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="flex-1 relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input type="text" placeholder="بحث بالاسم أو الكود..." value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-dark-300 border border-gold-500/20 rounded-xl pr-11 pl-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilterCat(cat)} className={`px-3 sm:px-4 py-2 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all ${filterCat === cat ? 'bg-gold-500 text-dark-600' : 'bg-dark-300 text-gray-400 hover:text-white border border-gold-500/10'}`}>
              {cat === 'all' ? 'الكل' : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
        <AnimatePresence>
          {filtered.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-dark-300 rounded-xl sm:rounded-2xl border border-gold-500/10 hover:border-gold-500/30 transition-all overflow-hidden group"
            >
              <div className="bg-gradient-to-l from-gold-500/5 to-gold-600/10 p-3 sm:p-4">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gold-500/20 flex items-center justify-center">
                    <Package className="text-gold-400" size={22} />
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(product)} className="p-1.5 sm:p-2 rounded-lg bg-gold-500/10 text-gold-400 hover:bg-gold-500/20"><Edit3 size={14} /></button>
                    <button onClick={() => setDeleteTarget(product)} className="p-1.5 sm:p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"><Trash2 size={14} /></button>
                  </div>
                </div>
                <h3 className="text-white font-bold mt-2 sm:mt-3 text-sm sm:text-base">{product.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Hash size={12} className="text-gray-500" />
                  <span className="text-gray-400 text-xs">{product.code}</span>
                  <Tag size={12} className="text-gray-500 mr-2" />
                  <span className="text-gray-400 text-xs">{product.category}</span>
                </div>
              </div>
              <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">سعر الشراء</span>
                  <span className="text-white font-medium">{product.buyPrice.toLocaleString()} ر.س</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">سعر البيع</span>
                  <span className="text-gold-400 font-bold">{product.sellPrice.toLocaleString()} ر.س</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">الربح</span>
                  <span className="text-green-400 font-medium">{(product.sellPrice - product.buyPrice).toLocaleString()} ر.س</span>
                </div>
                <div className="border-t border-dark-200 pt-2 sm:pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">المخزون</span>
                    <span className={`text-base sm:text-lg font-bold ${product.stock < 50 ? 'text-red-400' : product.stock < 100 ? 'text-yellow-400' : 'text-green-400'}`}>
                      {product.stock} {product.unit}
                    </span>
                  </div>
                  <div className="w-full bg-dark-500 rounded-full h-1.5 sm:h-2 mt-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (product.stock / 500) * 100)}%` }}
                      transition={{ duration: 1, delay: i * 0.1 }}
                      className={`h-full rounded-full ${product.stock < 50 ? 'bg-red-400' : product.stock < 100 ? 'bg-yellow-400' : 'bg-green-400'}`}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={e => e.stopPropagation()} className="bg-dark-300 rounded-t-2xl sm:rounded-2xl border border-gold-500/20 w-full sm:max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 sm:p-6 border-b border-gold-500/10 sticky top-0 bg-dark-300 z-10">
                <h3 className="text-lg sm:text-xl font-bold text-white">{editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
              </div>
              <div className="p-5 sm:p-6 space-y-4">
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">اسم المنتج</label>
                  <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" placeholder="اسم المنتج" />
                </div>
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الكود</label>
                    <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 sm:px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الفئة</label>
                    <input type="text" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 sm:px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الوحدة</label>
                    <input type="text" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 sm:px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">سعر الشراء</label>
                    <input type="number" value={form.buyPrice} onChange={e => setForm({ ...form, buyPrice: Number(e.target.value) })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 sm:px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">سعر البيع</label>
                    <input type="number" value={form.sellPrice} onChange={e => setForm({ ...form, sellPrice: Number(e.target.value) })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 sm:px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">المخزون</label>
                    <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: Number(e.target.value) })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-3 sm:px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-500/50" />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-5 sm:p-6 border-t border-gold-500/10 sticky bottom-0 bg-dark-300">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave} className="flex-1 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30">
                  {editingProduct ? 'حفظ التعديلات' : 'إضافة'}
                </motion.button>
                <button onClick={() => setShowModal(false)} className="px-6 py-3 bg-dark-400 text-gray-400 rounded-xl hover:text-white transition">إلغاء</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="حذف المنتج"
        message={`هل أنت متأكد من حذف "${deleteTarget?.name || ''}"؟ سيتم حذف المنتج من المخزون نهائياً ولا يمكن استعادته.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </motion.div>
  );
}
