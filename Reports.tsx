import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, DollarSign, FileSpreadsheet, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { invoicesDB, expensesDB, productsDB, clientsDB } from '../db';

type ReportType = 'income' | 'balance' | 'clients' | 'products';

export function Reports() {
  const [activeReport, setActiveReport] = useState<ReportType>('income');

  const invoices = invoicesDB.getAll();
  const expenses = expensesDB.getAll();
  const products = productsDB.getAll();
  const clients = clientsDB.getAll();

  const totalSales = invoices.filter(i => i.type === 'sale').reduce((s, i) => s + i.total, 0);
  const totalPurchases = invoices.filter(i => i.type === 'purchase').reduce((s, i) => s + i.total, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const grossProfit = totalSales - totalPurchases;
  const netProfit = grossProfit - totalExpenses;

  const COLORS = ['#fdd835', '#f9a825', '#f57f17', '#ffee58', '#fff176', '#4caf50', '#2196f3', '#9c27b0'];

  const reports: { id: ReportType; label: string; icon: React.ReactNode }[] = [
    { id: 'income', label: 'قائمة الدخل', icon: <TrendingUp size={16} /> },
    { id: 'balance', label: 'الميزانية', icon: <FileSpreadsheet size={16} /> },
    { id: 'clients', label: 'العملاء', icon: <DollarSign size={16} /> },
    { id: 'products', label: 'المنتجات', icon: <TrendingDown size={16} /> },
  ];

  const expensesByCategory = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  const expensePieData = Object.entries(expensesByCategory).map(([name, value]) => ({ name, value }));

  const monthlyData = [
    { month: 'يناير', sales: 7500, purchases: 3200, expenses: 5200 },
    { month: 'فبراير', sales: 9200, purchases: 4100, expenses: 4800 },
    { month: 'مارس', sales: 11000, purchases: 5500, expenses: 6100 },
    { month: 'أبريل', sales: 8800, purchases: 3800, expenses: 5500 },
    { month: 'مايو', sales: 13500, purchases: 6200, expenses: 7200 },
    { month: 'يونيو', sales: 15000, purchases: 7000, expenses: 6800 },
  ].map(m => ({ ...m, profit: m.sales - m.purchases - m.expenses }));

  const clientBalances = clients.map(c => ({
    name: c.name,
    balance: c.balance,
    type: c.type
  })).sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance));

  const productValues = products.map(p => ({
    name: p.name.substring(0, 15),
    stockValue: p.stock * p.sellPrice,
    profit: (p.sellPrice - p.buyPrice) * p.stock,
    stock: p.stock
  })).sort((a, b) => b.stockValue - a.stockValue);

  const renderIncomeStatement = () => (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'إجمالي المبيعات', value: totalSales, color: 'text-green-400', icon: <TrendingUp size={20} /> },
          { label: 'تكلفة المبيعات', value: totalPurchases, color: 'text-blue-400', icon: <TrendingDown size={20} /> },
          { label: 'مجمل الربح', value: grossProfit, color: 'text-gold-400', icon: <DollarSign size={20} /> },
          { label: 'صافي الربح', value: netProfit, color: netProfit >= 0 ? 'text-green-400' : 'text-red-400', icon: <DollarSign size={20} /> },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }} whileHover={{ y: -3 }} className="bg-dark-300 rounded-xl p-3 sm:p-5 border border-gold-500/10">
            <div className="flex items-center gap-2 mb-2">
              <span className={`${stat.color} hidden sm:block`}>{stat.icon}</span>
              <span className="text-gray-400 text-xs sm:text-sm">{stat.label}</span>
            </div>
            <p className={`text-lg sm:text-2xl font-bold ${stat.color}`}>{stat.value.toLocaleString()} <span className="text-xs text-gray-500">ر.س</span></p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
          <h3 className="text-base sm:text-lg font-bold text-white mb-4">قائمة الدخل التفصيلية</h3>
          <div className="space-y-2 sm:space-y-3">
            <div className="flex justify-between items-center p-2 sm:p-3 bg-dark-400/50 rounded-xl text-sm">
              <span className="text-white font-medium">إيرادات المبيعات</span>
              <span className="text-green-400 font-bold">{totalSales.toLocaleString()} ر.س</span>
            </div>
            <div className="flex justify-between items-center p-2 sm:p-3 bg-dark-400/50 rounded-xl text-sm">
              <span className="text-white font-medium">(-) تكلفة البضاعة</span>
              <span className="text-red-400 font-bold">({totalPurchases.toLocaleString()}) ر.س</span>
            </div>
            <div className="flex justify-between items-center p-2 sm:p-3 bg-gold-500/10 rounded-xl border border-gold-500/20 text-sm">
              <span className="text-gold-400 font-bold">= مجمل الربح</span>
              <span className="text-gold-400 font-bold">{grossProfit.toLocaleString()} ر.س</span>
            </div>
            <div className="border-t border-dark-200 pt-2 sm:pt-3 mt-2">
              <p className="text-gray-400 text-xs sm:text-sm mb-2">المصروفات التشغيلية:</p>
              {Object.entries(expensesByCategory).map(([cat, amount], idx) => (
                <div key={idx} className="flex justify-between items-center p-1.5 sm:p-2 text-xs sm:text-sm">
                  <span className="text-gray-300">(-) {cat}</span>
                  <span className="text-red-400">({amount.toLocaleString()}) ر.س</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center p-2 sm:p-3 bg-dark-400/50 rounded-xl text-sm">
              <span className="text-white font-medium">(-) إجمالي المصروفات</span>
              <span className="text-red-400 font-bold">({totalExpenses.toLocaleString()}) ر.س</span>
            </div>
            <div className={`flex justify-between items-center p-3 sm:p-4 rounded-xl border-2 ${netProfit >= 0 ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
              <span className={`font-bold text-sm sm:text-lg ${netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>= صافي الربح</span>
              <span className={`font-bold text-sm sm:text-lg ${netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>{netProfit.toLocaleString()} ر.س</span>
            </div>
          </div>
        </motion.div>

        <div className="space-y-4 sm:space-y-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
            <h3 className="text-base sm:text-lg font-bold text-white mb-4">اتجاه الأرباح الشهري</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={monthlyData}>
                <XAxis dataKey="month" stroke="#666" fontSize={11} />
                <YAxis stroke="#666" fontSize={11} />
                <Tooltip contentStyle={{ background: '#1e1e1e', border: '1px solid #fdd835', borderRadius: '12px', direction: 'rtl' }} />
                <Line type="monotone" dataKey="profit" stroke="#fdd835" strokeWidth={3} dot={{ fill: '#fdd835', r: 4 }} name="الربح" />
                <Line type="monotone" dataKey="sales" stroke="#4caf50" strokeWidth={2} dot={false} name="المبيعات" />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
            <h3 className="text-base sm:text-lg font-bold text-white mb-4">توزيع المصروفات</h3>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={expensePieData} cx="50%" cy="50%" innerRadius={35} outerRadius={65} paddingAngle={3} dataKey="value">
                  {expensePieData.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e1e1e', border: '1px solid #fdd835', borderRadius: '12px', direction: 'rtl' }} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>
    </div>
  );

  const renderBalanceSheet = () => {
    const totalAssets = products.reduce((s, p) => s + p.stock * p.buyPrice, 0) + clients.filter(c => c.type === 'customer' && c.balance > 0).reduce((s, c) => s + c.balance, 0) + 50000;
    const totalLiabilities = Math.abs(clients.filter(c => c.type === 'supplier').reduce((s, c) => s + c.balance, 0));
    const equity = totalAssets - totalLiabilities;

    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { label: 'إجمالي الأصول', value: totalAssets, color: 'text-green-400' },
            { label: 'إجمالي الالتزامات', value: totalLiabilities, color: 'text-red-400' },
            { label: 'حقوق الملكية', value: equity, color: 'text-gold-400' },
          ].map((stat, i) => (
            <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }} className="bg-dark-300 rounded-xl p-3 sm:p-5 border border-gold-500/10">
              <p className="text-gray-400 text-xs sm:text-sm">{stat.label}</p>
              <p className={`text-base sm:text-2xl font-bold mt-1 sm:mt-2 ${stat.color}`}>{stat.value.toLocaleString()} <span className="text-xs text-gray-500 hidden sm:inline">ر.س</span></p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
            <h3 className="text-base sm:text-lg font-bold text-green-400 mb-4 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-400" /> الأصول
            </h3>
            <div className="space-y-2 sm:space-y-3 text-sm">
              <div className="p-2 sm:p-3 bg-dark-400/50 rounded-xl flex justify-between">
                <span className="text-white">النقد والبنوك</span>
                <span className="text-green-400 font-bold">50,000 ر.س</span>
              </div>
              <div className="p-2 sm:p-3 bg-dark-400/50 rounded-xl flex justify-between">
                <span className="text-white">المدينون</span>
                <span className="text-green-400 font-bold">{clients.filter(c => c.type === 'customer' && c.balance > 0).reduce((s, c) => s + c.balance, 0).toLocaleString()} ر.س</span>
              </div>
              <div className="p-2 sm:p-3 bg-dark-400/50 rounded-xl flex justify-between">
                <span className="text-white">المخزون</span>
                <span className="text-green-400 font-bold">{products.reduce((s, p) => s + p.stock * p.buyPrice, 0).toLocaleString()} ر.س</span>
              </div>
              <div className="p-2 sm:p-3 bg-green-500/10 rounded-xl border border-green-500/20 flex justify-between">
                <span className="text-green-400 font-bold">إجمالي الأصول</span>
                <span className="text-green-400 font-bold">{totalAssets.toLocaleString()} ر.س</span>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
            <h3 className="text-base sm:text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400" /> الالتزامات وحقوق الملكية
            </h3>
            <div className="space-y-2 sm:space-y-3 text-sm">
              <div className="p-2 sm:p-3 bg-dark-400/50 rounded-xl flex justify-between">
                <span className="text-white">الدائنون</span>
                <span className="text-red-400 font-bold">{totalLiabilities.toLocaleString()} ر.س</span>
              </div>
              <div className="p-2 sm:p-3 bg-red-500/10 rounded-xl border border-red-500/20 flex justify-between">
                <span className="text-red-400 font-bold">إجمالي الالتزامات</span>
                <span className="text-red-400 font-bold">{totalLiabilities.toLocaleString()} ر.س</span>
              </div>
              <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-dark-400/50 rounded-xl flex justify-between">
                <span className="text-white">رأس المال</span>
                <span className="text-gold-400 font-bold">{(equity - netProfit).toLocaleString()} ر.س</span>
              </div>
              <div className="p-2 sm:p-3 bg-dark-400/50 rounded-xl flex justify-between">
                <span className="text-white">أرباح الفترة</span>
                <span className={`font-bold ${netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>{netProfit.toLocaleString()} ر.س</span>
              </div>
              <div className="p-2 sm:p-3 bg-gold-500/10 rounded-xl border border-gold-500/20 flex justify-between">
                <span className="text-gold-400 font-bold">إجمالي حقوق الملكية</span>
                <span className="text-gold-400 font-bold">{equity.toLocaleString()} ر.س</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  };

  const renderClientsReport = () => (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
          <h3 className="text-base sm:text-lg font-bold text-white mb-4">أرصدة العملاء والموردين</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={clientBalances} layout="vertical">
              <XAxis type="number" stroke="#666" fontSize={11} />
              <YAxis dataKey="name" type="category" stroke="#666" fontSize={10} width={80} />
              <Tooltip contentStyle={{ background: '#1e1e1e', border: '1px solid #fdd835', borderRadius: '12px', direction: 'rtl' }} />
              <Bar dataKey="balance" radius={[0, 6, 6, 0]} name="الرصيد">
                {clientBalances.map((entry, idx) => (
                  <Cell key={idx} fill={entry.balance >= 0 ? '#4caf50' : '#f44336'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
          <h3 className="text-base sm:text-lg font-bold text-white mb-4">تفاصيل الأرصدة</h3>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {clientBalances.map((client, i) => (
              <motion.div key={i} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} className="flex items-center justify-between p-2 sm:p-3 bg-dark-400/50 rounded-xl hover:bg-dark-400 transition">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${client.type === 'customer' ? 'bg-gold-400' : 'bg-blue-400'}`} />
                  <div className="min-w-0">
                    <p className="text-white text-xs sm:text-sm font-medium truncate">{client.name}</p>
                    <p className="text-gray-500 text-xs">{client.type === 'customer' ? 'عميل' : 'مورد'}</p>
                  </div>
                </div>
                <span className={`font-bold text-sm shrink-0 ${client.balance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {client.balance.toLocaleString()} ر.س
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );

  const renderProductsReport = () => (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">قيمة المخزون (بيع)</p>
          <p className="text-base sm:text-2xl font-bold text-gold-400 truncate">{products.reduce((s, p) => s + p.stock * p.sellPrice, 0).toLocaleString()}</p>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">قيمة المخزون (شراء)</p>
          <p className="text-base sm:text-2xl font-bold text-blue-400 truncate">{products.reduce((s, p) => s + p.stock * p.buyPrice, 0).toLocaleString()}</p>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-dark-300 rounded-xl p-3 sm:p-4 border border-gold-500/10">
          <p className="text-gray-400 text-xs sm:text-sm">هامش الربح المتوقع</p>
          <p className="text-base sm:text-2xl font-bold text-green-400 truncate">{products.reduce((s, p) => s + (p.sellPrice - p.buyPrice) * p.stock, 0).toLocaleString()}</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
          <h3 className="text-base sm:text-lg font-bold text-white mb-4">قيمة المخزون حسب المنتج</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={productValues}>
              <XAxis dataKey="name" stroke="#666" fontSize={9} angle={-45} textAnchor="end" height={70} />
              <YAxis stroke="#666" fontSize={11} />
              <Tooltip contentStyle={{ background: '#1e1e1e', border: '1px solid #fdd835', borderRadius: '12px', direction: 'rtl' }} />
              <Bar dataKey="stockValue" fill="#fdd835" radius={[6, 6, 0, 0]} name="قيمة المخزون" />
              <Bar dataKey="profit" fill="#4caf50" radius={[6, 6, 0, 0]} name="الربح المتوقع" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-dark-300 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gold-500/10">
          <h3 className="text-base sm:text-lg font-bold text-white mb-4">تفاصيل المنتجات</h3>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {products.sort((a, b) => b.stock * b.sellPrice - a.stock * a.sellPrice).map((product, i) => (
              <motion.div key={i} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} className="p-2 sm:p-3 bg-dark-400/50 rounded-xl">
                <div className="flex justify-between items-start">
                  <div className="min-w-0 flex-1">
                    <p className="text-white text-xs sm:text-sm font-medium truncate">{product.name}</p>
                    <p className="text-gray-500 text-xs mt-1">{product.category} | {product.stock} {product.unit}</p>
                  </div>
                  <div className="text-left shrink-0 mr-2">
                    <p className="text-gold-400 font-bold text-xs sm:text-sm">{(product.stock * product.sellPrice).toLocaleString()} ر.س</p>
                    <p className="text-green-400 text-xs">ربح: {((product.sellPrice - product.buyPrice) / product.buyPrice * 100).toFixed(0)}%</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">التقارير المالية</h2>
          <p className="text-gray-400 text-sm mt-1">تقارير شاملة عن الأداء المالي</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex items-center justify-center gap-2 px-5 py-3 bg-dark-300 border border-gold-500/20 text-gold-400 rounded-xl font-medium hover:bg-dark-200 transition">
          <Download size={18} /> تصدير التقرير
        </motion.button>
      </div>

      <div className="flex gap-2 sm:gap-3 flex-wrap">
        {reports.map(report => (
          <motion.button
            key={report.id}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveReport(report.id)}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all ${
              activeReport === report.id
                ? 'bg-gradient-to-l from-gold-500 to-gold-600 text-dark-600 shadow-lg shadow-gold-500/30'
                : 'bg-dark-300 text-gray-400 border border-gold-500/10 hover:text-white'
            }`}
          >
            {report.icon}
            {report.label}
          </motion.button>
        ))}
      </div>

      <motion.div key={activeReport} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {activeReport === 'income' && renderIncomeStatement()}
        {activeReport === 'balance' && renderBalanceSheet()}
        {activeReport === 'clients' && renderClientsReport()}
        {activeReport === 'products' && renderProductsReport()}
      </motion.div>
    </motion.div>
  );
}
