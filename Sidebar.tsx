import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, Package, FileText, Receipt,
  BookOpen, BarChart3, Palette, X, Shield, LogOut
} from 'lucide-react';
import { Page, User } from '../types';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onLogout: () => void;
}

const menuItems: { id: Page; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
  { id: 'dashboard', label: 'لوحة التحكم', icon: <LayoutDashboard size={22} /> },
  { id: 'clients', label: 'العملاء والموردين', icon: <Users size={22} /> },
  { id: 'products', label: 'المنتجات', icon: <Package size={22} /> },
  { id: 'invoices', label: 'الفواتير', icon: <FileText size={22} /> },
  { id: 'expenses', label: 'المصروفات', icon: <Receipt size={22} /> },
  { id: 'journal', label: 'القيود المحاسبية', icon: <BookOpen size={22} /> },
  { id: 'reports', label: 'التقارير المالية', icon: <BarChart3 size={22} /> },
  { id: 'users', label: 'إدارة المستخدمين', icon: <Shield size={22} />, adminOnly: true },
];

export function Sidebar({ currentPage, onNavigate, isOpen, onClose, currentUser, onLogout }: SidebarProps) {
  const handleNavigate = (page: Page) => {
    onNavigate(page);
    onClose();
  };

  const visibleMenuItems = menuItems.filter(item => !item.adminOnly || currentUser.role === 'admin');

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="p-5 lg:p-6 border-b border-gold-500/20"
      >
        <div className="flex items-center gap-3 justify-between lg:justify-center">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/30"
            >
              <Palette className="text-dark-600" size={24} />
            </motion.div>
            <div>
              <h1 className="text-lg lg:text-xl font-bold text-gold-400">شركة الألوان</h1>
              <p className="text-xs text-gray-500">النظام المحاسبي</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white p-1">
            <X size={24} />
          </button>
        </div>
      </motion.div>

      {/* Menu */}
      <nav className="flex-1 p-3 lg:p-4 space-y-1.5 lg:space-y-2 overflow-y-auto">
        {visibleMenuItems.map((item, index) => (
          <motion.button
            key={item.id}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 * index + 0.3, duration: 0.4 }}
            whileHover={{ x: -5, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleNavigate(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
              currentPage === item.id
                ? 'bg-gradient-to-l from-gold-500/20 to-gold-400/10 text-gold-400 border border-gold-500/30 shadow-lg shadow-gold-500/10'
                : 'text-gray-400 hover:text-gold-300 hover:bg-dark-400/50'
            }`}
          >
            <span className={currentPage === item.id ? 'text-gold-400' : ''}>{item.icon}</span>
            <span>{item.label}</span>
            {currentPage === item.id && (
              <motion.div
                layoutId="activeIndicator"
                className="mr-auto w-2 h-2 rounded-full bg-gold-400 shadow-lg shadow-gold-400/50"
              />
            )}
          </motion.button>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="p-3 lg:p-4 border-t border-gold-500/20 space-y-3">
        {/* Current User Info */}
        <div className="flex items-center gap-3 p-3 bg-dark-400/50 rounded-xl border border-gold-500/10">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold ${currentUser.role === 'admin' ? 'bg-gradient-to-br from-gold-400 to-gold-600 text-dark-600' : 'bg-blue-500/20 text-blue-400'}`}>
            {currentUser.fullName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{currentUser.fullName}</p>
            <p className="text-gray-500 text-xs">{currentUser.role === 'admin' ? 'مدير' : 'مستخدم'}</p>
          </div>
        </div>

        {/* Logout Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all text-sm font-medium border border-red-500/10 hover:border-red-500/20"
        >
          <LogOut size={16} />
          تسجيل الخروج
        </motion.button>

        {/* Footer */}
        <div className="text-center pt-1">
          <p className="text-xs text-gray-600">الإصدار 2.0</p>
          <p className="text-xs text-gold-500/50 mt-1">© 2024 شركة الألوان</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="hidden lg:flex w-72 bg-dark-600 border-l border-gold-500/20 flex-col h-screen sticky top-0"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.aside
              initial={{ x: 300 }}
              animate={{ x: 0 }}
              exit={{ x: 300 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="lg:hidden fixed top-0 right-0 h-full w-72 bg-dark-600 border-l border-gold-500/20 z-50 shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
