import React, { useState } from 'react';
import { 
  CreditCard, Plus, Search, Filter, AlertTriangle, 
  CheckCircle2, Clock, Calendar, User, Scale, ArrowUpRight, 
  ArrowDownLeft, Trash2, Printer, Check, DollarSign,
  MessageSquare, Copy, Edit, History, ShieldAlert,
  ChevronDown, HelpCircle, Phone, ArrowUpDown, RefreshCw, X
} from 'lucide-react';
import { DebtItem, Contact, CashBox, BankAccount, StoreSettings, DebtSettlementRecord } from '../types';
import { DebtPrintModal } from '../components/DebtPrintModal';
import { PersianDatePicker } from '../components/PersianDatePicker';
import { getTodayJalali, addMonthsToJalali, addDaysToJalali, getDueDateStatus, getJalaliDaysDifference } from '../utils/jalaliDate';
import { useCurrency } from '../utils/currencyHelper';

interface DebtsViewProps {
  debts: DebtItem[];
  contacts: Contact[];
  cashboxes?: CashBox[];
  bankAccounts?: BankAccount[];
  settings?: StoreSettings;
  goldRate18k: number;
  onAddDebt: (debt: DebtItem) => void;
  onUpdateDebt: (debt: DebtItem) => void;
  onDeleteDebt: (id: string) => void;
  onSettleDebt: (
    debtId: string, 
    settleAmount: number, 
    settleGoldWeight?: number,
    paymentMethod?: 'cash' | 'bank' | 'gold' | 'discount',
    targetAccountId?: string,
    notes?: string
  ) => void;
}

export const DebtsView: React.FC<DebtsViewProps> = ({
  debts = [],
  contacts = [],
  cashboxes = [],
  bankAccounts = [],
  settings,
  goldRate18k,
  onAddDebt,
  onUpdateDebt,
  onDeleteDebt,
  onSettleDebt,
}) => {
  const { currencyLabel, currencySymbol, formatCurrency } = useCurrency();
  const [filterType, setFilterType] = useState<'all' | 'customer_debt' | 'partner_payable'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'overdue' | 'today_near' | 'settled'>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<'dueDate' | 'amount' | 'createdAt'>('dueDate');

  // Modals State
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [selectedDebtToPrint, setSelectedDebtToPrint] = useState<DebtItem | null>(null);
  const [selectedDebtDetails, setSelectedDebtDetails] = useState<DebtItem | null>(null);
  const [editingDueDateDebt, setEditingDueDateDebt] = useState<DebtItem | null>(null);
  const [newDueDateInput, setNewDueDateInput] = useState<string>('');

  // Delete Confirmation Modal State (Custom modal to bypass iframe window.confirm blocking)
  const [debtToDelete, setDebtToDelete] = useState<DebtItem | null>(null);

  // Edit Debt Modal State
  const [editingDebt, setEditingDebt] = useState<DebtItem | null>(null);
  const [editContactId, setEditContactId] = useState<string>('');
  const [editContactNameManual, setEditContactNameManual] = useState<string>('');
  const [editContactPhoneManual, setEditContactPhoneManual] = useState<string>('');
  const [editType, setEditType] = useState<'customer_debt' | 'partner_payable' | 'store_debt'>('customer_debt');
  const [editAmountToman, setEditAmountToman] = useState<number>(0);
  const [editGoldWeight750, setEditGoldWeight750] = useState<number>(0);
  const [editDueDate, setEditDueDate] = useState<string>('');
  const [editRegistrationDate, setEditRegistrationDate] = useState<string>('');
  const [editDescription, setEditDescription] = useState<string>('');
  const [editCollateralDescription, setEditCollateralDescription] = useState<string>('');

  // Settlement Modal State
  const [settlingDebt, setSettlingDebt] = useState<DebtItem | null>(null);
  const [settleAmountInput, setSettleAmountInput] = useState<number>(0);
  const [settleGoldWeightInput, setSettleGoldWeightInput] = useState<number>(0);
  const [settlePaymentMethod, setSettlePaymentMethod] = useState<'cash' | 'bank' | 'gold' | 'discount'>('cash');
  const [settleTargetAccountId, setSettleTargetAccountId] = useState<string>('');
  const [settleNotes, setSettleNotes] = useState<string>('');

  // SMS Reminder Modal State
  const [smsModalDebt, setSmsModalDebt] = useState<DebtItem | null>(null);
  const [smsCopied, setSmsCopied] = useState<boolean>(false);

  // Form State for New Debt
  const [contactId, setContactId] = useState<string>('');
  const [contactNameManual, setContactNameManual] = useState<string>('');
  const [contactPhoneManual, setContactPhoneManual] = useState<string>('');
  const [type, setType] = useState<'customer_debt' | 'partner_payable'>('customer_debt');
  const [amountToman, setAmountToman] = useState<number>(0);
  const [goldWeight750, setGoldWeight750] = useState<number>(0);
  const [dueDate, setDueDate] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [collateralDescription, setCollateralDescription] = useState<string>('');

  const todayJalali = getTodayJalali().str;
  const defaultDueDateStr = addMonthsToJalali(todayJalali, 1);

  // Dynamic calculations for totals & statuses
  const activeAndOverdueDebts = debts.filter(d => d.status !== 'settled');

  const totalCustomerDebts = debts
    .filter(d => d.type === 'customer_debt' && d.status !== 'settled')
    .reduce((sum, d) => sum + Math.max(0, d.amountToman - (d.settledAmountToman || 0)), 0);

  const totalPartnerPayables = debts
    .filter(d => d.type === 'partner_payable' && d.status !== 'settled')
    .reduce((sum, d) => sum + Math.max(0, d.amountToman - (d.settledAmountToman || 0)), 0);

  // Calculate overdue debts dynamically using Jalali date comparison
  const overdueDebts = activeAndOverdueDebts.filter(d => {
    const status = getDueDateStatus(d.dueDate);
    return status.isOverdue;
  });

  const totalOverdueAmount = overdueDebts.reduce((sum, d) => sum + Math.max(0, d.amountToman - (d.settledAmountToman || 0)), 0);
  const totalSettledCount = debts.filter(d => d.status === 'settled').length;

  const handleOpenAddModal = () => {
    setContactId(contacts[0]?.id || '');
    setContactNameManual('');
    setContactPhoneManual('');
    setType('customer_debt');
    setAmountToman(0);
    setGoldWeight750(0);
    setDueDate(defaultDueDateStr);
    setDescription('');
    setCollateralDescription('');
    setShowAddModal(true);
  };

  const handleWeightChange = (w: number) => {
    setGoldWeight750(w);
    if (w > 0 && goldRate18k > 0) {
      setAmountToman(Math.round(w * goldRate18k));
    }
  };

  const handleAmountChange = (amt: number) => {
    setAmountToman(amt);
    if (amt > 0 && goldRate18k > 0) {
      setGoldWeight750(Number((amt / goldRate18k).toFixed(3)));
    }
  };

  const handleSaveNewDebt = (e: React.FormEvent) => {
    e.preventDefault();
    if (amountToman <= 0 && goldWeight750 <= 0) {
      return;
    }

    let finalContactName = contactNameManual.trim();
    let finalContactPhone = contactPhoneManual.trim();
    if (contactId) {
      const c = contacts.find(co => co.id === contactId);
      if (c) {
        finalContactName = c.name;
        finalContactPhone = c.phone || '';
      }
    }

    if (!finalContactName) {
      return;
    }

    const finalDueDate = dueDate.trim() || defaultDueDateStr;
    const dueInfo = getDueDateStatus(finalDueDate);

    const newId = `debt-${Date.now()}`;
    const newDebt: DebtItem = {
      id: newId,
      debtNumber: `DEBT-${Date.now().toString().slice(-5)}`,
      contactId: contactId || 'temp',
      contactName: finalContactName,
      contactPhone: finalContactPhone,
      type,
      amountToman,
      goldWeight750,
      goldRateAtRegistration: goldRate18k,
      registrationDate: todayJalali,
      dueDate: finalDueDate,
      status: dueInfo.isOverdue ? 'overdue' : 'active',
      description: description.trim() || (type === 'customer_debt' ? 'نسیه فروش طلا و مسکوکات' : 'بدهی به همکار/بنکدار'),
      collateralDescription: collateralDescription.trim() || undefined,
      settledAmountToman: 0,
      settledGoldWeight: 0,
      settlementHistory: [],
      createdAt: new Date().toISOString(),
    };

    onAddDebt(newDebt);
    setShowAddModal(false);
    setSelectedDebtToPrint(newDebt);
  };

  const handleOpenSettle = (debt: DebtItem) => {
    setSettlingDebt(debt);
    const rem = Math.max(0, debt.amountToman - (debt.settledAmountToman || 0));
    setSettleAmountInput(rem);
    
    // Remaining gold weight
    const remWeight = debt.goldWeight750 ? Math.max(0, debt.goldWeight750 - (debt.settledGoldWeight || 0)) : 0;
    setSettleGoldWeightInput(remWeight);
    setSettlePaymentMethod('cash');
    setSettleTargetAccountId(cashboxes[0]?.id || '');
    setSettleNotes(`وصول نسیه #${debt.debtNumber}`);
  };

  const handleConfirmSettlement = () => {
    if (!settlingDebt) return;
    if (settleAmountInput <= 0 && settlePaymentMethod !== 'discount') {
      return;
    }

    onSettleDebt(
      settlingDebt.id,
      settleAmountInput,
      settleGoldWeightInput,
      settlePaymentMethod,
      settleTargetAccountId,
      settleNotes
    );
    setSettlingDebt(null);
  };

  const handleOpenExtendDueDate = (debt: DebtItem) => {
    setEditingDueDateDebt(debt);
    setNewDueDateInput(addMonthsToJalali(todayJalali, 1));
  };

  const handleSaveExtendedDueDate = () => {
    if (!editingDueDateDebt || !newDueDateInput.trim()) return;
    const dueInfo = getDueDateStatus(newDueDateInput);
    const updated: DebtItem = {
      ...editingDueDateDebt,
      dueDate: newDueDateInput.trim(),
      status: dueInfo.isOverdue ? 'overdue' : 'active'
    };
    onUpdateDebt(updated);
    setEditingDueDateDebt(null);
  };

  // Edit Debt Handlers
  const handleOpenEditDebt = (debt: DebtItem) => {
    setEditingDebt(debt);
    setEditContactId(debt.contactId && debt.contactId !== 'temp' ? debt.contactId : '');
    setEditContactNameManual(debt.contactName || '');
    setEditContactPhoneManual(debt.contactPhone || '');
    setEditType(debt.type);
    setEditAmountToman(debt.amountToman || 0);
    setEditGoldWeight750(debt.goldWeight750 || 0);
    setEditDueDate(debt.dueDate || defaultDueDateStr);
    setEditRegistrationDate(debt.registrationDate || todayJalali);
    setEditDescription(debt.description || '');
    setEditCollateralDescription(debt.collateralDescription || '');
  };

  const handleEditWeightChange = (w: number) => {
    setEditGoldWeight750(w);
    if (w > 0 && goldRate18k > 0) {
      setEditAmountToman(Math.round(w * goldRate18k));
    }
  };

  const handleEditAmountChange = (amt: number) => {
    setEditAmountToman(amt);
    if (amt > 0 && goldRate18k > 0) {
      setEditGoldWeight750(Number((amt / goldRate18k).toFixed(3)));
    }
  };

  const handleSaveEditedDebt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDebt) return;
    if (editAmountToman <= 0 && editGoldWeight750 <= 0) return;

    let finalContactName = editContactNameManual.trim();
    let finalContactPhone = editContactPhoneManual.trim();
    if (editContactId) {
      const c = contacts.find(co => co.id === editContactId);
      if (c) {
        finalContactName = c.name;
        finalContactPhone = c.phone || '';
      }
    }

    if (!finalContactName) return;

    const finalDueDate = editDueDate.trim() || editingDebt.dueDate;
    const dueInfo = getDueDateStatus(finalDueDate);
    const isSettled = editingDebt.status === 'settled' || (editingDebt.settledAmountToman || 0) >= editAmountToman;

    const updated: DebtItem = {
      ...editingDebt,
      contactId: editContactId || 'temp',
      contactName: finalContactName,
      contactPhone: finalContactPhone,
      type: editType,
      amountToman: editAmountToman,
      goldWeight750: editGoldWeight750,
      dueDate: finalDueDate,
      registrationDate: editRegistrationDate || editingDebt.registrationDate,
      description: editDescription.trim() || editingDebt.description,
      collateralDescription: editCollateralDescription.trim() || undefined,
      status: isSettled ? 'settled' : dueInfo.isOverdue ? 'overdue' : 'active',
    };

    onUpdateDebt(updated);
    setEditingDebt(null);
  };

  // Perform confirmed deletion
  const handleConfirmDelete = () => {
    if (debtToDelete) {
      onDeleteDebt(debtToDelete.id);
      setDebtToDelete(null);
    }
  };

  // Generate polite reminder SMS text for customers
  const generateReminderSms = (debt: DebtItem): string => {
    const storeTitle = settings?.storeName || 'طلا و جواهر حاجی‌زاده';
    const rem = Math.max(0, debt.amountToman - (debt.settledAmountToman || 0));
    const dueInfo = getDueDateStatus(debt.dueDate);

    let overdueText = '';
    if (dueInfo.isOverdue) {
      overdueText = `با توجه به گذشت ${Math.abs(dueInfo.daysDiff)} روز از موعد سررسید (${debt.dueDate})`;
    } else if (dueInfo.isToday) {
      overdueText = `با توجه به فرارسیدن موعد سررسید در تاریخ امروز (${debt.dueDate})`;
    } else {
      overdueText = `با یادآوری موعد سررسید در تاریخ (${debt.dueDate})`;
    }

    return `جناب آقای/سرکار خانم ${debt.contactName} گرامی
با سلام و احترام از طرف ${storeTitle}،
${overdueText}، مانده حساب پرونده نسیه جنابعالی مبلغ ${formatCurrency(rem)} ${currencyLabel} ${debt.goldWeight750 > 0 ? `(معادل ${debt.goldWeight750.toFixed(3)} گرم طلا)` : ''} می‌باشد.
خواهشمند است جهت تسویه حساب اقدام فرمایید.
با تشکر - ${storeTitle}`;
  };

  const handleCopySms = (text: string) => {
    navigator.clipboard.writeText(text);
    setSmsCopied(true);
    setTimeout(() => setSmsCopied(false), 2500);
  };

  // Filter & Search Debts List
  const filteredDebts = debts.filter(d => {
    // Type Filter
    if (filterType !== 'all' && d.type !== filterType) return false;

    // Status Filter (Dynamic based on due date calculation)
    const dueInfo = getDueDateStatus(d.dueDate);
    const isSettled = d.status === 'settled' || (d.settledAmountToman || 0) >= d.amountToman;

    if (filterStatus === 'settled') {
      if (!isSettled) return false;
    } else if (filterStatus === 'overdue') {
      if (isSettled || !dueInfo.isOverdue) return false;
    } else if (filterStatus === 'today_near') {
      if (isSettled || (!dueInfo.isToday && !dueInfo.isNear)) return false;
    } else if (filterStatus === 'active') {
      if (isSettled || dueInfo.isOverdue) return false;
    }

    // Search Filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      const matchName = (d.contactName || '').toLowerCase().includes(q);
      const matchPhone = (d.contactPhone || '').includes(q);
      const matchNumber = (d.debtNumber || '').toLowerCase().includes(q);
      const matchDesc = (d.description || '').toLowerCase().includes(q);
      const matchCollateral = (d.collateralDescription || '').toLowerCase().includes(q);
      if (!matchName && !matchPhone && !matchNumber && !matchDesc && !matchCollateral) {
        return false;
      }
    }
    return true;
  });

  // Sorting
  filteredDebts.sort((a, b) => {
    if (sortBy === 'dueDate') {
      return (a.dueDate || '').localeCompare(b.dueDate || '');
    } else if (sortBy === 'amount') {
      const remA = a.amountToman - (a.settledAmountToman || 0);
      const remB = b.amountToman - (b.settledAmountToman || 0);
      return remB - remA;
    } else {
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    }
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <CreditCard size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">
              مدیریت نسیه و مطالبات
            </h2>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-amber-500/20 transition-all active:scale-95 shrink-0 cursor-pointer"
        >
          <Plus size={16} />
          <span>ثبت پرونده نسیه / بدهی جدید</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Receivables from Customers */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold">کل مطالبات ما (نسیه مشتریان)</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ArrowDownLeft size={16} />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {formatCurrency(totalCustomerDebts)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-mono flex items-center gap-1.5 bg-slate-950/60 px-2.5 py-1 rounded-lg border border-slate-800/80">
            <Scale size={12} className="text-amber-400" />
            <span>معادل طلا: {(totalCustomerDebts / (goldRate18k || 1)).toFixed(2)} گرم ۱۸ عیار</span>
          </div>
        </div>

        {/* Payables to Partners */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold">بدهی ما به بنکداران و همکاران</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <ArrowUpRight size={16} />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            {formatCurrency(totalPartnerPayables)} <span className="text-xs font-normal text-slate-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-mono flex items-center gap-1.5 bg-slate-950/60 px-2.5 py-1 rounded-lg border border-slate-800/80">
            <Scale size={12} className="text-amber-400" />
            <span>معادل طلا: {(totalPartnerPayables / (goldRate18k || 1)).toFixed(2)} گرم ۱۸ عیار</span>
          </div>
        </div>

        {/* Overdue Count & Amount */}
        <div className={`p-4 rounded-2xl border transition-all ${
          overdueDebts.length > 0
            ? 'bg-rose-950/20 border-rose-900/50 text-rose-300'
            : 'bg-slate-900/90 border-slate-800 text-slate-300'
        }`}>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold flex items-center gap-1">
              <span>نسیه‌های سررسید گذشته (معوق)</span>
              {overdueDebts.length > 0 && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
            </span>
            <div className={`p-1.5 rounded-lg ${overdueDebts.length > 0 ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>
              <AlertTriangle size={16} />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-400 font-mono flex items-baseline gap-2">
            <span>{overdueDebts.length}</span>
            <span className="text-xs font-normal text-slate-400">فقره پرونده</span>
          </div>
          <div className="text-[11px] text-rose-300/80 mt-2 flex items-center justify-between">
            <span>ارزش معوق:</span>
            <span className="font-mono font-bold text-rose-400">{formatCurrency(totalOverdueAmount)} {currencyLabel}</span>
          </div>
        </div>

        {/* Settled Count */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span className="font-semibold">پرونده‌های تسویه‌شده</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="text-2xl font-black text-blue-400 font-mono">
            {totalSettledCount} <span className="text-xs font-normal text-slate-400">پرونده مختومه</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            کل سوابق نسیه بایگانی‌شده در آرشیو
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full lg:w-96">
          <Search className="absolute right-3.5 top-3 text-slate-500" size={15} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="جستجوی نام مشتری، تلفن، شماره پرونده یا وثیقه..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl pr-10 pl-3 py-2 text-xs text-slate-200 outline-none focus:border-amber-500"
          />
        </div>

        {/* Type & Status Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Type Filter */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center text-xs">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filterType === 'all' ? 'bg-slate-800 text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              همه انواع
            </button>
            <button
              onClick={() => setFilterType('customer_debt')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filterType === 'customer_debt' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              نسیه مشتریان (طلب ما)
            </button>
            <button
              onClick={() => setFilterType('partner_payable')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filterType === 'partner_payable' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              بدهی به همکار
            </button>
          </div>

          {/* Status Filter */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center text-xs">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filterStatus === 'all' ? 'bg-slate-800 text-slate-200' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              همه ({debts.length})
            </button>
            <button
              onClick={() => setFilterStatus('overdue')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1 ${
                filterStatus === 'overdue' ? 'bg-rose-900/60 text-rose-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>معوق ({overdueDebts.length})</span>
              {overdueDebts.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />}
            </button>
            <button
              onClick={() => setFilterStatus('today_near')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filterStatus === 'today_near' ? 'bg-amber-900/50 text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              نزدیک به موعد
            </button>
            <button
              onClick={() => setFilterStatus('active')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filterStatus === 'active' ? 'bg-slate-800 text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              در جریان عادی
            </button>
            <button
              onClick={() => setFilterStatus('settled')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filterStatus === 'settled' ? 'bg-emerald-950/60 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              تسویه‌شده ({totalSettledCount})
            </button>
          </div>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none cursor-pointer"
          >
            <option value="dueDate">مرتب‌سازی بر اساس موعد سررسید</option>
            <option value="amount">مرتب‌سازی بر اساس مبلغ مانده</option>
            <option value="createdAt">مرتب‌سازی بر اساس تاریخ ثبت</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 font-bold">
                <th className="p-3.5">پرونده</th>
                <th className="p-3.5">طرف‌حساب</th>
                <th className="p-3.5">نوع تعهد</th>
                <th className="p-3.5 text-center">مانده طلا (۷۵۰)</th>
                <th className="p-3.5 text-left">مبلغ کل ({currencyLabel})</th>
                <th className="p-3.5 text-left">تسویه‌شده ({currencyLabel})</th>
                <th className="p-3.5 text-left">مانده نهایی ({currencyLabel})</th>
                <th className="p-3.5 text-center">موعد سررسید</th>
                <th className="p-3.5 text-center">وضعیت سررسید</th>
                <th className="p-3.5 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredDebts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-12 text-center text-slate-500 space-y-2">
                    <CreditCard size={36} className="mx-auto text-slate-600 opacity-50 mb-2" />
                    <p className="text-sm font-bold text-slate-400">هیچ رکورد نسیه یا بدهی مطابق با فیلترها یافت نشد.</p>
                    <p className="text-xs text-slate-500">می‌توانید فیلترها را تغییر داده یا از دکمه «ثبت پرونده جدید» استفاده کنید.</p>
                  </td>
                </tr>
              ) : (
                filteredDebts.map(debt => {
                  const isSettled = debt.status === 'settled' || (debt.settledAmountToman || 0) >= debt.amountToman;
                  const remToman = Math.max(0, debt.amountToman - (debt.settledAmountToman || 0));
                  const dueInfo = getDueDateStatus(debt.dueDate);

                  // Calculate current equivalent value for gold debts
                  const currentGoldValue = debt.goldWeight750 > 0 && goldRate18k > 0 
                    ? Math.round(debt.goldWeight750 * goldRate18k) 
                    : 0;

                  return (
                    <tr 
                      key={debt.id} 
                      className={`transition-colors ${
                        isSettled 
                          ? 'opacity-70 bg-slate-950/30 hover:bg-slate-900/80' 
                          : dueInfo.isOverdue 
                          ? 'bg-rose-950/10 hover:bg-rose-950/20' 
                          : 'hover:bg-slate-850'
                      }`}
                    >
                      {/* Debt Number */}
                      <td className="p-3.5 font-mono font-bold text-amber-400">
                        <button
                          onClick={() => setSelectedDebtDetails(debt)}
                          className="hover:underline text-right"
                          title="مشاهده جزئیات کامل پرونده"
                        >
                          {debt.debtNumber}
                        </button>
                      </td>

                      {/* Contact */}
                      <td className="p-3.5">
                        <div className="font-bold text-slate-100 flex items-center gap-1">
                          <span>{debt.contactName}</span>
                        </div>
                        {debt.contactPhone ? (
                          <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                            <Phone size={10} className="text-slate-500" />
                            <span>{debt.contactPhone}</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-500">بدون تلفن</span>
                        )}
                      </td>

                      {/* Type */}
                      <td className="p-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          debt.type === 'customer_debt'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        }`}>
                          {debt.type === 'customer_debt' ? 'طلب از مشتری' : 'بدهی به همکار'}
                        </span>
                      </td>

                      {/* Gold Weight */}
                      <td className="p-3.5 text-center font-mono">
                        {debt.goldWeight750 > 0 ? (
                          <div>
                            <span className="font-bold text-amber-300">{debt.goldWeight750.toFixed(3)} گرم</span>
                            {currentGoldValue > 0 && (
                              <div className="text-[10px] text-slate-400 font-sans mt-0.5">
                                ارزش روز: {formatCurrency(currentGoldValue)} {currencySymbol}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>

                      {/* Total Amount */}
                      <td className="p-3.5 text-left font-mono font-bold text-slate-200">
                        {formatCurrency(debt.amountToman)}
                      </td>

                      {/* Settled Amount */}
                      <td className="p-3.5 text-left font-mono text-emerald-400">
                        {formatCurrency(debt.settledAmountToman || 0)}
                      </td>

                      {/* Remaining Amount */}
                      <td className="p-3.5 text-left font-mono font-black text-rose-400 text-sm">
                        {formatCurrency(remToman)}
                      </td>

                      {/* Due Date */}
                      <td className="p-3.5 text-center font-mono">
                        <div className="font-bold text-slate-200">{debt.dueDate}</div>
                        <div className="text-[10px] text-slate-500 font-sans">ثبت: {debt.registrationDate}</div>
                      </td>

                      {/* Due Date Status (REASONABLE & EXPLICIT OVERDUE DISPLAY) */}
                      <td className="p-3.5 text-center">
                        {isSettled ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 size={11} />
                            <span>تسویه‌شده</span>
                          </span>
                        ) : (
                          <div className="flex flex-col items-center gap-1">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${dueInfo.badgeClass}`}>
                              {dueInfo.isOverdue && <AlertTriangle size={11} className="text-rose-400" />}
                              {dueInfo.isToday && <Clock size={11} className="text-amber-400" />}
                              <span>{dueInfo.label}</span>
                            </span>
                            {dueInfo.isOverdue && (
                              <button
                                onClick={() => handleOpenExtendDueDate(debt)}
                                className="text-[10px] text-amber-400 hover:underline font-bold"
                              >
                                تمدید مهلت
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Settle button */}
                          {!isSettled && (
                            <button
                              onClick={() => handleOpenSettle(debt)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg text-[11px] flex items-center gap-1 transition-colors shadow-sm"
                              title="ثبت تسویه و دریافت وجه/طلا"
                            >
                              <Check size={13} />
                              <span>تسویه</span>
                            </button>
                          )}

                          {/* SMS Reminder button */}
                          {!isSettled && debt.type === 'customer_debt' && (
                            <button
                              onClick={() => setSmsModalDebt(debt)}
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg transition-colors"
                              title="ارسال / کپی متن پیامک یادآوری"
                            >
                              <MessageSquare size={14} />
                            </button>
                          )}

                          {/* Print voucher */}
                          <button
                            onClick={() => setSelectedDebtToPrint(debt)}
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg transition-colors"
                            title="چاپ تعهدنامه نسیه"
                          >
                            <Printer size={14} />
                          </button>

                          {/* Edit debt button */}
                          <button
                            onClick={() => handleOpenEditDebt(debt)}
                            className="p-1.5 bg-slate-800 hover:bg-sky-950 text-slate-400 hover:text-sky-400 rounded-lg transition-colors"
                            title="ویرایش مشخصات پرونده"
                          >
                            <Edit size={14} />
                          </button>

                          {/* Delete button (Uses custom in-app confirmation modal) */}
                          <button
                            onClick={() => setDebtToDelete(debt)}
                            className="p-1.5 bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
                            title="حذف پرونده نسیه"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Delete Confirmation (Safely handles in-app modal instead of blocked window.confirm) */}
      {debtToDelete && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-800/60 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">تأیید حذف پرونده نسیه و بدهی</h3>
                <p className="text-xs text-rose-300/80 mt-0.5">این عملیات غیرقابل بازگشت است</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-2 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">شماره پرونده:</span>
                <span className="font-mono font-bold text-amber-400">{debtToDelete.debtNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">طرف‌حساب:</span>
                <span className="font-bold text-slate-100">{debtToDelete.contactName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">مبلغ پرونده:</span>
                <span className="font-mono font-bold text-slate-200">{debtToDelete.amountToman.toLocaleString('fa-IR')} تومان</span>
              </div>
              {debtToDelete.goldWeight750 > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-400">معادل طلا:</span>
                  <span className="font-mono font-bold text-amber-300">{debtToDelete.goldWeight750.toFixed(3)} گرم</span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              آیا از حذف دائم این پرونده از بایگانی و سوابق نسیه و بدهی اطمینان دارید؟
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setDebtToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-rose-600/30 flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                <span>بله، حذف پرونده</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: New Debt Entry (WITH FIXED POSITIONING DATEPICKER) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-2xl shadow-2xl p-6 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <CreditCard size={18} className="text-amber-400" />
                <span>ثبت پرونده جدید نسیه و مانده‌حساب طلایی</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNewDebt} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                {/* Type Selection */}
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">نوع پرونده</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setType('customer_debt')}
                      className={`p-2.5 rounded-xl border text-center font-bold transition-all flex items-center justify-center gap-2 ${
                        type === 'customer_debt'
                          ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowDownLeft size={16} />
                      <span>طلب ما از مشتری (نسیه فروش)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setType('partner_payable')}
                      className={`p-2.5 rounded-xl border text-center font-bold transition-all flex items-center justify-center gap-2 ${
                        type === 'partner_payable'
                          ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowUpRight size={16} />
                      <span>بدهی ما به همکار / بنکدار</span>
                    </button>
                  </div>
                </div>

                {/* Contact Selection */}
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">انتخاب طرف‌حساب از دفتر تلفن</label>
                  <select
                    value={contactId}
                    onChange={(e) => setContactId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  >
                    <option value="">-- وارد کردن دستی نام شخص جدید --</option>
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone || 'بدون شماره'})
                      </option>
                    ))}
                  </select>
                </div>

                {!contactId && (
                  <>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">نام طرف‌حساب جدید</label>
                      <input
                        type="text"
                        value={contactNameManual}
                        onChange={(e) => setContactNameManual(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                        placeholder="نام و نام خانوادگی"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">شماره تماس (جهت پیامک)</label>
                      <input
                        type="text"
                        value={contactPhoneManual}
                        onChange={(e) => setContactPhoneManual(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                        placeholder="0912..."
                      />
                    </div>
                  </>
                )}

                {/* Gold Weight */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">معادل طلای ۷۵۰ (گرم)</label>
                  <input
                    type="number"
                    step="0.001"
                    value={goldWeight750 || ''}
                    onChange={(e) => handleWeightChange(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-amber-200 font-mono font-bold outline-none"
                    placeholder="0.000 گرم"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">محاسبه خودکار ریالی بر مبنای مظنه</span>
                </div>

                {/* Cash Amount */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">مبلغ بدهی ({currencyLabel})</label>
                  <input
                    type="number"
                    value={amountToman || ''}
                    onChange={(e) => handleAmountChange(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold outline-none"
                    placeholder={`0 ${currencyLabel}`}
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    مظنه مبنا: {goldRate18k ? `${formatCurrency(goldRate18k)} ${currencySymbol}` : '—'}
                  </span>
                </div>

                {/* Persian Date Picker with smart placement */}
                <div className="col-span-2 sm:col-span-1">
                  <PersianDatePicker
                    label="تاریخ موعد سررسید (تقویم شمسی)"
                    value={dueDate}
                    onChange={setDueDate}
                    placeholder="انتخاب تاریخ موعد سررسید..."
                    showDueDateBadge={true}
                    placement="auto"
                  />
                </div>

                {/* Collateral */}
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-slate-300 font-semibold mb-1">وثیقه یا تضامین</label>
                  <input
                    type="text"
                    value={collateralDescription}
                    onChange={(e) => setCollateralDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                    placeholder="چک ضمانت صیادی، کارت ملی..."
                  />
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">شرح و توضیحات معامله</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                    placeholder="بابت خرید سرویس طلا در فاکتور..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md"
                >
                  ثبت پرونده و صدور سند
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Existing Debt */}
      {editingDebt && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-sky-600/50 w-full max-w-xl rounded-2xl shadow-2xl p-6 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <Edit size={18} className="text-sky-400" />
                <span>ویرایش پرونده نسیه و مانده‌حساب ({editingDebt.debtNumber})</span>
              </h3>
              <button
                onClick={() => setEditingDebt(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditedDebt} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                {/* Type Selection */}
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">نوع پرونده</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setEditType('customer_debt')}
                      className={`p-2.5 rounded-xl border text-center font-bold transition-all flex items-center justify-center gap-2 ${
                        editType === 'customer_debt'
                          ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowDownLeft size={16} />
                      <span>طلب ما از مشتری (نسیه فروش)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditType('partner_payable')}
                      className={`p-2.5 rounded-xl border text-center font-bold transition-all flex items-center justify-center gap-2 ${
                        editType === 'partner_payable'
                          ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowUpRight size={16} />
                      <span>بدهی ما به همکار / بنکدار</span>
                    </button>
                  </div>
                </div>

                {/* Contact Selection */}
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">طرف‌حساب (انتخاب از دفتر تلفن یا ویرایش)</label>
                  <select
                    value={editContactId}
                    onChange={(e) => {
                      setEditContactId(e.target.value);
                      if (e.target.value) {
                        const found = contacts.find(c => c.id === e.target.value);
                        if (found) {
                          setEditContactNameManual(found.name);
                          setEditContactPhoneManual(found.phone || '');
                        }
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  >
                    <option value="">-- وارد کردن یا ویرایش دستی مشخصات شخص --</option>
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone || 'بدون شماره'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">نام طرف‌حساب</label>
                  <input
                    type="text"
                    value={editContactNameManual}
                    onChange={(e) => setEditContactNameManual(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                    placeholder="نام و نام خانوادگی"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">شماره تماس (جهت پیامک)</label>
                  <input
                    type="text"
                    value={editContactPhoneManual}
                    onChange={(e) => setEditContactPhoneManual(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
                    placeholder="0912..."
                  />
                </div>

                {/* Gold Weight */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">معادل طلای ۷۵۰ (گرم)</label>
                  <input
                    type="number"
                    step="0.001"
                    value={editGoldWeight750 || ''}
                    onChange={(e) => handleEditWeightChange(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2 text-amber-200 font-mono font-bold outline-none"
                    placeholder="0.000 گرم"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">محاسبه خودکار ریالی بر مبنای مظنه</span>
                </div>

                {/* Cash Amount */}
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">مبلغ بدهی ({currencyLabel})</label>
                  <input
                    type="number"
                    value={editAmountToman || ''}
                    onChange={(e) => handleEditAmountChange(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold outline-none"
                    placeholder={`0 ${currencyLabel}`}
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    مظنه مبنا: {goldRate18k ? `${formatCurrency(goldRate18k)} ${currencySymbol}` : '—'}
                  </span>
                </div>

                {/* Persian Date Picker with smart placement */}
                <div className="col-span-2 sm:col-span-1">
                  <PersianDatePicker
                    label="تاریخ موعد سررسید (تقویم شمسی)"
                    value={editDueDate}
                    onChange={setEditDueDate}
                    placeholder="انتخاب تاریخ موعد سررسید..."
                    showDueDateBadge={true}
                    placement="auto"
                  />
                </div>

                {/* Registration Date */}
                <div className="col-span-2 sm:col-span-1">
                  <PersianDatePicker
                    label="تاریخ ثبت اولیه پرونده"
                    value={editRegistrationDate}
                    onChange={setEditRegistrationDate}
                    placeholder="تاریخ ثبت..."
                    placement="auto"
                  />
                </div>

                {/* Collateral */}
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">وثیقه یا تضامین</label>
                  <input
                    type="text"
                    value={editCollateralDescription}
                    onChange={(e) => setEditCollateralDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                    placeholder="چک ضمانت صیادی، کارت ملی، طلا..."
                  />
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">شرح و توضیحات معامله</label>
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                    placeholder="بابت خرید سرویس طلا در فاکتور..."
                  />
                </div>
              </div>

              {/* Settlement Alert if partially settled */}
              {(editingDebt.settledAmountToman || 0) > 0 && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-800/50 rounded-xl text-emerald-300 text-[11px] flex justify-between items-center">
                  <span>مبلغ وصول‌شده تا کنون: {formatCurrency(editingDebt.settledAmountToman || 0)} {currencyLabel}</span>
                  <span>مانده جدید: {formatCurrency(Math.max(0, editAmountToman - (editingDebt.settledAmountToman || 0)))} {currencyLabel}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingDebt(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl shadow-md flex items-center gap-1.5"
                >
                  <Check size={15} />
                  <span>ذخیره و اعمال تغییرات پرونده</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Settle Debt (WITH PAYMENT METHOD & ACCOUNT SELECTION) */}
      {settlingDebt && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 text-xs my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-400" />
                <span>ثبت تسویه و دریافت نسیه ({settlingDebt.debtNumber})</span>
              </h3>
              <button
                onClick={() => setSettlingDebt(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Summary Box */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between text-slate-400">
                <span>طرف‌حساب:</span>
                <span className="font-bold text-slate-100">{settlingDebt.contactName}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>مبلغ کل بدهی:</span>
                <span className="font-mono font-bold text-slate-200">{formatCurrency(settlingDebt.amountToman)} {currencySymbol}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>قبلاً تسویه شده:</span>
                <span className="font-mono font-bold text-emerald-400">{formatCurrency(settlingDebt.settledAmountToman || 0)} {currencySymbol}</span>
              </div>
              <div className="flex justify-between text-slate-300 pt-1.5 border-t border-slate-800/80">
                <span className="font-bold">مانده قابل تسویه:</span>
                <span className="font-mono font-black text-rose-400 text-sm">
                  {formatCurrency(Math.max(0, settlingDebt.amountToman - (settlingDebt.settledAmountToman || 0)))} {currencySymbol}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {/* Payment Method */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">روش وصول / پرداخت:</label>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSettlePaymentMethod('cash');
                      setSettleTargetAccountId(cashboxes[0]?.id || '');
                    }}
                    className={`py-2 px-1 rounded-xl border text-center font-bold transition-all ${
                      settlePaymentMethod === 'cash'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    صندوق نقدی
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSettlePaymentMethod('bank');
                      setSettleTargetAccountId(bankAccounts[0]?.id || '');
                    }}
                    className={`py-2 px-1 rounded-xl border text-center font-bold transition-all ${
                      settlePaymentMethod === 'bank'
                        ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    حساب بانکی / کارتخوان
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettlePaymentMethod('gold')}
                    className={`py-2 px-1 rounded-xl border text-center font-bold transition-all ${
                      settlePaymentMethod === 'gold'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    طلای فیزیکی (آبشده)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettlePaymentMethod('discount')}
                    className={`py-2 px-1 rounded-xl border text-center font-bold transition-all ${
                      settlePaymentMethod === 'discount'
                        ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    تخفیف / بخشودگی
                  </button>
                </div>
              </div>

              {/* Target Account if Cash or Bank */}
              {settlePaymentMethod === 'cash' && cashboxes.length > 0 && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">واریز به صندوق:</label>
                  <select
                    value={settleTargetAccountId}
                    onChange={(e) => setSettleTargetAccountId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  >
                    {cashboxes.map(cb => (
                      <option key={cb.id} value={cb.id}>
                        {cb.title} (موجودی: {formatCurrency(cb.balance || 0)} {currencySymbol})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {settlePaymentMethod === 'bank' && bankAccounts.length > 0 && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">واریز به حساب / کارتخوان:</label>
                  <select
                    value={settleTargetAccountId}
                    onChange={(e) => setSettleTargetAccountId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  >
                    {bankAccounts.map(ba => (
                      <option key={ba.id} value={ba.id}>
                        {ba.bankName} - {ba.accountNumber} ({ba.title})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Settlement Gold Weight if Gold Method */}
              {settlePaymentMethod === 'gold' && (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">وزن طلای آبشده دریافتی (۷۵۰):</label>
                  <input
                    type="number"
                    step="0.001"
                    value={settleGoldWeightInput || ''}
                    onChange={(e) => {
                      const g = Number(e.target.value);
                      setSettleGoldWeightInput(g);
                      if (g > 0 && goldRate18k > 0) {
                        setSettleAmountInput(Math.round(g * goldRate18k));
                      }
                    }}
                    className="w-full bg-slate-950 border border-amber-500/50 rounded-xl px-3 py-2 text-amber-200 font-mono font-bold outline-none"
                    placeholder="0.000 گرم"
                  />
                </div>
              )}

              {/* Settle Amount */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  {settlePaymentMethod === 'discount' ? `مبلغ بخشودگی / تخفیف (${currencyLabel}):` : `مبلغ واریزی / وصولی (${currencyLabel}):`}
                </label>
                <input
                  type="number"
                  value={settleAmountInput || ''}
                  onChange={(e) => setSettleAmountInput(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-emerald-500/50 rounded-xl px-3 py-2 text-emerald-300 font-mono font-bold outline-none text-sm"
                  placeholder={`مبلغ به ${currencyLabel}`}
                />
              </div>

              {/* Settlement Notes */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">توضیحات و شماره پیگیری:</label>
                <input
                  type="text"
                  value={settleNotes}
                  onChange={(e) => setSettleNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none"
                  placeholder="شماره فیش واریزی، نام پرداخت‌کننده..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSettlingDebt(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleConfirmSettlement}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl shadow-md"
              >
                تأیید و ثبت دریافت وجه
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: SMS Reminder Generator */}
      {smsModalDebt && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <MessageSquare size={18} className="text-sky-400" />
                <span>پیامک یادآوری تسویه حساب</span>
              </h3>
              <button
                onClick={() => setSmsModalDebt(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-slate-400">
                گیرنده: <strong className="text-slate-200">{smsModalDebt.contactName}</strong> ({smsModalDebt.contactPhone || 'بدون تلفن'})
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 font-sans leading-relaxed whitespace-pre-wrap select-all">
                {generateReminderSms(smsModalDebt)}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <span className="text-[11px] text-slate-500">
                {smsCopied ? 'متن پیامک کپی شد ✓' : 'آماده ارسال از طریق پنل پیامک یا موبایل'}
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleCopySms(generateReminderSms(smsModalDebt))}
                  className="flex items-center gap-1 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold rounded-xl transition-colors"
                >
                  <Copy size={14} />
                  <span>{smsCopied ? 'کپی شد' : 'کپی متن'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSmsModalDebt(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  بستن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Extend Due Date */}
      {editingDueDateDebt && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-sm rounded-2xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <Clock size={18} className="text-amber-400" />
                <span>تمدید مهلت سررسید پرونده</span>
              </h3>
              <button
                onClick={() => setEditingDueDateDebt(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="text-slate-300">
                طرف‌حساب: <strong className="text-slate-100">{editingDueDateDebt.contactName}</strong>
              </div>
              <div className="text-slate-400">
                سررسید فعلی: <span className="font-mono text-rose-400 font-bold">{editingDueDateDebt.dueDate}</span>
              </div>

              <div>
                <PersianDatePicker
                  label="تاریخ سررسید جدید (شمسی)"
                  value={newDueDateInput}
                  onChange={setNewDueDateInput}
                  placeholder="انتخاب تاریخ..."
                  showDueDateBadge={true}
                  placement="auto"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setEditingDueDateDebt(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleSaveExtendedDueDate}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl"
              >
                ثبت تاریخ جدید
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Full Debt File Details */}
      {selectedDebtDetails && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-4 text-xs my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <CreditCard size={20} className="text-amber-400" />
                <h3 className="font-bold text-slate-100 text-sm">
                  پرونده تعهدنامه نسیه #{selectedDebtDetails.debtNumber}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDebtDetails(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* General Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-500 block">طرف‌حساب:</span>
                <span className="font-bold text-slate-100 text-sm">{selectedDebtDetails.contactName}</span>
              </div>
              <div>
                <span className="text-slate-500 block">شماره تماس:</span>
                <span className="font-mono text-slate-300">{selectedDebtDetails.contactPhone || '—'}</span>
              </div>
              <div>
                <span className="text-slate-500 block">نوع پرونده:</span>
                <span className="font-bold text-amber-300">
                  {selectedDebtDetails.type === 'customer_debt' ? 'طلب از مشتری' : 'بدهی به همکار'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">تاریخ ثبت اولیه:</span>
                <span className="font-mono text-slate-300">{selectedDebtDetails.registrationDate}</span>
              </div>
              <div>
                <span className="text-slate-500 block">موعد سررسید:</span>
                <span className="font-mono font-bold text-rose-300">{selectedDebtDetails.dueDate}</span>
              </div>
              <div>
                <span className="text-slate-500 block">مظنه طلا در زمان ثبت:</span>
                <span className="font-mono text-slate-300">
                  {selectedDebtDetails.goldRateAtRegistration ? `${formatCurrency(selectedDebtDetails.goldRateAtRegistration)} ${currencySymbol}` : '—'}
                </span>
              </div>
            </div>

            {/* Financial Status Box */}
            <div className="grid grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
              <div>
                <span className="text-slate-500 block">مبلغ کل تعهد:</span>
                <span className="font-mono font-bold text-slate-200 text-sm">
                  {formatCurrency(selectedDebtDetails.amountToman)} {currencySymbol}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">کل مبالغ تسویه‌شده:</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {formatCurrency(selectedDebtDetails.settledAmountToman || 0)} {currencySymbol}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">مانده تعهد:</span>
                <span className="font-mono font-black text-rose-400 text-base">
                  {formatCurrency(Math.max(0, selectedDebtDetails.amountToman - (selectedDebtDetails.settledAmountToman || 0)))} {currencySymbol}
                </span>
                <span className="text-[10px] text-amber-400 font-mono block">
                  {selectedDebtDetails.goldWeight750 > 0 ? `${selectedDebtDetails.goldWeight750.toFixed(3)} گرم` : '—'}
                </span>
              </div>
            </div>

            {/* Description & Collateral */}
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
              <div><strong className="text-slate-400">شرح معامله:</strong> <span className="text-slate-200">{selectedDebtDetails.description}</span></div>
              {selectedDebtDetails.collateralDescription && (
                <div><strong className="text-slate-400">وثیقه و ضمانت:</strong> <span className="text-amber-300 font-bold">{selectedDebtDetails.collateralDescription}</span></div>
              )}
            </div>

            {/* Settlement History Table */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                <History size={14} className="text-emerald-400" />
                <span>ریز سوابق دریافتی‌ها و تسویه‌های انجام‌شده:</span>
              </h4>

              {selectedDebtDetails.settlementHistory && selectedDebtDetails.settlementHistory.length > 0 ? (
                <div className="border border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-right text-[11px]">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="p-2">تاریخ</th>
                        <th className="p-2">روش پرداخت</th>
                        <th className="p-2">حساب مقصد</th>
                        <th className="p-2 text-left">مبلغ وصولی ({currencyLabel})</th>
                        <th className="p-2">یادداشت</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {selectedDebtDetails.settlementHistory.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-850">
                          <td className="p-2 font-mono text-slate-300">{rec.date}</td>
                          <td className="p-2">
                            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                              {rec.paymentMethod === 'cash' ? 'نقدی' : rec.paymentMethod === 'bank' ? 'بانک' : rec.paymentMethod === 'gold' ? 'طلا' : 'تخفیف'}
                            </span>
                          </td>
                          <td className="p-2 text-slate-400">{rec.accountTitle || '—'}</td>
                          <td className="p-2 text-left font-mono font-bold text-emerald-400">
                            {formatCurrency(rec.amountToman)} {currencySymbol}
                          </td>
                          <td className="p-2 text-slate-400">{rec.notes || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-3 text-center bg-slate-950 rounded-xl border border-slate-800 text-slate-500">
                  هنوز هیچ پرداخت یا تسویه مرحله‌ای برای این پرونده ثبت نشده است.
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDebtToPrint(selectedDebtDetails);
                  }}
                  className="flex items-center gap-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl transition-colors text-xs"
                >
                  <Printer size={14} />
                  <span>چاپ تعهدنامه</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const target = selectedDebtDetails;
                    setSelectedDebtDetails(null);
                    handleOpenEditDebt(target);
                  }}
                  className="flex items-center gap-1 px-4 py-2 bg-sky-900/60 hover:bg-sky-800 text-sky-200 font-bold rounded-xl transition-colors text-xs"
                >
                  <Edit size={14} />
                  <span>ویرایش پرونده</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDebtDetails(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Debt Modal */}
      {selectedDebtToPrint && (
        <DebtPrintModal
          debt={selectedDebtToPrint}
          settings={settings}
          onClose={() => setSelectedDebtToPrint(null)}
        />
      )}
    </div>
  );
};
