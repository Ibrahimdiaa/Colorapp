import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, X, Shield, User as UserIcon, Mail, Key, Clock, Edit3, AlertCircle } from 'lucide-react';
import { User } from '../types';
import { usersDB } from '../db';
import { ConfirmDialog } from './ConfirmDialog';

interface UserManagementProps {
  currentUser: User;
}

export function UserManagement({ currentUser }: UserManagementProps) {
  const [users, setUsers] = useState<User[]>(usersDB.getAll());
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    username: '',
    password: '',
    fullName: '',
    role: 'user' as 'admin' | 'user',
    email: '',
  });

  const refresh = () => setUsers(usersDB.getAll());

  const filtered = users.filter(u =>
    u.fullName.includes(search) || u.username.includes(search) || u.email.includes(search)
  );

  const openAdd = () => {
    setEditingUser(null);
    setForm({ username: '', password: '', fullName: '', role: 'user', email: '' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (user: User) => {
    setEditingUser(user);
    setForm({ username: user.username, password: '', fullName: user.fullName, role: user.role, email: user.email });
    setError('');
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.username.trim() || !form.fullName.trim()) {
      setError('يرجى إدخال اسم المستخدم والاسم الكامل');
      return;
    }

    if (editingUser) {
      const updateData: Partial<User> = {
        fullName: form.fullName,
        role: form.role,
        email: form.email,
      };
      if (form.password.trim()) {
        updateData.password = form.password;
      }
      try {
        usersDB.update(editingUser.id, updateData);
        refresh();
        setShowModal(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'حدث خطأ');
      }
    } else {
      if (!form.password.trim()) {
        setError('يرجى إدخال كلمة المرور');
        return;
      }
      if (form.password.length < 4) {
        setError('كلمة المرور يجب أن تكون 4 أحرف على الأقل');
        return;
      }
      try {
        usersDB.add(form);
        refresh();
        setShowModal(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'حدث خطأ');
      }
    }
  };

  const handleDelete = () => {
    if (deleteTarget) {
      try {
        usersDB.delete(deleteTarget.id);
        refresh();
        setDeleteTarget(null);
      } catch (err) {
        setDeleteTarget(null);
        alert(err instanceof Error ? err.message : 'حدث خطأ');
      }
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'لم يسجل دخول بعد';
    return new Date(dateStr).toLocaleDateString('ar-SA', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  if (currentUser.role !== 'admin') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-20 h-20 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4"
          >
            <Shield size={40} className="text-red-400" />
          </motion.div>
          <h2 className="text-2xl font-bold text-white mb-2">غير مصرح</h2>
          <p className="text-gray-400">ليس لديك صلاحية الوصول إلى هذه الصفحة</p>
          <p className="text-gray-500 text-sm mt-1">فقط المديرين يمكنهم إدارة المستخدمين</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">إدارة المستخدمين</h2>
          <p className="text-gray-400 text-sm mt-1">إضافة وإدارة حسابات المستخدمين</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openAdd}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30 hover:shadow-gold-500/50 transition-shadow"
        >
          <Plus size={20} />
          إضافة مستخدم
        </motion.button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">إجمالي المستخدمين</p>
          <p className="text-xl sm:text-2xl font-bold text-gold-400">{users.length}</p>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">المديرين</p>
          <p className="text-xl sm:text-2xl font-bold text-gold-400">{users.filter(u => u.role === 'admin').length}</p>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">المستخدمين العاديين</p>
          <p className="text-xl sm:text-2xl font-bold text-gold-400">{users.filter(u => u.role === 'user').length}</p>
        </motion.div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
        <input
          type="text"
          placeholder="بحث بالاسم أو اسم المستخدم أو البريد..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-dark-300 border border-gold-500/20 rounded-xl pr-11 pl-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50 transition-colors"
        />
      </div>

      {/* Desktop Table */}
      <motion.div className="hidden lg:block bg-dark-300 rounded-2xl border border-gold-500/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold-500/10">
                <th className="text-right p-4 text-gold-400 font-medium text-sm">المستخدم</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">اسم المستخدم</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">البريد</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">الصلاحية</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">تاريخ الإنشاء</th>
                <th className="text-right p-4 text-gold-400 font-medium text-sm">آخر دخول</th>
                <th className="text-center p-4 text-gold-400 font-medium text-sm">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map((user, i) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: i * 0.05 }}
                    className={`border-b border-dark-200 hover:bg-dark-200/50 transition-colors ${user.id === currentUser.id ? 'bg-gold-500/5' : ''}`}
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${user.role === 'admin' ? 'bg-gold-500/10 text-gold-400' : 'bg-blue-500/10 text-blue-400'}`}>
                          {user.role === 'admin' ? <Shield size={18} /> : <UserIcon size={18} />}
                        </div>
                        <div>
                          <span className="text-white font-medium">{user.fullName}</span>
                          {user.id === currentUser.id && (
                            <span className="text-gold-500 text-xs mr-2">(أنت)</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-300 font-mono">{user.username}</td>
                    <td className="p-4 text-gray-300">{user.email}</td>
                    <td className="p-4">
                      <span className={`text-xs px-3 py-1 rounded-full ${user.role === 'admin' ? 'bg-gold-500/10 text-gold-400 border border-gold-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
                        {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                      </span>
                    </td>
                    <td className="p-4 text-gray-400 text-sm">{formatDate(user.createdAt)}</td>
                    <td className="p-4 text-gray-400 text-sm">{formatDate(user.lastLogin)}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => openEdit(user)} className="p-2 rounded-lg bg-gold-500/10 text-gold-400 hover:bg-gold-500/20 transition">
                          <Edit3 size={16} />
                        </motion.button>
                        {user.id !== currentUser.id && (
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setDeleteTarget(user)} className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition">
                            <Trash2 size={16} />
                          </motion.button>
                        )}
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
            <UserIcon className="mx-auto mb-3" size={40} />
            <p>لا توجد نتائج</p>
          </div>
        )}
      </motion.div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-3">
        <AnimatePresence>
          {filtered.map((user, i) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-dark-300 rounded-xl border p-4 ${user.id === currentUser.id ? 'border-gold-500/30 bg-gold-500/5' : 'border-gold-500/10'}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${user.role === 'admin' ? 'bg-gold-500/10 text-gold-400' : 'bg-blue-500/10 text-blue-400'}`}>
                    {user.role === 'admin' ? <Shield size={18} /> : <UserIcon size={18} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-white font-medium">{user.fullName}</h3>
                      {user.id === currentUser.id && <span className="text-gold-500 text-xs">(أنت)</span>}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${user.role === 'admin' ? 'bg-gold-500/10 text-gold-400' : 'bg-blue-500/10 text-blue-400'}`}>
                      {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => openEdit(user)} className="p-2 rounded-lg bg-gold-500/10 text-gold-400">
                    <Edit3 size={14} />
                  </button>
                  {user.id !== currentUser.id && (
                    <button onClick={() => setDeleteTarget(user)} className="p-2 rounded-lg bg-red-500/10 text-red-400">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2 text-gray-400">
                  <UserIcon size={13} />
                  <span className="font-mono">{user.username}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <Mail size={13} />
                  <span className="truncate">{user.email || 'غير محدد'}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <Clock size={13} />
                  <span className="text-xs">{formatDate(user.lastLogin)}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <UserIcon className="mx-auto mb-3" size={40} />
            <p>لا توجد نتائج</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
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
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  {editingUser ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white transition">
                  <X size={24} />
                </button>
              </div>
              <div className="p-5 sm:p-6 space-y-4">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl"
                  >
                    <AlertCircle size={16} className="text-red-400 shrink-0" />
                    <p className="text-red-400 text-sm">{error}</p>
                  </motion.div>
                )}

                <div>
                  <label className="text-sm text-gray-400 mb-1 block">الاسم الكامل</label>
                  <div className="relative">
                    <UserIcon className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={e => setForm({ ...form, fullName: e.target.value })}
                      className="w-full bg-dark-400 border border-gold-500/10 rounded-xl pr-10 pl-4 py-3 text-white focus:outline-none focus:border-gold-500/50"
                      placeholder="الاسم الكامل"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">اسم المستخدم</label>
                    <div className="relative">
                      <UserIcon className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <input
                        type="text"
                        value={form.username}
                        onChange={e => setForm({ ...form, username: e.target.value })}
                        className="w-full bg-dark-400 border border-gold-500/10 rounded-xl pr-10 pl-4 py-3 text-white focus:outline-none focus:border-gold-500/50"
                        placeholder="اسم المستخدم"
                        disabled={!!editingUser}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">
                      {editingUser ? 'كلمة مرور جديدة (اختياري)' : 'كلمة المرور'}
                    </label>
                    <div className="relative">
                      <Key className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <input
                        type="password"
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        className="w-full bg-dark-400 border border-gold-500/10 rounded-xl pr-10 pl-4 py-3 text-white focus:outline-none focus:border-gold-500/50"
                        placeholder={editingUser ? 'اتركه فارغاً للإبقاء' : 'كلمة المرور'}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">البريد الإلكتروني</label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                      <input
                        type="email"
                        value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                        className="w-full bg-dark-400 border border-gold-500/10 rounded-xl pr-10 pl-4 py-3 text-white focus:outline-none focus:border-gold-500/50"
                        placeholder="البريد الإلكتروني"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">الصلاحية</label>
                    <select
                      value={form.role}
                      onChange={e => setForm({ ...form, role: e.target.value as 'admin' | 'user' })}
                      className="w-full bg-dark-400 border border-gold-500/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-gold-500/50"
                    >
                      <option value="user">مستخدم عادي</option>
                      <option value="admin">مدير</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-5 sm:p-6 border-t border-gold-500/10 sticky bottom-0 bg-dark-300">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  className="flex-1 py-3 bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 rounded-xl font-bold shadow-lg shadow-gold-500/30"
                >
                  {editingUser ? 'حفظ التعديلات' : 'إضافة المستخدم'}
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
        title="حذف المستخدم"
        message={`هل أنت متأكد من حذف المستخدم "${deleteTarget?.fullName || ''}"؟ لن يتمكن من تسجيل الدخول مرة أخرى.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </motion.div>
  );
}
