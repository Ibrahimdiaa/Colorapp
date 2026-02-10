export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  type: 'customer' | 'supplier';
  balance: number;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  code: string;
  category: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  unit: string;
  createdAt: string;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Invoice {
  id: string;
  number: string;
  type: 'sale' | 'purchase';
  clientId: string;
  clientName: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paid: number;
  status: 'paid' | 'partial' | 'unpaid';
  date: string;
  notes: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  paymentMethod: string;
  reference: string;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  number: string;
  date: string;
  description: string;
  entries: {
    account: string;
    debit: number;
    credit: number;
  }[];
  createdAt: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  balance: number;
}

export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: 'admin' | 'user';
  email: string;
  createdAt: string;
  lastLogin?: string;
}

export type Page = 'dashboard' | 'clients' | 'products' | 'invoices' | 'expenses' | 'journal' | 'reports' | 'users' | 'settings';
