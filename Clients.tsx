import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit3, Trash2, X, User, Building2, Phone, Mail, MapPin } from 'lucide-react';
import { Client } from '../types';
import { clientsDB } from '../db';
import { ConfirmDialog } from './ConfirmDialog';

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.4, ease: 'easeOut' as const } }
};

export function Clients() {
  const [clients, setClients] = useState<Client[]>(clientsDB.getAll());
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'customer' | 'supplier'>('all');
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', type: 'customer' as 'customer' | 'supplier', balance: 0 });
  const [deleteTarget, setDeleteTarget] = useState<Client | null>(null);

  const refresh = () => setClients(clientsDB.getAll());

  const filtered = clients.filter(c => {
    const matchSearch = c.name.includes(search) || c.phone.includes(search) || c.email.includes(search);
    const matchType = filterType === 'all' || c.type === filterType;
    return matchSearch && matchType;
  });

  const openAdd = () => {
    setEditingClient(null);
    setForm({ name: '', phone: '', email: '', address: '', type: 'customer', balance: 0 });
    setShowModal(true);
  };

  const openEdit = (client: Client) => {
    setEditingClient(client);
    setForm({ name: client.name, phone: client.phone, email: client.email, address: client.address, type: client.type, balance: client.balance });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editingClient) {
      clientsDB.update(editingClient.id, form);
    } else {
      clientsDB.add(form);
    }
    refresh();
    setShowModal(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      clientsDB.delete(deleteTarget.id);
      refresh();
      setDeleteTarget(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">العملاء والموردين</h2>
          <p className="text-gray-400 text-sm mt-1">إدارة قاعدة بيانات العملاء والموردين</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openAdd}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30 hover:shadow-gold-500/50 transition-shadow"
        >
          <Plus size={20} />
          إضافة جديد
        </motion.button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="flex-1 relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
          <input
            type="text"
            placeholder="بحث بالاسم أو الهاتف أو البريد..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-dark-300 border border-gold-500/20 rounded-xl pr-11 pl-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'customer', 'supplier'] as const).map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`flex-1 sm:flex-none px-4 py-3 rounded-xl text-sm font-medium transition-all ${filterType === type ? 'bg-gold-500 text-dark-600' : 'bg-dark-300 text-gray-400 hover:text-white border border-gold-500/10'}`}
            >
              {type === 'all' ? 'الكل' : type === 'customer' ? 'عملاء' : 'موردين'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">إجمالي العملاء</p>
          <p className="text-xl sm:text-2xl font-bold text-gold-400">{clients.filter(c => c.type === 'customer').length}</p>
        </div>
        <div className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">إجمالي الموردين</p>
          <p className="text-xl sm:text-2xl font-bold text-gold-400">{clients.filter(c => c.type === 'supplier').length}</p>
        </div>
        <div className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">إجمالي الأرصدة</p>
          <p className="text-lg sm:text-2xl font-bold text-gold-400">{clients.reduce((s, c) => s + c.balance, 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Desktop Table */}
      <motion.div variants={itemVariants} className="hidden lg:block bg-dark-300 rounded-2xl border border-gold-500/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold-500/10">
                <th className="text-right p-4 text-gold-400 font-medium text-sm">الاسم</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">النوع</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">الهاتف</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">البريد</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">العنوان</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">الرصيد</th>
                <th className="text-center p-4 text-gold-400 font-medium text-sm">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map((client, i) => (
                  <motion.tr
                    key={client.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-dark-200 hover:bg-dark-200/50 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${client.type === 'customer' ? 'bg-gold-500/10 text-gold-400' : 'bg-blue-500/10 text-blue-400'}`}>
                          {client.type === 'customer' ? <User size={18} /> : <Building2 size={18} />}
                        </div>
                        <span className="text-white font-medium">{client.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`text-xs px-3 py-1 rounded-full ${client.type === 'customer' ? 'bg-gold-500/10 text-gold-400' : 'bg-blue-500/10 text-blue-400'}`}>
                        {client.type === 'customer' ? 'عميل' : 'مورد'}
                      </span>
                    </td>
                    <td className="p-4 text-gray-300">{client.phone}</td>
                    <td className="p-4 text-gray-300">{client.email}</td>
                    <td className="p-4 text-gray-300">{client.address}</td>
                    <td className="p-4">
                      <span className={`font-bold ${client.balance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {client.balance.toLocaleString()} ر.س
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => openEdit(client)} className="p-2 rounded-lg bg-gold-500/10 text-gold-400 hover:bg-gold-500/20 transition">
                          <Edit3 size={16} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setDeleteTarget(client)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition">
                          <Trash2 size={16} />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <User className="mx-auto mb-3" size={40} />
            <p>لا توجد نتائج</p>
          </div>
        )}
      </motion.div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-3">
        <AnimatePresence>
          {filtered.map((client, i) => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: i * 0.05 }}
              className="bg-dark-300 rounded-xl border border-gold-500/10 p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${client.type === 'customer' ? 'bg-gold-500/10 text-gold-400' : 'bg-blue-500/10 text-blue-400'}`}>
                    {client.type === 'customer' ? <User size={18} /> : <Building2 size={18} />}
                  </div>
                  <div>
                    <h3 className="text-white font-medium">{client.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${client.type === 'customer' ? 'bg-gold-500/10 text-gold-400' : 'bg-blue-500/10 text-blue-400'}`}>
                      {client.type === 'customer' ? 'عميل' : 'مورد'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => openEdit(client)} className="p-2 rounded-lg bg-gold-500/10 text-gold-400">
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => setDeleteTarget(client)} className="p-2 rounded-lg bg-red-500/10 text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2 text-gray-400">
                  <Phone size={13} />
                  <span>{client.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <Mail size={13} />
                  <span className="truncate">{client.email}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <MapPin size={13} />
                  <span>{client.address}</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-dark-200 flex justify-between items-center">
                <span className="text-gray-400 text-sm">الرصيد</span>
                <span className={`font-bold ${client.balance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {client.balance.toLocaleString()} ر.س
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <User className="mx-auto mb-3" size={40} />
            <p>لا توجد نتائج</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              onClick={e => e.stopPropagation()}
              className="bg-dark-300 rounded-t-2xl sm:rounded-2xl border border-gold-500/20 w-full sm:max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between p-5 sm:p-6 border-b border-gold-500/10 sticky top-0 bg-dark-300 z-10">
                <h3 className="text-lg sm:text-xl font-bold text-white">{editingClient ? 'تعديل العميل' : 'إضافة عميل جديد'}</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white transition">
                  <X size={24} />
                </button>
              </div>
              <div className="p-5 sm:p-6 space-y-4">
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">الاسم</label>
                  <div className="relative">
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl pr-10 pl-4 py-3 text-white focus:outline-none focus:border-gold-500/50" placeholder="اسم العميل" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الهاتف</label>
                    <div className="relative">
                      <Phone className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <input type="text" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl pr-10 pl-4 py-3 text-white focus:outline-none focus:border-gold-500/50" placeholder="رقم الهاتف" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">البريد</label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl pr-10 pl-4 py-3 text-white focus:outline-none focus:border-gold-500/50" placeholder="البريد الإلكتروني" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">العنوان</label>
                  <div className="relative">
                    <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl pr-10 pl-4 py-3 text-white focus:outline-none focus:border-gold-500/50" placeholder="العنوان" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">النوع</label>
                    <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as 'customer' | 'supplier' })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50">
                      <option value="customer">عميل</option>
                      <option value="supplier">مورد</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الرصيد الافتتاحي</label>
                    <input type="number" value={form.balance} onChange={e => setForm({ ...form, balance: Number(e.target.value) })} className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50" />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-5 sm:p-6 border-t border-gold-500/10 sticky bottom-0 bg-dark-300">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave} className="flex-1 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30">
                  {editingClient ? 'حفظ التعديلات' : 'إضافة'}
                </motion.button>
                <button onClick={() => setShowModal(false)} className="px-6 py-3 bg-dark-400 text-gray-400 rounded-xl hover:text-white transition">
                  إلغاء
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="حذف العميل"
        message={`هل أنت متأكد من حذف "${deleteTarget?.name || ''}"؟ سيتم حذف جميع البيانات المرتبطة بهذا العميل نهائياً.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </motion.div>
  );
}
