
export type ViewState = 'dashboard' | 'tasks' | 'finance' | 'files' | 'profile' | 'settings';

export interface User {
  username: string;
  name: string;
  password?: string; // stored in localstorage for demo purposes
  photo?: string;
  logo?: string;
  settings: AppSettings;
}

export interface AppSettings {
  reminderEnabled: boolean;
  reminderTime: string;
  theme: 'light' | 'dark';
}

export interface Task {
  id: number;
  title: string;
  date: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: number;
  amount: number;
  type: TransactionType;
  category: string;
  note: string;
  date: string;
}

export interface FileData {
  id: number;
  owner: string;
  name: string;
  type: string;
  size: string;
  date: string;
  content: string; // Base64 string
}

export const CATEGORIES = ['Food', 'Bills', 'Transport', 'Shopping', 'Health', 'Salary', 'Investment', 'Other'];
