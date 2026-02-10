import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Menu } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Clients } from './components/Clients';
import { Products } from './components/Products';
import { Invoices } from './components/Invoices';
import { Expenses } from './components/Expenses';
import { Journal } from './components/Journal';
import { Reports } from './components/Reports';
import { LoginPage } from './components/LoginPage';
import { UserManagement } from './components/UserManagement';
import { Page, User } from './types';
import { initDemoData, usersDB } from './db';

const pageLabels: Record<Page, string> = {
  dashboard: 'لوحة التحكم',
  clients: 'العملاء والموردين',
  products: 'المنتجات',
  invoices: 'الفواتير',
  expenses: 'المصروفات',
  journal: 'القيود المحاسبية',
  reports: 'التقارير المالية',
  users: 'إدارة المستخدمين',
  settings: 'الإعدادات',
};

export function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    initDemoData();
    // Check if user is already logged in
    const savedUser = usersDB.getCurrentUser();
    if (savedUser) {
      // Verify user still exists in DB
      const users = usersDB.getAll();
      const stillExists = users.find(u => u.id === savedUser.id);
      if (stillExists) {
        setCurrentUser(stillExists);
      } else {
        usersDB.logout();
      }
    }
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (username: string, password: string): string | null => {
    const user = usersDB.login(username, password);
    if (user) {
      setCurrentUser(user);
      return null;
    }
    return 'اسم المستخدم أو كلمة المرور غير صحيحة';
  };

  const handleLogout = () => {
    usersDB.logout();
    setCurrentUser(null);
    setCurrentPage('dashboard');
  };

  const renderPage = () => {
    if (!currentUser) return null;
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'clients': return <Clients />;
      case 'products': return <Products />;
      case 'invoices': return <Invoices />;
      case 'expenses': return <Expenses />;
      case 'journal': return <Journal />;
      case 'reports': return <Reports />;
      case 'users': return <UserManagement currentUser={currentUser} />;
      default: return <Dashboard />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-600 flex items-center justify-center overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center relative"
        >
          {/* Background floating particles */}
          <div className="absolute inset-0 -m-32 pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0, 0.5, 0],
                  y: [50, -100],
                  x: [(i % 2 === 0 ? -1 : 1) * (10 + i * 8)],
                  scale: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 2.5 + i * 0.2,
                  repeat: Infinity,
                  delay: i * 0.25,
                  ease: 'easeOut',
                }}
                className="absolute w-2 h-2 rounded-full bg-gold-400"
                style={{ left: `${10 + i * 7}%`, bottom: '20%' }}
              />
            ))}
          </div>

          {/* Pulsing rings behind icon */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-8">
            <motion.div
              animate={{ scale: [1, 2, 1], opacity: [0.2, 0, 0.2] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-2xl border-2 border-gold-400/30"
            />
            <motion.div
              animate={{ scale: [1, 2.5, 1], opacity: [0.15, 0, 0.15] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              className="absolute inset-0 rounded-2xl border-2 border-gold-400/20"
            />
            <motion.div
              animate={{ scale: [1, 3, 1], opacity: [0.1, 0, 0.1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              className="absolute inset-0 rounded-2xl border border-gold-400/10"
            />

            {/* Main Icon */}
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-2xl shadow-gold-500/40"
            >
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Palette className="text-dark-600" size={44} />
              </motion.div>
            </motion.div>
          </div>

          <motion.h1
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
            className="text-3xl sm:text-4xl font-bold text-gold-400 mb-2"
          >
            شركة الألوان
          </motion.h1>
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-gray-500 text-base sm:text-lg"
          >
            جاري تحميل النظام المحاسبي...
          </motion.p>

          {/* Progress bar */}
          <div className="relative mt-8 w-56 sm:w-64 mx-auto">
            <div className="h-1.5 bg-dark-400 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.8, delay: 0.2, ease: 'easeInOut' }}
                className="h-full bg-gradient-to-l from-gold-400 via-gold-500 to-gold-600 rounded-full relative"
              >
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="absolute inset-0 bg-gradient-to-l from-transparent via-white/30 to-transparent"
                />
              </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex justify-between mt-2"
            >
              <span className="text-xs text-gray-600">تهيئة النظام</span>
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="text-xs text-gold-500"
              >
                جاري التحميل...
              </motion.span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Show Login Page if not authenticated
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-dark-500 flex" dir="rtl">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      <main className="flex-1 overflow-y-auto min-w-0">
        {/* Top Bar */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="sticky top-0 z-40 bg-dark-500/80 backdrop-blur-xl border-b border-gold-500/10 px-4 sm:px-6 lg:px-8 py-3 lg:py-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Button */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden w-10 h-10 rounded-xl bg-dark-300 border border-gold-500/20 flex items-center justify-center text-gold-400"
              >
                <Menu size={22} />
              </motion.button>

              {/* Mobile Logo */}
              <div className="flex lg:hidden items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
                  <Palette className="text-dark-600" size={18} />
                </div>
                <span className="text-gold-400 font-bold text-sm">{pageLabels[currentPage]}</span>
              </div>

              {/* Desktop Breadcrumb */}
              <div className="hidden lg:flex items-center gap-2 text-sm text-gray-400">
                <span>الرئيسية</span>
                <span className="text-gold-500">/</span>
                <span className="text-gold-400">{pageLabels[currentPage]}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 sm:gap-3 bg-dark-300 rounded-xl px-3 sm:px-4 py-2 border border-gold-500/10"
              >
                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-bold text-xs sm:text-sm ${currentUser.role === 'admin' ? 'bg-gradient-to-br from-gold-400 to-gold-600 text-dark-600' : 'bg-blue-500/20 text-blue-400'}`}>
                  {currentUser.fullName.charAt(0)}
                </div>
                <div className="hidden sm:block">
                  <p className="text-white text-sm font-medium">{currentUser.fullName}</p>
                  <p className="text-gray-500 text-xs">{currentUser.role === 'admin' ? 'مدير' : 'مستخدم'}</p>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.header>

        {/* Page Content */}
        <div className="p-3 sm:p-5 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gold-500/3 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold-600/3 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
