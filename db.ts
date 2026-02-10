import { Client, Product, Invoice, Expense, JournalEntry, User } from './types';

const DB_KEYS = {
  clients: 'alwan_clients',
  products: 'alwan_products',
  invoices: 'alwan_invoices',
  expenses: 'alwan_expenses',
  journal: 'alwan_journal',
  users: 'alwan_users',
  currentUser: 'alwan_current_user',
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function generateNumber(prefix: string): string {
  return `${prefix}-${Date.now().toString().slice(-6)}`;
}

function getAll<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveAll<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// Clients
export const clientsDB = {
  getAll: (): Client[] => getAll<Client>(DB_KEYS.clients),
  add: (client: Omit<Client, 'id' | 'createdAt'>): Client => {
    const clients = getAll<Client>(DB_KEYS.clients);
    const newClient: Client = { ...client, id: generateId(), createdAt: new Date().toISOString() };
    clients.push(newClient);
    saveAll(DB_KEYS.clients, clients);
    return newClient;
  },
  update: (id: string, data: Partial<Client>): void => {
    const clients = getAll<Client>(DB_KEYS.clients);
    const idx = clients.findIndex(c => c.id === id);
    if (idx !== -1) { clients[idx] = { ...clients[idx], ...data }; saveAll(DB_KEYS.clients, clients); }
  },
  delete: (id: string): void => {
    const clients = getAll<Client>(DB_KEYS.clients).filter(c => c.id !== id);
    saveAll(DB_KEYS.clients, clients);
  },
  getById: (id: string): Client | undefined => getAll<Client>(DB_KEYS.clients).find(c => c.id === id),
};

// Products
export const productsDB = {
  getAll: (): Product[] => getAll<Product>(DB_KEYS.products),
  add: (product: Omit<Product, 'id' | 'createdAt'>): Product => {
    const products = getAll<Product>(DB_KEYS.products);
    const newProduct: Product = { ...product, id: generateId(), createdAt: new Date().toISOString() };
    products.push(newProduct);
    saveAll(DB_KEYS.products, products);
    return newProduct;
  },
  update: (id: string, data: Partial<Product>): void => {
    const products = getAll<Product>(DB_KEYS.products);
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) { products[idx] = { ...products[idx], ...data }; saveAll(DB_KEYS.products, products); }
  },
  delete: (id: string): void => {
    const products = getAll<Product>(DB_KEYS.products).filter(p => p.id !== id);
    saveAll(DB_KEYS.products, products);
  },
};

// Invoices
export const invoicesDB = {
  getAll: (): Invoice[] => getAll<Invoice>(DB_KEYS.invoices),
  add: (invoice: Omit<Invoice, 'id' | 'number' | 'createdAt'>): Invoice => {
    const invoices = getAll<Invoice>(DB_KEYS.invoices);
    const newInvoice: Invoice = {
      ...invoice,
      id: generateId(),
      number: generateNumber(invoice.type === 'sale' ? 'INV' : 'PUR'),
      createdAt: new Date().toISOString()
    };
    invoices.push(newInvoice);
    saveAll(DB_KEYS.invoices, invoices);
    return newInvoice;
  },
  update: (id: string, data: Partial<Invoice>): void => {
    const invoices = getAll<Invoice>(DB_KEYS.invoices);
    const idx = invoices.findIndex(i => i.id === id);
    if (idx !== -1) { invoices[idx] = { ...invoices[idx], ...data }; saveAll(DB_KEYS.invoices, invoices); }
  },
  delete: (id: string): void => {
    const invoices = getAll<Invoice>(DB_KEYS.invoices).filter(i => i.id !== id);
    saveAll(DB_KEYS.invoices, invoices);
  },
};

// Expenses
export const expensesDB = {
  getAll: (): Expense[] => getAll<Expense>(DB_KEYS.expenses),
  add: (expense: Omit<Expense, 'id' | 'createdAt'>): Expense => {
    const expenses = getAll<Expense>(DB_KEYS.expenses);
    const newExpense: Expense = { ...expense, id: generateId(), createdAt: new Date().toISOString() };
    expenses.push(newExpense);
    saveAll(DB_KEYS.expenses, expenses);
    return newExpense;
  },
  update: (id: string, data: Partial<Expense>): void => {
    const expenses = getAll<Expense>(DB_KEYS.expenses);
    const idx = expenses.findIndex(e => e.id === id);
    if (idx !== -1) { expenses[idx] = { ...expenses[idx], ...data }; saveAll(DB_KEYS.expenses, expenses); }
  },
  delete: (id: string): void => {
    const expenses = getAll<Expense>(DB_KEYS.expenses).filter(e => e.id !== id);
    saveAll(DB_KEYS.expenses, expenses);
  },
};

// Journal
export const journalDB = {
  getAll: (): JournalEntry[] => getAll<JournalEntry>(DB_KEYS.journal),
  add: (entry: Omit<JournalEntry, 'id' | 'number' | 'createdAt'>): JournalEntry => {
    const entries = getAll<JournalEntry>(DB_KEYS.journal);
    const newEntry: JournalEntry = {
      ...entry,
      id: generateId(),
      number: generateNumber('JRN'),
      createdAt: new Date().toISOString()
    };
    entries.push(newEntry);
    saveAll(DB_KEYS.journal, entries);
    return newEntry;
  },
  delete: (id: string): void => {
    const entries = getAll<JournalEntry>(DB_KEYS.journal).filter(e => e.id !== id);
    saveAll(DB_KEYS.journal, entries);
  },
};

// Users
export const usersDB = {
  getAll: (): User[] => getAll<User>(DB_KEYS.users),
  add: (user: Omit<User, 'id' | 'createdAt'>): User => {
    const users = getAll<User>(DB_KEYS.users);
    const exists = users.find(u => u.username === user.username);
    if (exists) throw new Error('اسم المستخدم موجود بالفعل');
    const newUser: User = { ...user, id: generateId(), createdAt: new Date().toISOString() };
    users.push(newUser);
    saveAll(DB_KEYS.users, users);
    return newUser;
  },
  update: (id: string, data: Partial<User>): void => {
    const users = getAll<User>(DB_KEYS.users);
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) { users[idx] = { ...users[idx], ...data }; saveAll(DB_KEYS.users, users); }
  },
  delete: (id: string): void => {
    const users = getAll<User>(DB_KEYS.users);
    const user = users.find(u => u.id === id);
    if (user?.role === 'admin' && users.filter(u => u.role === 'admin').length <= 1) {
      throw new Error('لا يمكن حذف آخر مدير في النظام');
    }
    saveAll(DB_KEYS.users, users.filter(u => u.id !== id));
  },
  login: (username: string, password: string): User | null => {
    const users = getAll<User>(DB_KEYS.users);
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      usersDB.update(user.id, { lastLogin: new Date().toISOString() });
      localStorage.setItem(DB_KEYS.currentUser, JSON.stringify(user));
      return user;
    }
    return null;
  },
  logout: (): void => {
    localStorage.removeItem(DB_KEYS.currentUser);
  },
  getCurrentUser: (): User | null => {
    try {
      const data = localStorage.getItem(DB_KEYS.currentUser);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  initDefaultAdmin: (): void => {
    const users = getAll<User>(DB_KEYS.users);
    if (users.length === 0) {
      const admin: User = {
        id: generateId(),
        username: 'admin',
        password: 'admin123',
        fullName: 'المدير العام',
        role: 'admin',
        email: 'admin@alwan.com',
        createdAt: new Date().toISOString(),
      };
      saveAll(DB_KEYS.users, [admin]);
    }
  },
};

// Initialize demo data
export function initDemoData() {
  usersDB.initDefaultAdmin();
  if (getAll<Client>(DB_KEYS.clients).length === 0) {
    const demoClients: Omit<Client, 'id' | 'createdAt'>[] = [
      { name: 'أحمد محمد', phone: '0501234567', email: 'ahmed@email.com', address: 'الرياض', type: 'customer', balance: 5000 },
      { name: 'شركة النور', phone: '0559876543', email: 'noor@company.com', address: 'جدة', type: 'customer', balance: 12000 },
      { name: 'مؤسسة البناء', phone: '0541112222', email: 'bina@email.com', address: 'الدمام', type: 'supplier', balance: -8000 },
      { name: 'سعد العتيبي', phone: '0567778888', email: 'saad@email.com', address: 'مكة', type: 'customer', balance: 3500 },
      { name: 'مصنع الدهانات', phone: '0523334444', email: 'paint@factory.com', address: 'الرياض', type: 'supplier', balance: -15000 },
    ];
    demoClients.forEach(c => clientsDB.add(c));
  }

  if (getAll<Product>(DB_KEYS.products).length === 0) {
    const demoProducts: Omit<Product, 'id' | 'createdAt'>[] = [
      { name: 'دهان جوتن أبيض 18 لتر', code: 'P001', category: 'دهانات', buyPrice: 180, sellPrice: 250, stock: 50, unit: 'سطل' },
      { name: 'دهان جوتن ملون 4 لتر', code: 'P002', category: 'دهانات', buyPrice: 85, sellPrice: 120, stock: 100, unit: 'علبة' },
      { name: 'معجون حوائط 20 كجم', code: 'P003', category: 'معاجين', buyPrice: 45, sellPrice: 70, stock: 200, unit: 'كيس' },
      { name: 'رولة دهان كبيرة', code: 'P004', category: 'أدوات', buyPrice: 15, sellPrice: 25, stock: 300, unit: 'قطعة' },
      { name: 'فرشاة دهان 4 انش', code: 'P005', category: 'أدوات', buyPrice: 8, sellPrice: 15, stock: 500, unit: 'قطعة' },
      { name: 'سكينة معجون ستانلس', code: 'P006', category: 'أدوات', buyPrice: 12, sellPrice: 22, stock: 150, unit: 'قطعة' },
      { name: 'ورق صنفرة ناعم', code: 'P007', category: 'مستلزمات', buyPrice: 3, sellPrice: 7, stock: 1000, unit: 'ورقة' },
      { name: 'شريط لاصق تغطية', code: 'P008', category: 'مستلزمات', buyPrice: 5, sellPrice: 10, stock: 400, unit: 'لفة' },
    ];
    demoProducts.forEach(p => productsDB.add(p));
  }

  if (getAll<Invoice>(DB_KEYS.invoices).length === 0) {
    const clients = clientsDB.getAll();
    const products = productsDB.getAll();
    if (clients.length > 0 && products.length > 0) {
      const demoInvoices: Omit<Invoice, 'id' | 'number' | 'createdAt'>[] = [
        {
          type: 'sale', clientId: clients[0].id, clientName: clients[0].name,
          items: [
            { productId: products[0].id, productName: products[0].name, quantity: 5, price: 250, total: 1250 },
            { productId: products[2].id, productName: products[2].name, quantity: 10, price: 70, total: 700 },
          ],
          subtotal: 1950, tax: 292.5, discount: 0, total: 2242.5, paid: 2242.5, status: 'paid',
          date: '2024-01-15', notes: ''
        },
        {
          type: 'sale', clientId: clients[1].id, clientName: clients[1].name,
          items: [
            { productId: products[1].id, productName: products[1].name, quantity: 20, price: 120, total: 2400 },
            { productId: products[3].id, productName: products[3].name, quantity: 15, price: 25, total: 375 },
          ],
          subtotal: 2775, tax: 416.25, discount: 100, total: 3091.25, paid: 2000, status: 'partial',
          date: '2024-01-20', notes: 'مشروع فيلا الحمراء'
        },
        {
          type: 'purchase', clientId: clients[2].id, clientName: clients[2].name,
          items: [
            { productId: products[0].id, productName: products[0].name, quantity: 30, price: 180, total: 5400 },
          ],
          subtotal: 5400, tax: 810, discount: 200, total: 6010, paid: 6010, status: 'paid',
          date: '2024-01-10', notes: 'طلبية شهرية'
        },
        {
          type: 'sale', clientId: clients[3].id, clientName: clients[3].name,
          items: [
            { productId: products[4].id, productName: products[4].name, quantity: 50, price: 15, total: 750 },
            { productId: products[5].id, productName: products[5].name, quantity: 20, price: 22, total: 440 },
            { productId: products[6].id, productName: products[6].name, quantity: 100, price: 7, total: 700 },
          ],
          subtotal: 1890, tax: 283.5, discount: 0, total: 2173.5, paid: 0, status: 'unpaid',
          date: '2024-02-01', notes: ''
        },
      ];
      demoInvoices.forEach(i => invoicesDB.add(i));
    }
  }

  if (getAll<Expense>(DB_KEYS.expenses).length === 0) {
    const demoExpenses: Omit<Expense, 'id' | 'createdAt'>[] = [
      { category: 'إيجار', description: 'إيجار المعرض الشهري', amount: 5000, date: '2024-01-01', paymentMethod: 'تحويل بنكي', reference: 'RENT-001' },
      { category: 'رواتب', description: 'رواتب الموظفين - يناير', amount: 15000, date: '2024-01-28', paymentMethod: 'تحويل بنكي', reference: 'SAL-001' },
      { category: 'مرافق', description: 'فاتورة كهرباء', amount: 800, date: '2024-01-15', paymentMethod: 'سداد', reference: 'ELEC-001' },
      { category: 'نقل', description: 'شحن بضائع من المصنع', amount: 1200, date: '2024-01-12', paymentMethod: 'نقد', reference: 'SHIP-001' },
      { category: 'تسويق', description: 'حملة إعلانية سوشيال ميديا', amount: 2000, date: '2024-01-20', paymentMethod: 'بطاقة ائتمان', reference: 'MKT-001' },
      { category: 'صيانة', description: 'صيانة سيارة التوصيل', amount: 600, date: '2024-02-05', paymentMethod: 'نقد', reference: 'MAINT-001' },
    ];
    demoExpenses.forEach(e => expensesDB.add(e));
  }
}
