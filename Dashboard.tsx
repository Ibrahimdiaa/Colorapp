import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Users, Package, FileText,
  DollarSign, ShoppingCart, AlertCircle, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { clientsDB, productsDB, invoicesDB, expensesDB } from '../db';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
} as const;

const itemVariants = {
  hidden: { y: 30, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: 'easeOut' as const } }
};

export function Dashboard() {
  const clients = clientsDB.getAll();
  const products = productsDB.getAll();
  const invoices = invoicesDB.getAll();
  const expenses = expensesDB.getAll();

  const totalSales = invoices.filter(i => i.type === 'sale').reduce((s, i) => s + i.total, 0);
  const totalPurchases = invoices.filter(i => i.type === 'purchase').reduce((s, i) => s + i.total, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const totalReceivables = invoices.filter(i => i.type === 'sale').reduce((s, i) => s + (i.total - i.paid), 0);
  const netProfit = totalSales - totalPurchases - totalExpenses;

  const salesByMonth = [
    { month: 'يناير', sales: 7500, expenses: 5200 },
    { month: 'فبراير', sales: 9200, expenses: 4800 },
    { month: 'مارس', sales: 11000, expenses: 6100 },
    { month: 'أبريل', sales: 8800, expenses: 5500 },
    { month: 'مايو', sales: 13500, expenses: 7200 },
    { month: 'يونيو', sales: 15000, expenses: 6800 },
  ];

  const expenseCategories = [
    { name: 'إيجار', value: 5000 },
    { name: 'رواتب', value: 15000 },
    { name: 'مرافق', value: 800 },
    { name: 'نقل', value: 1200 },
    { name: 'تسويق', value: 2000 },
  ];

  const COLORS = ['#fdd835', '#f9a825', '#f57f17', '#ffee58', '#fff176'];

  const revenueData = [
    { day: '1', revenue: 1200 },
    { day: '5', revenue: 2100 },
    { day: '10', revenue: 1800 },
    { day: '15', revenue: 3200 },
    { day: '20', revenue: 2800 },
    { day: '25', revenue: 4100 },
    { day: '30', revenue: 3500 },
  ];

  const unpaidInvoices = invoices.filter(i => i.status !== 'paid');
  const lowStockProducts = products.filter(p => p.stock < 100);

  const stats = [
    { label: 'إجمالي المبيعات', value: totalSales, icon: <TrendingUp size={24} />, color: 'from-green-500 to-emerald-600', change: '+12%', up: true },
    { label: 'إجمالي المشتريات', value: totalPurchases, icon: <ShoppingCart size={24} />, color: 'from-blue-500 to-indigo-600', change: '+5%', up: true },
    { label: 'المصروفات', value: totalExpenses, icon: <TrendingDown size={24} />, color: 'from-red-500 to-rose-600', change: '-3%', up: false },
    { label: 'صافي الربح', value: netProfit, icon: <DollarSign size={24} />, color: 'from-gold-400 to-gold-600', change: '+18%', up: true },
  ];

  const formatCurrency = (n: number) => n.toLocaleString('ar-SA', { minimumFractionDigits: 2 });

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4 sm:space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">لوحة التحكم</h2>
          <p className="text-gray-400 text-sm sm:text-base mt-1">مرحباً بك في النظام المحاسبي لشركة الألوان</p>
        </div>
        <div className="text-right">
          <p className="text-gold-400 text-xs sm:text-sm">{new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            whileHover={{ y: -5, scale: 1.02 }}
            className="bg-dark-300 rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-gold-500/10 hover:border-gold-500/30 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div className={`w-9 h-9 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                <span className="text-white scale-75 sm:scale-100">{stat.icon}</span>
              </div>
              <span className={`hidden sm:flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${stat.up ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>
                {stat.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {stat.change}
              </span>
            </div>
            <div className="mt-2 sm:mt-4">
              <p className="text-gray-400 text-xs sm:text-sm">{stat.label}</p>
              <p className="text-base sm:text-2xl font-bold text-white mt-1">{formatCurrency(stat.value)} <span className="text-xs sm:text-sm text-gray-500">ر.س</span></p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'العملاء', value: clients.filter(c => c.type === 'customer').length, icon: <Users size={18} /> },
          { label: 'الموردين', value: clients.filter(c => c.type === 'supplier').length, icon: <Users size={18} /> },
          { label: 'المنتجات', value: products.length, icon: <Package size={18} /> },
          { label: 'المستحقات', value: formatCurrency(totalReceivables) + ' ر.س', icon: <AlertCircle size={18} /> },
        ].map((item, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            whileHover={{ scale: 1.03 }}
            className="bg-dark-400/50 rounded-xl p-3 sm:p-4 border border-gold-500/5 flex items-center gap-2 sm:gap-3"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-400 shrink-0">
              {item.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500">{item.label}</p>
              <p className="text-sm sm:text-lg font-bold text-white truncate">{item.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Sales vs Expenses Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2 bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
          <h3 className="text-base sm:text-lg font-bold text-white mb-4">المبيعات vs المصروفات</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={salesByMonth}>
              <XAxis dataKey="month" stroke="#666" fontSize={11} />
              <YAxis stroke="#666" fontSize={11} />
              <Tooltip
                contentStyle={{ background: '#1e1e1e', border: '1px solid #fdd835', borderRadius: '12px', direction: 'rtl' }}
                labelStyle={{ color: '#fdd835' }}
              />
              <Bar dataKey="sales" fill="#fdd835" radius={[6, 6, 0, 0]} name="المبيعات" />
              <Bar dataKey="expenses" fill="#555" radius={[6, 6, 0, 0]} name="المصروفات" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Expense Distribution */}
        <motion.div variants={itemVariants} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
          <h3 className="text-base sm:text-lg font-bold text-white mb-4">توزيع المصروفات</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={expenseCategories}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={5}
                dataKey="value"
              >
                {expenseCategories.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#1e1e1e', border: '1px solid #fdd835', borderRadius: '12px', direction: 'rtl' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {expenseCategories.map((cat, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-gray-400">{cat.name}</span>
                </div>
                <span className="text-white font-medium">{cat.value.toLocaleString()} ر.س</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Revenue Trend + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Revenue Trend */}
        <motion.div variants={itemVariants} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
          <h3 className="text-base sm:text-lg font-bold text-white mb-4">اتجاه الإيرادات</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fdd835" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#fdd835" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="#666" fontSize={11} />
              <YAxis stroke="#666" fontSize={11} />
              <Tooltip
                contentStyle={{ background: '#1e1e1e', border: '1px solid #fdd835', borderRadius: '12px' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#fdd835" fillOpacity={1} fill="url(#colorRevenue)" name="الإيرادات" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Alerts & Notifications */}
        <motion.div variants={itemVariants} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
          <h3 className="text-base sm:text-lg font-bold text-white mb-4">التنبيهات</h3>
          <div className="space-y-2 sm:space-y-3 max-h-[280px] overflow-y-auto">
            {unpaidInvoices.map((inv, i) => (
              <motion.div
                key={i}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-dark-400/50 rounded-xl border border-yellow-500/10"
              >
                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 ${inv.status === 'unpaid' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                  <FileText size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm text-white truncate">فاتورة {inv.number} - {inv.clientName}</p>
                  <p className="text-xs text-gray-500">المستحق: {(inv.total - inv.paid).toLocaleString()} ر.س</p>
                </div>
                <span className={`hidden sm:inline text-xs px-2 py-1 rounded-full shrink-0 ${inv.status === 'unpaid' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                  {inv.status === 'unpaid' ? 'غير مدفوعة' : 'مدفوعة جزئياً'}
                </span>
              </motion.div>
            ))}
            {lowStockProducts.map((prod, i) => (
              <motion.div
                key={`stock-${i}`}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: (unpaidInvoices.length + i) * 0.1 }}
                className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-dark-400/50 rounded-xl border border-orange-500/10"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-400 shrink-0">
                  <Package size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm text-white truncate">{prod.name}</p>
                  <p className="text-xs text-gray-500">المخزون: {prod.stock} {prod.unit}</p>
                </div>
                <span className="hidden sm:inline text-xs px-2 py-1 rounded-full bg-orange-500/20 text-orange-400 shrink-0">مخزون منخفض</span>
              </motion.div>
            ))}
            {unpaidInvoices.length === 0 && lowStockProducts.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <AlertCircle className="mx-auto mb-2" size={32} />
                <p>لا توجد تنبيهات</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
