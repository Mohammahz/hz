import React, { useState, useMemo } from 'react';
import { 
  Users, Plus, Search, Phone, Wallet, Scale, UserCheck, Edit3, X, 
  FileText, Trash2, AlertTriangle, Download, ArrowUpRight, ArrowDownLeft, 
  Sparkles, ShieldCheck, Tag, ExternalLink, Send, Grid, List, 
  Building2, CheckCircle2, Coins, ArrowRightLeft, CreditCard, ChevronDown, Check, Copy,
  Briefcase
} from 'lucide-react';
import { 
  Contact, ContactType, ContactCreditStatus, SaleInvoice, 
  PurchaseInvoice, DebtItem, CheckItem, WorkshopOrder, 
  AccountingDocument, StoreSettings, BankAccount, CashBox,
  ColleagueLedgerTransaction
} from '../types';
import { useCurrency } from '../utils/currencyHelper';
import { exportContactsToCSV } from '../utils/exportUtils';
import { ContactProfileModal } from '../components/ContactProfileModal';
import { ContactFormModal } from '../components/ContactFormModal';
import { ColleagueDualLedgerModal } from '../components/contacts/ColleagueDualLedgerModal';

interface ContactsViewProps {
  contacts: Contact[];
  goldRate18k?: number;
  invoices?: SaleInvoice[];
  purchases?: PurchaseInvoice[];
  debts?: DebtItem[];
  checks?: CheckItem[];
  workshopOrders?: WorkshopOrder[];
  accountingDocs?: AccountingDocument[];
  bankAccounts?: BankAccount[];
  cashboxes?: CashBox[];
  settings?: StoreSettings;
  colleagueTransactions?: ColleagueLedgerTransaction[];
  onSaveContact: (contact: Contact) => void;
  onDeleteContact?: (contactId: string) => void;
  onOpenStatement?: (contact: Contact) => void;
  onReloadData?: () => void;
  onAddColleagueTransaction?: (tx: ColleagueLedgerTransaction) => void;
  onDeleteColleagueTransaction?: (id: string) => void;
}

export const ContactsView: React.FC<ContactsViewProps> = ({
  contacts,
  goldRate18k = 19040000,
  invoices = [],
  purchases = [],
  debts = [],
  checks = [],
  workshopOrders = [],
  accountingDocs = [],
  bankAccounts = [],
  cashboxes = [],
  settings = {
    storeName: 'طلا و جواهر حاجی‌زاده',
    storePhone: '۰۲۱-۵۵۶۲۳۴۹۰',
    storeAddress: 'تهران، بازار بزرگ، بازار زرگرها، پلاک ۱۱۰',
    currencyUnit: 'toman',
    defaultTaxPercent: 10,
    defaultProfitPercent: 7,
  } as StoreSettings,
  colleagueTransactions = [],
  onSaveContact,
  onDeleteContact,
  onOpenStatement,
  onReloadData,
  onAddColleagueTransaction,
  onDeleteColleagueTransaction,
}) => {
  const { formatCurrency, currencyLabel } = useCurrency();

  // Search, Filter & View States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [balanceFilter, setBalanceFilter] = useState<'all' | 'debtor' | 'creditor' | 'gold_balance' | 'settled' | 'over_limit' | 'caution'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'debt_desc' | 'credit_desc' | 'gold_desc' | 'purchases_desc' | 'newest'>('debt_desc');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Modal states
  const [profileModalContact, setProfileModalContact] = useState<Contact | null>(null);
  const [formModalContact, setFormModalContact] = useState<Contact | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [colleagueLedgerContact, setColleagueLedgerContact] = useState<Contact | null>(null);

  // Quick copied feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPhone = (phone: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Top Metrics Calculation
  const metrics = useMemo(() => {
    let totalReceivablesRial = 0; // طلب ما از بدهکاران (تراز منفی)
    let totalPayablesRial = 0;    // بدهی ما به بستانکاران (تراز مثبت)
    let totalGoldBalanceGrams = 0; // تراز کل وزنی طلا
    let debtorCount = 0;
    let creditorCount = 0;
    let overLimitCount = 0;

    contacts.forEach((c) => {
      const rBalance = c.rialBalance || 0;
      const gBalance = c.goldBalance750 || 0;

      if (rBalance < 0) {
        totalReceivablesRial += Math.abs(rBalance);
        debtorCount++;
      } else if (rBalance > 0) {
        totalPayablesRial += rBalance;
        creditorCount++;
      }

      totalGoldBalanceGrams += gBalance;

      // Over limit check
      const creditLimit = c.creditLimitRial || 50000000;
      if (rBalance < 0 && Math.abs(rBalance) > creditLimit) {
        overLimitCount++;
      }
    });

    const netRialPosition = totalPayablesRial - totalReceivablesRial;
    const goldLiveValueToman = Math.round(totalGoldBalanceGrams * goldRate18k);

    return {
      totalReceivablesRial,
      totalPayablesRial,
      netRialPosition,
      totalGoldBalanceGrams,
      goldLiveValueToman,
      debtorCount,
      creditorCount,
      overLimitCount,
    };
  }, [contacts, goldRate18k]);

  // Filtering and Sorting
  const filteredAndSortedContacts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    let result = contacts.filter((c) => {
      // 1. Search Query
      const matchesSearch =
        c.name.toLowerCase().includes(query) ||
        (c.companyName && c.companyName.toLowerCase().includes(query)) ||
        c.phone.includes(query) ||
        (c.nationalCode && c.nationalCode.includes(query)) ||
        (c.economicCode && c.economicCode.includes(query)) ||
        c.code.toLowerCase().includes(query) ||
        (c.address && c.address.toLowerCase().includes(query)) ||
        (c.city && c.city.toLowerCase().includes(query)) ||
        (c.cardOrIbanNumber && c.cardOrIbanNumber.includes(query)) ||
        (c.tags && c.tags.some((t) => t.toLowerCase().includes(query)));

      if (!matchesSearch) return false;

      // 2. Type Filter
      if (selectedType === 'colleagues_dual') {
        const isColleagueOrWholesaler = c.type === 'wholesaler' || c.type === 'partner' || c.type === 'workshop' || Math.abs(c.goldBalance750 || 0) > 0.001;
        if (!isColleagueOrWholesaler) return false;
      } else if (selectedType !== 'all' && c.type !== selectedType) {
        return false;
      }

      // 3. Balance Filter
      const rBalance = c.rialBalance || 0;
      const gBalance = c.goldBalance750 || 0;
      const creditLimit = c.creditLimitRial || 50000000;

      if (balanceFilter === 'debtor' && rBalance >= 0) return false;
      if (balanceFilter === 'creditor' && rBalance <= 0) return false;
      if (balanceFilter === 'gold_balance' && Math.abs(gBalance) < 0.001) return false;
      if (balanceFilter === 'settled' && (rBalance !== 0 || Math.abs(gBalance) >= 0.001)) return false;
      if (balanceFilter === 'over_limit' && (rBalance >= 0 || Math.abs(rBalance) <= creditLimit)) return false;
      if (balanceFilter === 'caution' && c.creditStatus !== 'caution' && c.creditStatus !== 'blocked') return false;

      return true;
    });

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'fa');
      if (sortBy === 'debt_desc') {
        // بدهکارترین‌ها اول
        return (a.rialBalance || 0) - (b.rialBalance || 0);
      }
      if (sortBy === 'credit_desc') {
        // طلبکارترین‌ها اول
        return (b.rialBalance || 0) - (a.rialBalance || 0);
      }
      if (sortBy === 'gold_desc') {
        return Math.abs(b.goldBalance750 || 0) - Math.abs(a.goldBalance750 || 0);
      }
      if (sortBy === 'purchases_desc') {
        return (b.totalPurchases || 0) - (a.totalPurchases || 0);
      }
      if (sortBy === 'newest') {
        return b.id.localeCompare(a.id);
      }
      return 0;
    });

    return result;
  }, [contacts, searchQuery, selectedType, balanceFilter, sortBy]);

  const handleConfirmDelete = () => {
    if (!contactToDelete || !onDeleteContact) return;
    onDeleteContact(contactToDelete.id);
    setContactToDelete(null);
  };

  const getRoleBadge = (type: ContactType) => {
    switch (type) {
      case 'customer':
        return <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-blue-950/80 text-blue-300 border border-blue-800">مشتری</span>;
      case 'partner':
        return <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-amber-950/80 text-amber-300 border border-amber-800">همکار / بنکدار</span>;
      case 'workshop':
        return <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-purple-950/80 text-purple-300 border border-purple-800">کارگاه ساخت</span>;
      case 'supplier':
        return <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800">تأمین‌کننده شمش</span>;
      case 'wholesaler':
        return <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-800">بنکدار / کیفی</span>;
      case 'staff':
        return <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-slate-800 text-slate-300 border border-slate-700">پرسنل</span>;
      default:
        return <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-slate-800 text-slate-300 border border-slate-700">شخص</span>;
    }
  };

  const getCreditStatusPill = (status?: ContactCreditStatus) => {
    if (!status || status === 'normal') return null;
    if (status === 'gold_verified') {
      return (
        <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
          <Sparkles size={11} className="text-amber-400" />
          <span>VIP طلایی</span>
        </span>
      );
    }
    if (status === 'trusted') {
      return (
        <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
          <ShieldCheck size={11} className="text-emerald-400" />
          <span>خوش‌حساب</span>
        </span>
      );
    }
    if (status === 'caution') {
      return (
        <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-orange-500/15 text-orange-300 border border-orange-500/30 flex items-center gap-1">
          <AlertTriangle size={11} className="text-orange-400" />
          <span>احتیاط</span>
        </span>
      );
    }
    if (status === 'blocked') {
      return (
        <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1">
          <AlertTriangle size={11} className="text-rose-400" />
          <span>مسدود</span>
        </span>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Users size={20} />
            </div>
            <span>دفتر اشخاص، طرف‌حساب‌ها و حسابداری بازار</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            مدیریت یکپارچه مشتریان، بنکداران بازار، کارگاه‌های طلاسازی و پیگیری هوشمند ترازهای ریالی و طلایی
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => exportContactsToCSV(filteredAndSortedContacts)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <Download size={15} />
            <span>خروجی اکسل ({filteredAndSortedContacts.length})</span>
          </button>

          <button
            onClick={() => {
              setFormModalContact(null);
              setIsFormModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
          >
            <Plus size={16} />
            <span>تعریف شخص / همکار جدید</span>
          </button>
        </div>
      </div>

      {/* Financial & Gold Balance Metrics Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Receivables (مطالبات ریالی) */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5">
              <ArrowDownLeft size={16} className="text-rose-400" />
              کل مطالبات ریالی (طلب ما)
            </span>
            <span className="text-[10px] font-mono font-bold bg-rose-950/80 text-rose-300 px-2 py-0.5 rounded border border-rose-900">
              {metrics.debtorCount} بدهکار
            </span>
          </div>

          <div className="text-xl font-black font-mono text-rose-400 tracking-tight">
            {formatCurrency(metrics.totalReceivablesRial)} {currencyLabel}
          </div>

          <div className="text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-800/80">
            مجموع مبالغ مانده نسیه و خریدهای تسویه نشده
          </div>
        </div>

        {/* Total Payables (بدهی‌های ریالی ما) */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5">
              <ArrowUpRight size={16} className="text-emerald-400" />
              کل دیون ریالی (بدهی ما به بازار)
            </span>
            <span className="text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded border border-emerald-900">
              {metrics.creditorCount} بستانکار
            </span>
          </div>

          <div className="text-xl font-black font-mono text-emerald-400 tracking-tight">
            {formatCurrency(metrics.totalPayablesRial)} {currencyLabel}
          </div>

          <div className="text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-800/80">
            مجموع تعهدات مالی ما به بنکداران و تأمین‌کنندگان
          </div>
        </div>

        {/* Total Gold Balance in Market */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5">
              <Scale size={16} className="text-amber-400" />
              تراز وزنی طلا (عیار ۷۵۰)
            </span>
            <span className="text-[10px] font-mono font-bold bg-amber-950 text-amber-300 px-2 py-0.5 rounded border border-amber-800">
              {metrics.totalGoldBalanceGrams >= 0 ? 'طلبکار طلا' : 'بدهکار طلا'}
            </span>
          </div>

          <div className="text-xl font-black font-mono text-amber-400 tracking-tight">
            {Math.abs(metrics.totalGoldBalanceGrams).toFixed(3)} گرم
          </div>

          <div className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between">
            <span>ارزش زنده روز:</span>
            <span className="font-mono font-bold text-amber-300">
              {formatCurrency(Math.abs(metrics.goldLiveValueToman))} {currencyLabel}
            </span>
          </div>
        </div>

        {/* Credit Risk & Over Limit Alert */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-blue-400" />
              پایش ریسک و اعتبارسنجی
            </span>
            {metrics.overLimitCount > 0 ? (
              <span className="text-[10px] font-bold bg-rose-950 text-rose-300 px-2 py-0.5 rounded border border-rose-800 animate-pulse">
                {metrics.overLimitCount} هشدار سقف
              </span>
            ) : (
              <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                همه در محدوده
              </span>
            )}
          </div>

          <div className="text-xl font-black font-mono text-slate-100 tracking-tight">
            {contacts.length} طرف‌حساب
          </div>

          <div className="text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between">
            <span>خالص وضعیت ریالی:</span>
            <span className={`font-mono font-bold ${metrics.netRialPosition > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatCurrency(Math.abs(metrics.netRialPosition))} {currencyLabel}
            </span>
          </div>
        </div>

      </div>

      {/* Search, Filter Tabs & Sort Controls */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl space-y-4">
        
        {/* Search Bar & View Mode */}
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search size={16} className="absolute right-3.5 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="جستجوی همه‌جانبه: نام، شرکت، شماره همراه، کدملی، شماره کارت، شهر، برچسب‌ها..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-xs text-slate-100 rounded-2xl pr-10 pl-4 py-2.5 focus:outline-none focus:border-amber-500 placeholder:text-slate-500 transition-colors"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute left-3 top-2.5 text-slate-500 hover:text-slate-300"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-2xl px-3 py-2.5 focus:outline-none focus:border-amber-500 flex-1 md:flex-none cursor-pointer"
            >
              <option value="debt_desc">بیشترین بدهی ریالی (بدهکار به ما)</option>
              <option value="credit_desc">بیشترین طلب ریالی (طلبکار از ما)</option>
              <option value="gold_desc">بیشترین تراز وزنی طلا</option>
              <option value="purchases_desc">بالاترین حجم خرید</option>
              <option value="name">نام و نام خانوادگی (الفبا)</option>
              <option value="newest">جدیدترین پرونده‌ها</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-950 border border-slate-700 rounded-2xl p-1 text-slate-400">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-xl transition-all ${viewMode === 'cards' ? 'bg-amber-500 text-slate-950 font-bold' : 'hover:text-slate-200'}`}
                title="نمای کارت‌های هوشمند"
              >
                <Grid size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-xl transition-all ${viewMode === 'table' ? 'bg-amber-500 text-slate-950 font-bold' : 'hover:text-slate-200'}`}
                title="نمای جدول دفتری"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Role Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              selectedType === 'all'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            همه نقش‌ها ({contacts.length})
          </button>

          <button
            type="button"
            onClick={() => setSelectedType('customer')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              selectedType === 'customer'
                ? 'bg-blue-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            مشتریان طلا ({contacts.filter(c => c.type === 'customer').length})
          </button>

          <button
            type="button"
            onClick={() => setSelectedType('colleagues_dual')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
              selectedType === 'colleagues_dual'
                ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-amber-500/10 text-amber-300 hover:text-amber-200 border border-amber-500/30'
            }`}
          >
            <Scale size={14} />
            <span>دفتر دوگانه همکاران و کیفی‌ها ({contacts.filter(c => c.type === 'wholesaler' || c.type === 'partner' || c.type === 'workshop' || Math.abs(c.goldBalance750 || 0) > 0.001).length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedType('wholesaler')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              selectedType === 'wholesaler'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            کیفی‌ها و ویزیتورها ({contacts.filter(c => c.type === 'wholesaler').length})
          </button>

          <button
            type="button"
            onClick={() => setSelectedType('partner')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              selectedType === 'partner'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            همکاران بنکدار ({contacts.filter(c => c.type === 'partner').length})
          </button>

          <button
            type="button"
            onClick={() => setSelectedType('workshop')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              selectedType === 'workshop'
                ? 'bg-purple-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            کارگاه‌های ساخت ({contacts.filter(c => c.type === 'workshop').length})
          </button>

          <button
            type="button"
            onClick={() => setSelectedType('supplier')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
              selectedType === 'supplier'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            تأمین‌کنندگان شمش ({contacts.filter(c => c.type === 'supplier').length})
          </button>
        </div>

        {/* Secondary Balance Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] pt-1 border-t border-slate-800/60 no-scrollbar">
          <span className="text-slate-500 font-bold shrink-0">وضعیت حساب:</span>
          
          <button
            type="button"
            onClick={() => setBalanceFilter('all')}
            className={`px-2.5 py-1 rounded-lg transition-all shrink-0 cursor-pointer ${
              balanceFilter === 'all' ? 'bg-slate-800 text-slate-100 font-bold' : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            همه ترازها
          </button>

          <button
            type="button"
            onClick={() => setBalanceFilter('debtor')}
            className={`px-2.5 py-1 rounded-lg transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
              balanceFilter === 'debtor' ? 'bg-rose-950 text-rose-300 font-bold border border-rose-800' : 'text-rose-400/80 hover:text-rose-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
            <span>بدهکاران ریالی ({metrics.debtorCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setBalanceFilter('creditor')}
            className={`px-2.5 py-1 rounded-lg transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
              balanceFilter === 'creditor' ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-800' : 'text-emerald-400/80 hover:text-emerald-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>طلبکاران ریالی ({metrics.creditorCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setBalanceFilter('gold_balance')}
            className={`px-2.5 py-1 rounded-lg transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
              balanceFilter === 'gold_balance' ? 'bg-amber-950 text-amber-300 font-bold border border-amber-800' : 'text-amber-400/80 hover:text-amber-300'
            }`}
          >
            <Scale size={11} />
            <span>دارای تراز طلایی</span>
          </button>

          <button
            type="button"
            onClick={() => setBalanceFilter('over_limit')}
            className={`px-2.5 py-1 rounded-lg transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
              balanceFilter === 'over_limit' ? 'bg-rose-950 text-rose-300 font-bold border border-rose-800' : 'text-rose-400 hover:text-rose-300'
            }`}
          >
            <AlertTriangle size={11} />
            <span>عبور از سقف اعتبار ({metrics.overLimitCount})</span>
          </button>
        </div>

      </div>

      {/* Main Content: Bento Cards or Table View */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAndSortedContacts.map((c) => {
            const isDebtor = (c.rialBalance || 0) < 0;
            const isCreditor = (c.rialBalance || 0) > 0;
            const rialAbs = Math.abs(c.rialBalance || 0);
            const goldLiveToman = Math.round((c.goldBalance750 || 0) * goldRate18k);

            const creditLimit = c.creditLimitRial || 50000000;
            const usedPercent = Math.min(100, Math.round((isDebtor ? rialAbs : 0) / (creditLimit || 1) * 100));

            return (
              <div
                key={c.id}
                onClick={() => setProfileModalContact(c)}
                className="bg-slate-900 border border-slate-800 hover:border-amber-500/50 p-5 rounded-3xl transition-all shadow-sm hover:shadow-xl hover:-translate-y-0.5 flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 font-bold text-lg group-hover:scale-105 transition-transform shrink-0">
                        {c.name.slice(0, 1)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="text-sm font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                            {c.name}
                          </h3>
                          {getCreditStatusPill(c.creditStatus)}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          {c.companyName && <span className="text-slate-400 font-medium">{c.companyName}</span>}
                          <span className="font-mono text-amber-400/90 text-[11px]">#{c.code}</span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {getRoleBadge(c.type)}
                    </div>
                  </div>

                  {/* Phone & Banking Quick Copy */}
                  <div className="flex items-center justify-between text-xs bg-slate-950/70 p-2 rounded-xl border border-slate-800/80 mb-3.5">
                    <div className="flex items-center gap-1.5 text-slate-300 font-mono">
                      <Phone size={13} className="text-slate-500" />
                      <span>{c.phone}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleCopyPhone(c.phone, c.id, e)}
                      className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 px-2 py-0.5 bg-slate-900 rounded-lg border border-slate-800 transition-colors"
                    >
                      {copiedId === c.id ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                      <span>{copiedId === c.id ? 'کپی شد' : 'کپی شماره'}</span>
                    </button>
                  </div>

                  {/* Financial Balances */}
                  <div className="grid grid-cols-2 gap-2 mb-3.5">
                    {/* Rial Balance */}
                    <div className={`p-2.5 rounded-2xl border ${
                      isDebtor ? 'bg-rose-950/25 border-rose-900/50 text-rose-300' :
                      isCreditor ? 'bg-emerald-950/25 border-emerald-900/50 text-emerald-300' :
                      'bg-slate-950 border-slate-800 text-slate-300'
                    }`}>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 mb-1">
                        <Wallet size={12} className={isDebtor ? 'text-rose-400' : isCreditor ? 'text-emerald-400' : 'text-slate-400'} />
                        <span>تراز ریالی:</span>
                      </div>
                      <div className="font-mono font-bold text-xs">
                        {formatCurrency(rialAbs)} {currencyLabel}
                      </div>
                      <div className="text-[9px] mt-0.5 text-slate-400">
                        {isDebtor ? 'بدهکار به ما' : isCreditor ? 'طلبکار از ما' : 'تسویه کامل'}
                      </div>
                    </div>

                    {/* Gold Balance */}
                    <div className={`p-2.5 rounded-2xl border ${
                      c.goldBalance750 !== 0 ? 'bg-amber-950/25 border-amber-900/50 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 mb-1">
                        <Scale size={12} className="text-amber-400" />
                        <span>تراز طلایی:</span>
                      </div>
                      <div className="font-mono font-bold text-xs text-amber-400">
                        {(c.goldBalance750 || 0).toFixed(3)}g
                      </div>
                      <div className="text-[9px] mt-0.5 text-slate-400">
                        {c.goldBalance750 > 0 ? 'طلبکار طلا' : c.goldBalance750 < 0 ? 'بدهکار طلا' : 'بی‌حساب'}
                      </div>
                    </div>
                  </div>

                  {/* Credit Barometer */}
                  {isDebtor && (
                    <div className="space-y-1 mb-3">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>سقف اعتبار: {formatCurrency(creditLimit)}</span>
                        <span className={`font-mono font-bold ${usedPercent > 80 ? 'text-rose-400' : 'text-amber-400'}`}>
                          {usedPercent}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${usedPercent > 90 ? 'bg-rose-500' : 'bg-amber-500'}`}
                          style={{ width: `${usedPercent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  {c.tags && c.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {c.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="text-[9px] px-2 py-0.5 bg-slate-950 text-amber-400/90 rounded-md border border-slate-800">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Card Actions Footer */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-1 text-xs">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onOpenStatement) onOpenStatement(c);
                      }}
                      className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-400 rounded-xl font-bold flex items-center gap-1 border border-slate-800 transition-colors"
                    >
                      <FileText size={13} />
                      <span>صورت‌حساب</span>
                    </button>

                    {(c.type === 'wholesaler' || c.type === 'partner' || c.type === 'workshop' || Math.abs(c.goldBalance750 || 0) > 0.001) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setColleagueLedgerContact(c);
                        }}
                        className="px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl font-bold flex items-center gap-1 transition-all cursor-pointer"
                        title="دفتر دفتری دوگانه (طلای ۷۵۰ + ریال اجرت)"
                      >
                        <Scale size={13} className="text-amber-400" />
                        <span>دفتر دوگانه (۷۵۰)</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormModalContact(c);
                        setIsFormModalOpen(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                      title="ویرایش مشخصات"
                    >
                      <Edit3 size={15} />
                    </button>

                    {onDeleteContact && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setContactToDelete(c);
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                        title="حذف شخص"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}

          {filteredAndSortedContacts.length === 0 && (
            <div className="col-span-full p-12 bg-slate-900 border border-slate-800 rounded-3xl text-center space-y-3">
              <Users size={36} className="mx-auto text-slate-600" />
              <h3 className="text-sm font-bold text-slate-300">موردی با این مشخصات یافت نشد.</h3>
              <p className="text-xs text-slate-500">عبارت جستجو یا فیلترهای اعمال‌شده را تغییر دهید.</p>
            </div>
          )}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 font-bold">
                  <th className="p-3.5">کد / نام طرف‌حساب</th>
                  <th className="p-3.5">نقش صنفی</th>
                  <th className="p-3.5">شماره همراه</th>
                  <th className="p-3.5 text-left">مانده ریالی ({currencyLabel})</th>
                  <th className="p-3.5 text-left">تراز طلا (۷۵۰)</th>
                  <th className="p-3.5">وضعیت اعتباری</th>
                  <th className="p-3.5 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {filteredAndSortedContacts.map((c) => {
                  const isDebtor = (c.rialBalance || 0) < 0;
                  const isCreditor = (c.rialBalance || 0) > 0;
                  const rialAbs = Math.abs(c.rialBalance || 0);

                  return (
                    <tr
                      key={c.id}
                      onClick={() => setProfileModalContact(c)}
                      className="hover:bg-slate-800/50 transition-colors cursor-pointer"
                    >
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 font-bold flex items-center justify-center text-xs shrink-0">
                            {c.name.slice(0, 1)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-100 hover:text-amber-400 transition-colors">
                              {c.name}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              #{c.code} {c.companyName ? `(${c.companyName})` : ''}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        {getRoleBadge(c.type)}
                      </td>

                      <td className="p-3.5 font-mono text-slate-300">
                        {c.phone}
                      </td>

                      <td className={`p-3.5 text-left font-mono font-bold ${
                        isDebtor ? 'text-rose-400' : isCreditor ? 'text-emerald-400' : 'text-slate-400'
                      }`}>
                        {formatCurrency(rialAbs)}
                        <span className="text-[10px] block font-sans text-slate-500">
                          {isDebtor ? 'بدهکار به ما' : isCreditor ? 'طلبکار از ما' : 'تسویه'}
                        </span>
                      </td>

                      <td className="p-3.5 text-left font-mono font-bold text-amber-400">
                        {(c.goldBalance750 || 0).toFixed(3)}g
                      </td>

                      <td className="p-3.5">
                        {getCreditStatusPill(c.creditStatus) || <span className="text-slate-500 text-[11px]">عادی</span>}
                      </td>

                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => {
                              if (onOpenStatement) onOpenStatement(c);
                            }}
                            className="p-1.5 text-amber-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="صورت‌حساب معین"
                          >
                            <FileText size={15} />
                          </button>

                          {(c.type === 'wholesaler' || c.type === 'partner' || c.type === 'workshop' || Math.abs(c.goldBalance750 || 0) > 0.001) && (
                            <button
                              onClick={() => setColleagueLedgerContact(c)}
                              className="p-1.5 text-amber-300 hover:text-amber-200 hover:bg-amber-500/20 bg-amber-500/10 rounded-lg transition-colors border border-amber-500/20"
                              title="دفتر دفتری دوگانه (طلای ۷۵۰ + اجرت ریالی)"
                            >
                              <Scale size={15} />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setFormModalContact(c);
                              setIsFormModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                            title="ویرایش"
                          >
                            <Edit3 size={15} />
                          </button>

                          {onDeleteContact && (
                            <button
                              onClick={() => setContactToDelete(c)}
                              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                              title="حذف"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredAndSortedContacts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      موردی با این مشخصات یافت نشد.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Profile & 360° Hub Modal */}
      <ContactProfileModal
        isOpen={!!profileModalContact}
        contact={profileModalContact}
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
        onClose={() => setProfileModalContact(null)}
        onEditContact={(c) => {
          setFormModalContact(c);
          setIsFormModalOpen(true);
        }}
        onSaveContact={onSaveContact}
        onReloadData={onReloadData}
        onOpenColleagueLedger={(c) => {
          setProfileModalContact(null);
          setColleagueLedgerContact(c);
        }}
      />

      {/* Create / Edit Form Modal */}
      <ContactFormModal
        isOpen={isFormModalOpen}
        contact={formModalContact}
        onClose={() => {
          setIsFormModalOpen(false);
          setFormModalContact(null);
        }}
        onSave={onSaveContact}
      />

      {/* Delete Confirmation Modal */}
      {contactToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md p-6 rounded-3xl shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-500/30">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-100">حذف طرف‌حساب</h3>
                <p className="text-xs text-slate-400 mt-0.5">آیا از حذف {contactToDelete.name} اطمینان دارید؟</p>
              </div>
            </div>

            {(contactToDelete.rialBalance !== 0 || contactToDelete.goldBalance750 !== 0) && (
              <div className="p-3 bg-rose-950/40 border border-rose-900 rounded-xl text-xs text-rose-300 space-y-1">
                <strong>هشدار تراز مالی:</strong>
                <div>مانده ریالی: {formatCurrency(Math.abs(contactToDelete.rialBalance))} تومان</div>
                <div>مانده طلایی: {contactToDelete.goldBalance750} گرم</div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setContactToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
              >
                تأیید و حذف نهایی
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Colleague & Wholesaler Dual Ledger Modal (750 Gold + Rial Wage) */}
      {colleagueLedgerContact && (
        <ColleagueDualLedgerModal
          contact={colleagueLedgerContact}
          allTransactions={colleagueTransactions}
          goldRate18k={goldRate18k}
          bankAccounts={bankAccounts}
          cashboxes={cashboxes}
          settings={settings}
          onUpdateContact={(updated) => {
            onSaveContact(updated);
            setColleagueLedgerContact(updated);
          }}
          onAddTransaction={(tx) => {
            if (onAddColleagueTransaction) {
              onAddColleagueTransaction(tx);
            }
          }}
          onDeleteTransaction={(id) => {
            if (onDeleteColleagueTransaction) {
              onDeleteColleagueTransaction(id);
            }
          }}
          onClose={() => setColleagueLedgerContact(null)}
        />
      )}

    </div>
  );
};
