import React, { useState, useEffect, useMemo } from 'react';
import { 
  AppView, Product, Contact, SaleInvoice, PurchaseInvoice, 
  AccountingDocument, CheckItem, WorkshopOrder, StoreSettings, 
  CashBox, BankAccount, CheckStatus, GoldRate, DebtItem, PosTerminal,
  ColleagueLedgerTransaction
} from './types';
import { 
  getStoredProducts, saveProducts, deleteProduct,
  getStoredContacts, saveContacts, deleteContact,
  getStoredInvoices, issueSaleInvoice, updateInvoice, deleteInvoice,
  getStoredPurchases, savePurchaseInvoice, deletePurchaseInvoice, 
  getStoredAccountingDocs, saveAccountingDocument, deleteAccountingDocument,
  getStoredChecks, saveCheck, updateCheckStatus, deleteStoredCheck,
  getStoredWorkshopOrders, saveWorkshopOrder, deleteWorkshopOrder, updateWorkshopOrderStatus, 
  getStoredSettings, saveSettings, 
  getStoredAuditLogs, 
  getStoredCashboxes, 
  getStoredBankAccounts,
  getStoredRates,
  updateStoredRate,
  saveProductsBulk,
  getStoredDebts,
  saveDebt,
  deleteDebt,
  settleDebt,
  getStoredPosTerminals,
  savePosTerminal,
  deletePosTerminal,
  saveBankAccount,
  deleteBankAccount,
  saveCashbox,
  deleteCashbox,
  transferFunds,
  getStoredCalendarTasks,
  saveCalendarTask,
  toggleCalendarTask,
  deleteCalendarTask,
  getStoredColleagueTransactions,
  saveColleagueTransaction,
  deleteColleagueTransaction
} from './services/storageService';
import { PersianCalendarTask } from './types/calendar';
import { fetchLiveGoldRates } from './services/rateService';
import { authService, AuthUser } from './services/authService';
import { computeAllMaturityAlarms } from './services/alarmService';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ScaleModal } from './components/ScaleModal';
import { InvoicePrintModal } from './components/InvoicePrintModal';
import { GoldTagPrintModal } from './components/GoldTagPrintModal';
import { ContactStatementModal } from './components/ContactStatementModal';
import { MaturityAlarmHubModal } from './components/alarms/MaturityAlarmHubModal';

import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';
import { SalesView } from './views/SalesView';
import { InvoicesView } from './views/InvoicesView';
import { PurchasesView } from './views/PurchasesView';
import { InventoryView } from './views/InventoryView';
import { ContactsView } from './views/ContactsView';
import { TreasuryView } from './views/TreasuryView';
import { AccountingView } from './views/AccountingView';
import { WorkshopView } from './views/WorkshopView';
import { CalculatorView } from './views/CalculatorView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';
import { DebtsView } from './views/DebtsView';
import { AccountsView } from './views/AccountsView';
import { DeveloperInfoView } from './views/DeveloperInfoView';
import { ProfileView } from './views/ProfileView';
import { CurrencyProvider } from './utils/currencyHelper';

export default function App() {
  // Authentication State - starts from stored session token if valid
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    return authService.getCurrentUser();
  });

  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  
  // Real-time market gold rate (Toman per gram 18K)
  const [goldRate18k, setGoldRate18k] = useState<number>(19040000);
  const [rates, setRates] = useState<GoldRate[]>(getStoredRates());
  const [isFetchingRates, setIsFetchingRates] = useState<boolean>(false);

  // App Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [invoices, setInvoices] = useState<SaleInvoice[]>([]);
  const [purchases, setPurchases] = useState<PurchaseInvoice[]>([]);
  const [accountingDocs, setAccountingDocs] = useState<AccountingDocument[]>([]);
  const [checks, setChecks] = useState<CheckItem[]>([]);
  const [workshopOrders, setWorkshopOrders] = useState<WorkshopOrder[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(getStoredSettings());
  const [cashboxes, setCashboxes] = useState<CashBox[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [debts, setDebts] = useState<DebtItem[]>([]);
  const [posTerminals, setPosTerminals] = useState<PosTerminal[]>([]);
  const [calendarTasks, setCalendarTasks] = useState<PersianCalendarTask[]>(getStoredCalendarTasks());
  const [auditLogs, setAuditLogs] = useState(getStoredAuditLogs());
  const [colleagueTransactions, setColleagueTransactions] = useState<ColleagueLedgerTransaction[]>(getStoredColleagueTransactions());

  // Modals
  const [isScaleModalOpen, setIsScaleModalOpen] = useState<boolean>(false);
  const [scaleCallback, setScaleCallback] = useState<((w: number) => void) | null>(null);

  const [printInvoice, setPrintInvoice] = useState<SaleInvoice | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);

  const [printTagProduct, setPrintTagProduct] = useState<Product | null>(null);
  const [isTagModalOpen, setIsTagModalOpen] = useState<boolean>(false);

  const [statementContact, setStatementContact] = useState<Contact | null>(null);
  const [isStatementModalOpen, setIsStatementModalOpen] = useState<boolean>(false);

  const [isAlarmHubOpen, setIsAlarmHubOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Compute all unified maturity alarms (Checks, Gold debts, Workshop orders, Colleague commitments)
  const maturityAlarms = useMemo(() => {
    return computeAllMaturityAlarms(
      checks,
      debts,
      workshopOrders,
      contacts,
      bankAccounts,
      goldRate18k,
      settings
    );
  }, [checks, debts, workshopOrders, contacts, bankAccounts, goldRate18k, settings]);

  // Function to load live rates from TGJU API
  const refreshRatesFromAPI = async () => {
    setIsFetchingRates(true);
    try {
      const liveList = await fetchLiveGoldRates();
      if (liveList && liveList.length > 0) {
        setRates(liveList);
        const g18k = liveList.find(r => r.assetType === 'gold_18k');
        if (g18k && g18k.price > 0) {
          setGoldRate18k(g18k.price);
        }
      }
    } catch (err) {
      console.error('Failed to sync live rates:', err);
    } finally {
      setIsFetchingRates(false);
    }
  };

  const handleUpdateRate = (assetType: string, newPrice: number) => {
    const updated = updateStoredRate(assetType, newPrice);
    setRates(updated);
    if (assetType === 'gold_18k') {
      setGoldRate18k(newPrice);
    }
  };

  // Initial Load from local storage and fetch live rates
  const reloadAllData = () => {
    setProducts(getStoredProducts());
    setContacts(getStoredContacts());
    setInvoices(getStoredInvoices());
    setPurchases(getStoredPurchases());
    setAccountingDocs(getStoredAccountingDocs());
    setChecks(getStoredChecks());
    setWorkshopOrders(getStoredWorkshopOrders());
    setSettings(getStoredSettings());
    setCashboxes(getStoredCashboxes());
    setBankAccounts(getStoredBankAccounts());
    setDebts(getStoredDebts());
    setPosTerminals(getStoredPosTerminals());
    setCalendarTasks(getStoredCalendarTasks());
    setAuditLogs(getStoredAuditLogs());
    setRates(getStoredRates());
    setColleagueTransactions(getStoredColleagueTransactions());
  };

  const handleAddColleagueTransaction = (tx: ColleagueLedgerTransaction) => {
    saveColleagueTransaction(tx);
    setColleagueTransactions(getStoredColleagueTransactions());
    setContacts(getStoredContacts());
    setAuditLogs(getStoredAuditLogs());
  };

  const handleDeleteColleagueTransaction = (id: string) => {
    deleteColleagueTransaction(id);
    setColleagueTransactions(getStoredColleagueTransactions());
    setContacts(getStoredContacts());
    setAuditLogs(getStoredAuditLogs());
  };

  const handleAddCalendarTask = (task: Omit<PersianCalendarTask, 'id' | 'createdAt'>) => {
    saveCalendarTask(task);
    setCalendarTasks(getStoredCalendarTasks());
    setAuditLogs(getStoredAuditLogs());
  };

  const handleToggleCalendarTask = (taskId: string) => {
    toggleCalendarTask(taskId);
    setCalendarTasks(getStoredCalendarTasks());
    setAuditLogs(getStoredAuditLogs());
  };

  const handleDeleteCalendarTask = (taskId: string) => {
    deleteCalendarTask(taskId);
    setCalendarTasks(getStoredCalendarTasks());
    setAuditLogs(getStoredAuditLogs());
  };

  // Sync Theme with document root and body elements
  useEffect(() => {
    const activeTheme = settings?.theme || 'night';
    document.documentElement.setAttribute('data-theme', activeTheme);
    document.body.setAttribute('data-theme', activeTheme);
    
    // Add smooth transition helper class
    document.documentElement.classList.add('theme-transition');
    
    if (activeTheme === 'day') {
      document.documentElement.classList.add('theme-day');
      document.documentElement.classList.remove('theme-night');
      document.body.classList.add('theme-day');
      document.body.classList.remove('theme-night');
    } else {
      document.documentElement.classList.add('theme-night');
      document.documentElement.classList.remove('theme-day');
      document.body.classList.add('theme-night');
      document.body.classList.remove('theme-day');
    }
  }, [settings?.theme]);

  useEffect(() => {
    // Verify session validity with backend/storage
    authService.verifySession().then((user) => {
      if (!user) {
        setCurrentUser(null);
      }
    });

    reloadAllData();
    refreshRatesFromAPI();

    // Auto refresh live rates every 45 seconds
    const interval = setInterval(() => {
      refreshRatesFromAPI();
    }, 45000);

    return () => clearInterval(interval);
  }, []);

  // Keyboard Shortcuts (F1-F10)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        setCurrentView('sales');
      } else if (e.key === 'F2') {
        e.preventDefault();
        setCurrentView('purchases');
      } else if (e.key === 'F3') {
        e.preventDefault();
        setCurrentView('invoices');
      } else if (e.key === 'F4') {
        e.preventDefault();
        setCurrentView('inventory');
      } else if (e.key === 'F5') {
        e.preventDefault();
        setCurrentView('debts');
      } else if (e.key === 'F6') {
        e.preventDefault();
        setCurrentView('calculator');
      } else if (e.key === 'F7') {
        e.preventDefault();
        setIsScaleModalOpen(true);
      } else if (e.key === 'F8') {
        e.preventDefault();
        setCurrentView('accounts');
      } else if (e.key === 'F9') {
        e.preventDefault();
        setCurrentView('reports');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scale Modal Launcher
  const handleOpenScaleForField = (callback: (weight: number) => void) => {
    setScaleCallback(() => callback);
    setIsScaleModalOpen(true);
  };

  const handleApplyWeight = (weight: number) => {
    if (scaleCallback) {
      scaleCallback(weight);
    }
  };

  // Handlers
  const handleIssueSaleInvoice = (invoice: SaleInvoice) => {
    issueSaleInvoice(invoice);
    reloadAllData();
    setPrintInvoice(invoice);
    setIsPrintModalOpen(true);
  };

  const handleUpdateInvoice = (invoice: SaleInvoice) => {
    updateInvoice(invoice);
    reloadAllData();
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    deleteInvoice(invoiceId);
    reloadAllData();
  };

  const handleSavePurchase = (purchase: PurchaseInvoice, newProducts?: Product[]) => {
    savePurchaseInvoice(purchase, newProducts);
    reloadAllData();
  };

  const handleDeletePurchase = (purchaseId: string) => {
    deletePurchaseInvoice(purchaseId);
    reloadAllData();
  };

  const handleSaveProduct = (prod: Product) => {
    const existing = products.find(p => p.id === prod.id);
    let updated: Product[];
    if (existing) {
      updated = products.map(p => p.id === prod.id ? prod : p);
    } else {
      updated = [prod, ...products];
    }
    saveProducts(updated);
    reloadAllData();
  };

  const handleSaveProductsBulk = (newProds: Product[]) => {
    saveProductsBulk(newProds);
    reloadAllData();
  };

  const handleDeleteProduct = (id: string) => {
    deleteProduct(id);
    reloadAllData();
  };

  const handleSaveContact = (contact: Contact) => {
    const existing = contacts.find(c => c.id === contact.id);
    let updated: Contact[];
    if (existing) {
      updated = contacts.map(c => c.id === contact.id ? contact : c);
    } else {
      updated = [contact, ...contacts];
    }
    saveContacts(updated);
    reloadAllData();
  };

  const handleDeleteContact = (contactId: string) => {
    deleteContact(contactId);
    reloadAllData();
  };

  const handleSaveCheck = (check: CheckItem) => {
    saveCheck(check);
    reloadAllData();
  };

  const handleUpdateCheckStatus = (
    id: string, 
    status: CheckStatus, 
    targetAccountId?: string, 
    targetType?: 'bank' | 'cash'
  ) => {
    updateCheckStatus(id, status, targetAccountId, targetType);
    reloadAllData();
  };

  const handleDeleteCheck = (checkId: string) => {
    deleteStoredCheck(checkId);
    reloadAllData();
  };

  const handleSaveAccountingDoc = (doc: AccountingDocument) => {
    saveAccountingDocument(doc);
    reloadAllData();
  };

  const handleDeleteAccountingDoc = (docId: string) => {
    deleteAccountingDocument(docId);
    reloadAllData();
  };

  const handleSaveWorkshopOrder = (order: WorkshopOrder) => {
    saveWorkshopOrder(order);
    reloadAllData();
  };

  const handleDeleteWorkshopOrder = (orderId: string) => {
    deleteWorkshopOrder(orderId);
    reloadAllData();
  };

  const handleUpdateWorkshopStatus = (id: string, status: WorkshopOrder['status']) => {
    updateWorkshopOrderStatus(id, status);
    reloadAllData();
  };

  const handleSaveSettings = (newSettings: StoreSettings) => {
    saveSettings(newSettings);
    setSettings(newSettings);
    reloadAllData();
  };

  // Debts Handlers
  const handleAddDebt = (debt: DebtItem) => {
    saveDebt(debt);
    reloadAllData();
  };

  const handleUpdateDebt = (debt: DebtItem) => {
    saveDebt(debt);
    reloadAllData();
  };

  const handleDeleteDebt = (id: string) => {
    deleteDebt(id);
    reloadAllData();
  };

  const handleSettleDebt = (
    debtId: string,
    settleAmount: number,
    settleGoldWeight?: number,
    paymentMethod: 'cash' | 'bank' | 'gold' | 'discount' = 'cash',
    targetAccountId?: string,
    notes?: string
  ) => {
    settleDebt(debtId, settleAmount, settleGoldWeight, paymentMethod, targetAccountId, notes);
    reloadAllData();
  };

  const handleUpdateDebtDueDate = (debtId: string, newDueDate: string) => {
    const existing = debts.find(d => d.id === debtId);
    if (existing) {
      handleUpdateDebt({
        ...existing,
        dueDate: newDueDate,
        status: 'active'
      });
    }
  };

  const handleSettleDebtFromAlarm = (debtId: string) => {
    setCurrentView('debts');
    setIsAlarmHubOpen(false);
  };

  // Accounts & POS Handlers
  const handleAddBankAccount = (account: BankAccount) => {
    saveBankAccount(account);
    reloadAllData();
  };

  const handleUpdateBankAccount = (account: BankAccount) => {
    saveBankAccount(account);
    reloadAllData();
  };

  const handleDeleteBankAccount = (id: string) => {
    deleteBankAccount(id);
    reloadAllData();
  };

  const handleAddPosTerminal = (pos: PosTerminal) => {
    savePosTerminal(pos);
    reloadAllData();
  };

  const handleUpdatePosTerminal = (pos: PosTerminal) => {
    savePosTerminal(pos);
    reloadAllData();
  };

  const handleDeletePosTerminal = (id: string) => {
    deletePosTerminal(id);
    reloadAllData();
  };

  const handleAddCashBox = (cashbox: CashBox) => {
    saveCashbox(cashbox);
    reloadAllData();
  };

  const handleUpdateCashBox = (cashbox: CashBox) => {
    saveCashbox(cashbox);
    reloadAllData();
  };

  const handleDeleteCashBox = (id: string) => {
    deleteCashbox(id);
    reloadAllData();
  };

  const handleToggleTheme = () => {
    const nextTheme: 'night' | 'day' = settings.theme === 'day' ? 'night' : 'day';
    const updatedSettings: StoreSettings = {
      ...settings,
      theme: nextTheme,
    };
    handleSaveSettings(updatedSettings);
  };

  const handleTransferFunds = (fromType: 'bank' | 'cash', fromId: string, toType: 'bank' | 'cash', toId: string, amount: number, desc?: string) => {
    transferFunds(fromType, fromId, toType, toId, amount, desc);
    reloadAllData();
  };

  const handleOpenPrintModal = (invoice: SaleInvoice) => {
    setPrintInvoice(invoice);
    setIsPrintModalOpen(true);
  };

  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    await authService.logout();
    setCurrentUser(null);
  };

  // If user is not logged in, show Login view
  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <CurrencyProvider initialUnit={settings?.currencyUnit || 'toman'} onUnitChange={(unit) => setSettings(prev => ({ ...prev, currencyUnit: unit }))}>
      <div 
        data-theme={settings.theme || 'night'}
        className={`flex h-screen font-sans antialiased overflow-hidden select-none transition-colors duration-300 ${
          settings.theme === 'day' 
            ? 'theme-day bg-[#f0f4f8] text-[#0f172a]' 
            : 'theme-night bg-slate-950 text-slate-100'
        }`} 
        dir="rtl"
      >
        {/* Sidebar Navigation */}
        <Sidebar 
          currentView={currentView} 
          onSelectView={setCurrentView}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          quickCounts={{
            invoicesCount: invoices.length,
            productsCount: products.filter(p => p.status === 'available').length,
            contactsCount: contacts.length,
            checksCount: checks.filter(c => c.status === 'received' || c.status === 'in_clearing').length,
            debtsCount: debts.filter(d => d.status === 'active' || d.status === 'overdue').length,
            accountsCount: bankAccounts.length + posTerminals.length,
          }}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          {/* Top Header */}
          <Header
            rates={rates}
            goldRate18k={goldRate18k}
            isFetchingRates={isFetchingRates}
            currentUser={currentUser}
            currentTheme={settings.theme || 'night'}
            onToggleTheme={handleToggleTheme}
            checks={checks}
            products={products}
            debts={debts}
            maturityAlarms={maturityAlarms}
            calendarTasks={calendarTasks}
            onAddCalendarTask={handleAddCalendarTask}
            onToggleCalendarTask={handleToggleCalendarTask}
            onDeleteCalendarTask={handleDeleteCalendarTask}
            onRefreshRates={refreshRatesFromAPI}
            onUpdateGoldRate={setGoldRate18k}
            onOpenScale={() => setIsScaleModalOpen(true)}
            onOpenSales={() => setCurrentView('sales')}
            onOpenPurchases={() => setCurrentView('purchases')}
            onOpenDebts={() => setCurrentView('debts')}
            onOpenCalculator={() => setCurrentView('calculator')}
            onOpenAlarmHub={() => setIsAlarmHubOpen(true)}
            onNavigate={(tab: any) => setCurrentView(tab)}
            onLogout={handleLogout}
            onToggleMobileMenu={() => setIsMobileMenuOpen(prev => !prev)}
          />

          {/* Scrollable View Canvas */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950/60">
            <div className="max-w-7xl mx-auto">
              {currentView === 'dashboard' && (
                <DashboardView
                  currentTheme={settings.theme || 'night'}
                  rates={rates}
                  invoices={invoices}
                  purchases={purchases}
                  products={products}
                  contacts={contacts}
                  checks={checks}
                  debts={debts}
                  maturityAlarms={maturityAlarms}
                  goldRate18k={goldRate18k}
                  isFetchingRates={isFetchingRates}
                  onRefreshRates={refreshRatesFromAPI}
                  onUpdateRate={handleUpdateRate}
                  onNavigate={(tab: any) => setCurrentView(tab)}
                  onOpenScale={() => setIsScaleModalOpen(true)}
                  onOpenAlarmHub={() => setIsAlarmHubOpen(true)}
                  onPrintInvoice={handleOpenPrintModal}
                  onReloadData={reloadAllData}
                  settings={settings}
                  onUpdateSettings={handleSaveSettings}
                />
              )}

              {currentView === 'sales' && (
                <SalesView
                  products={products}
                  contacts={contacts}
                  cashboxes={cashboxes}
                  bankAccounts={bankAccounts}
                  posTerminals={posTerminals}
                  goldRate18k={goldRate18k}
                  onIssueInvoice={handleIssueSaleInvoice}
                  onOpenScaleForField={handleOpenScaleForField}
                  onPrintInvoice={handleOpenPrintModal}
                />
              )}

              {currentView === 'invoices' && (
                <InvoicesView
                  invoices={invoices}
                  contacts={contacts}
                  products={products}
                  bankAccounts={bankAccounts}
                  cashboxes={cashboxes}
                  posTerminals={posTerminals}
                  goldRate18k={goldRate18k}
                  onPrintInvoice={handleOpenPrintModal}
                  onDeleteInvoice={handleDeleteInvoice}
                  onUpdateInvoice={handleUpdateInvoice}
                  onOpenScaleForField={handleOpenScaleForField}
                  onNavigateToNewSale={() => setCurrentView('sales')}
                />
              )}

              {currentView === 'purchases' && (
                <PurchasesView
                  contacts={contacts}
                  cashboxes={cashboxes}
                  bankAccounts={bankAccounts}
                  goldRate18k={goldRate18k}
                  onSavePurchase={handleSavePurchase}
                  onOpenScaleForField={handleOpenScaleForField}
                  purchasesHistory={purchases}
                  onDeletePurchase={handleDeletePurchase}
                />
              )}

              {currentView === 'debts' && (
                <DebtsView
                  debts={debts}
                  contacts={contacts}
                  cashboxes={cashboxes}
                  bankAccounts={bankAccounts}
                  settings={settings}
                  goldRate18k={goldRate18k}
                  onAddDebt={handleAddDebt}
                  onUpdateDebt={handleUpdateDebt}
                  onDeleteDebt={handleDeleteDebt}
                  onSettleDebt={handleSettleDebt}
                />
              )}

              {currentView === 'inventory' && (
                <InventoryView
                  products={products}
                  onSaveProduct={handleSaveProduct}
                  onSaveProductsBulk={handleSaveProductsBulk}
                  onDeleteProduct={handleDeleteProduct}
                  onOpenScaleForField={handleOpenScaleForField}
                  goldPrice18k={goldRate18k}
                  operatorName={settings.storeName || 'مدیریت طلافروشی'}
                  onPrintTag={(prod) => {
                    setPrintTagProduct(prod);
                    setIsTagModalOpen(true);
                  }}
                />
              )}

              {currentView === 'contacts' && (
                <ContactsView
                  contacts={contacts}
                  goldRate18k={goldRate18k}
                  invoices={invoices}
                  purchases={purchases}
                  debts={debts}
                  checks={checks}
                  workshopOrders={workshopOrders}
                  accountingDocs={accountingDocs}
                  bankAccounts={bankAccounts}
                  cashboxes={cashboxes}
                  settings={settings}
                  colleagueTransactions={colleagueTransactions}
                  onSaveContact={handleSaveContact}
                  onDeleteContact={handleDeleteContact}
                  onReloadData={reloadAllData}
                  onAddColleagueTransaction={handleAddColleagueTransaction}
                  onDeleteColleagueTransaction={handleDeleteColleagueTransaction}
                  onOpenStatement={(cont) => {
                    setStatementContact(cont);
                    setIsStatementModalOpen(true);
                  }}
                />
              )}

              {currentView === 'accounts' && (
                <AccountsView
                  bankAccounts={bankAccounts}
                  posTerminals={posTerminals}
                  cashboxes={cashboxes}
                  onAddBankAccount={handleAddBankAccount}
                  onUpdateBankAccount={handleUpdateBankAccount}
                  onDeleteBankAccount={handleDeleteBankAccount}
                  onAddPosTerminal={handleAddPosTerminal}
                  onUpdatePosTerminal={handleUpdatePosTerminal}
                  onDeletePosTerminal={handleDeletePosTerminal}
                  onAddCashBox={handleAddCashBox}
                  onUpdateCashBox={handleUpdateCashBox}
                  onDeleteCashBox={handleDeleteCashBox}
                  onTransferFunds={handleTransferFunds}
                />
              )}

              {currentView === 'treasury' && (
                <TreasuryView
                  cashboxes={cashboxes}
                  bankAccounts={bankAccounts}
                  checks={checks}
                  contacts={contacts}
                  onSaveCheck={handleSaveCheck}
                  onUpdateCheckStatus={handleUpdateCheckStatus}
                  onDeleteCheck={handleDeleteCheck}
                />
              )}

              {currentView === 'accounting' && (
                <AccountingView
                  documents={accountingDocs}
                  contacts={contacts}
                  products={products}
                  bankAccounts={bankAccounts}
                  cashboxes={cashboxes}
                  goldRate18k={goldRate18k}
                  onSaveDocument={handleSaveAccountingDoc}
                  onDeleteDocument={handleDeleteAccountingDoc}
                  onSaveContact={handleSaveContact}
                />
              )}

              {currentView === 'workshop' && (
                <WorkshopView
                  orders={workshopOrders}
                  contacts={contacts}
                  goldRate18k={goldRate18k}
                  onSaveOrder={handleSaveWorkshopOrder}
                  onDeleteOrder={handleDeleteWorkshopOrder}
                  onAddProductToInventory={handleSaveProduct}
                />
              )}

              {currentView === 'calculator' && (
                <CalculatorView goldRate18k={goldRate18k} />
              )}

              {currentView === 'reports' && (
                <ReportsView
                  invoices={invoices}
                  products={products}
                  contacts={contacts}
                  debts={debts}
                  purchases={purchases}
                  bankAccounts={bankAccounts}
                  cashboxes={cashboxes}
                  checks={checks}
                  accountingDocs={accountingDocs}
                  workshopOrders={workshopOrders}
                  posTerminals={posTerminals}
                  rates={rates}
                  settings={settings}
                  goldRate18k={goldRate18k}
                />
              )}

              {currentView === 'developer_info' && (
                <DeveloperInfoView />
              )}

              {currentView === 'profile' && (
                <ProfileView
                  currentUser={currentUser}
                  settings={settings}
                  invoices={invoices}
                  onUpdateUser={(updatedUser) => {
                    setCurrentUser(updatedUser);
                  }}
                  onUpdateSettings={(updatedSettings) => {
                    handleSaveSettings(updatedSettings);
                  }}
                  onNavigate={setCurrentView}
                />
              )}

              {currentView === 'settings' && (
                <SettingsView
                  settings={settings}
                  auditLogs={auditLogs}
                  onSaveSettings={handleSaveSettings}
                  onRefreshData={reloadAllData}
                  onOpenAlarmHub={() => setIsAlarmHubOpen(true)}
                />
              )}
            </div>
          </main>
        </div>

        {/* Global Modals */}
        <ScaleModal
          isOpen={isScaleModalOpen}
          onClose={() => {
            setIsScaleModalOpen(false);
            setScaleCallback(null);
          }}
          onApplyWeight={handleApplyWeight}
        />

        <InvoicePrintModal
          isOpen={isPrintModalOpen}
          invoice={printInvoice}
          settings={settings}
          onClose={() => {
            setIsPrintModalOpen(false);
            setPrintInvoice(null);
          }}
        />

        <GoldTagPrintModal
          isOpen={isTagModalOpen}
          product={printTagProduct}
          settings={settings}
          onClose={() => {
            setIsTagModalOpen(false);
            setPrintTagProduct(null);
          }}
        />

        <ContactStatementModal
          isOpen={isStatementModalOpen}
          contact={statementContact}
          invoices={invoices}
          purchases={purchases}
          settings={settings}
          onClose={() => {
            setIsStatementModalOpen(false);
            setStatementContact(null);
          }}
        />

        {/* Unified Smart Maturity Alarms Hub */}
        <MaturityAlarmHubModal
          isOpen={isAlarmHubOpen}
          onClose={() => setIsAlarmHubOpen(false)}
          alarms={maturityAlarms}
          goldRate18k={goldRate18k}
          bankAccounts={bankAccounts}
          onUpdateCheckStatus={handleUpdateCheckStatus}
          onUpdateDebtDueDate={handleUpdateDebtDueDate}
          onSettleDebt={handleSettleDebtFromAlarm}
          onNavigate={(tab) => {
            setIsAlarmHubOpen(false);
            setCurrentView(tab as AppView);
          }}
        />
      </div>
    </CurrencyProvider>
  );
}
