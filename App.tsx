import React, { useState, useEffect } from 'react';
import { ViewState, User, Task, Transaction, FileData, AppSettings } from './types';
import Sidebar from './components/Sidebar';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import TaskManager from './components/TaskManager';
import MoneyManager from './components/MoneyManager';
import FileManager from './components/FileManager';
import Profile from './components/Profile';
import Settings from './components/Settings';
import { Menu } from 'lucide-react';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Data State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [files, setFiles] = useState<FileData[]>([]);

  // Init - Check Auth & Load Theme
  useEffect(() => {
    try {
      const savedUserStr = localStorage.getItem('active_user');
      if (savedUserStr) {
        const allUsers = JSON.parse(localStorage.getItem('users') || '{}');
        const activeUser = allUsers[savedUserStr];
        if (activeUser) {
          setUser(activeUser);
          loadUserData(activeUser.username);
          if (activeUser.settings?.theme) {
            applyTheme(activeUser.settings.theme);
          }
        }
      }
    } catch (e) {
      console.error("Failed to load initial state", e);
    }
  }, []);

  const loadUserData = (username: string) => {
    try {
      const loadedTasks = JSON.parse(localStorage.getItem(`tasks_${username}`) || '[]');
      // Ensure legacy tasks have a priority
      const sanitizedTasks = loadedTasks.map((t: any) => ({
        ...t,
        priority: t.priority || 'medium'
      }));
      setTasks(sanitizedTasks);

      setTransactions(JSON.parse(localStorage.getItem(`trans_${username}`) || '[]'));
      setFiles(JSON.parse(localStorage.getItem(`files_${username}`) || '[]'));
    } catch (e) {
      console.error("Error loading user data", e);
      setTasks([]);
      setTransactions([]);
      setFiles([]);
    }
  };

  const saveUserData = (key: string, data: any) => {
    if (!user) return;
    try {
      localStorage.setItem(`${key}_${user.username}`, JSON.stringify(data));
    } catch (e) {
      console.error("Error saving data", e);
    }
  };

  const applyTheme = (theme: 'light' | 'dark') => {
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  };

  // --- Handlers ---

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('active_user', loggedInUser.username);
    loadUserData(loggedInUser.username);
    applyTheme(loggedInUser.settings.theme);
  };

  const handleLogout = () => {
    localStorage.removeItem('active_user');
    setUser(null);
    setCurrentView('dashboard');
    document.body.classList.remove('dark');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    users[updatedUser.username] = updatedUser;
    localStorage.setItem('users', JSON.stringify(users));
  };

  const updateSettings = (newSettings: AppSettings) => {
    if (!user) return;
    const updatedUser = { ...user, settings: newSettings };
    updateUser(updatedUser);
    applyTheme(newSettings.theme);
  };

  // Data Handlers
  const addTask = (title: string, date: string, priority: 'low' | 'medium' | 'high') => {
    const newTask: Task = { id: Date.now(), title, date, priority, completed: false };
    const newTasks = [newTask, ...tasks];
    setTasks(newTasks);
    saveUserData('tasks', newTasks);
  };

  const toggleTask = (id: number) => {
    const newTasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(newTasks);
    saveUserData('tasks', newTasks);
  };

  const deleteTask = (id: number) => {
    const newTasks = tasks.filter(t => t.id !== id);
    setTasks(newTasks);
    saveUserData('tasks', newTasks);
  };

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTrans = { ...t, id: Date.now() };
    const newTransactions = [newTrans, ...transactions];
    setTransactions(newTransactions);
    saveUserData('trans', newTransactions);
  };

  const deleteTransaction = (id: number) => {
    const newTransactions = transactions.filter(t => t.id !== id);
    setTransactions(newTransactions);
    saveUserData('trans', newTransactions);
  };

  const editTransaction = (id: number, updatedData: Omit<Transaction, 'id'>) => {
    const newTransactions = transactions.map(t => 
      t.id === id ? { ...updatedData, id } : t
    );
    setTransactions(newTransactions);
    saveUserData('trans', newTransactions);
  };

  const addFile = (file: FileData) => {
    const newFiles = [file, ...files];
    setFiles(newFiles);
    saveUserData('files', newFiles);
  };

  const deleteFile = (id: number) => {
    const newFiles = files.filter(f => f.id !== id);
    setFiles(newFiles);
    saveUserData('files', newFiles);
  };

  // --- Render ---

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard tasks={tasks} transactions={transactions} files={files} />;
      case 'tasks':
        return <TaskManager tasks={tasks} addTask={addTask} toggleTask={toggleTask} deleteTask={deleteTask} />;
      case 'finance':
        return <MoneyManager 
          transactions={transactions} 
          addTransaction={addTransaction} 
          deleteTransaction={deleteTransaction} 
          editTransaction={editTransaction}
          user={user}
        />;
      case 'files':
        return <FileManager files={files} addFile={addFile} deleteFile={deleteFile} user={user.username} />;
      case 'profile':
        return <Profile user={user} updateUser={updateUser} logout={handleLogout} />;
      case 'settings':
        return <Settings settings={user.settings} updateSettings={updateSettings} />;
      default:
        return <Dashboard tasks={tasks} transactions={transactions} files={files} />;
    }
  };

  const getHeaderTitle = () => {
    switch(currentView) {
      case 'dashboard': return 'Dashboard';
      case 'tasks': return 'Task Manager';
      case 'finance': return 'Money Manager';
      case 'files': return 'My Files';
      case 'profile': return 'My Profile';
      case 'settings': return 'Settings';
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        isMobileMenuOpen={isMobileMenuOpen}
        closeMobileMenu={() => setIsMobileMenuOpen(false)}
      />
      
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full relative">
        {/* Header */}
        <header className="h-16 shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-8 z-30">
          <div className="flex items-center gap-3">
             <button 
              className="md:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              onClick={() => setIsMobileMenuOpen(true)}
             >
               <Menu size={24} />
             </button>
             <h1 className="text-xl font-bold tracking-tight">{getHeaderTitle()}</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end mr-2">
              <span className="text-sm font-semibold">{user.name}</span>
              <span className="text-xs text-slate-500 capitalize">{user.settings.theme} Mode</span>
            </div>
            <div className="h-9 w-9 rounded-full bg-primary-100 dark:bg-primary-900 overflow-hidden border border-slate-200 dark:border-slate-700">
               <img 
                 src={user.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2563eb&color=fff`} 
                 alt="Profile" 
                 className="w-full h-full object-cover" 
               />
            </div>
          </div>
        </header>

        {/* Content Scroll Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
           <div className="max-w-6xl mx-auto animate-fade-in pb-10">
              {renderView()}
           </div>
        </main>
      </div>
    </div>
  );
}

export default App;