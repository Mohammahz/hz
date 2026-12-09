import React, { useState, useMemo } from 'react';
import { 
  X, Bell, AlertTriangle, CheckCircle2, Clock, Calendar, 
  CreditCard, Scale, Building2, Phone, Copy, Check, 
  Volume2, VolumeX, ShieldAlert, ArrowUpRight, ArrowDownLeft,
  ChevronRight, RefreshCw, Send, Sparkles, ExternalLink, CalendarDays
} from 'lucide-react';
import { 
  MaturityAlarmItem, MaturityAlarmCategory, MaturityUrgency, 
  getAlarmStats, playMaturityChime 
} from '../../services/alarmService';
import { 
  CheckItem, DebtItem, WorkshopOrder, Contact, BankAccount, 
  StoreSettings, CheckStatus 
} from '../../types';
import { useCurrency } from '../../utils/currencyHelper';
import { PersianDatePicker } from '../PersianDatePicker';
import { addDaysToJalali, getTodayJalali } from '../../utils/jalaliDate';

interface MaturityAlarmHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  alarms: MaturityAlarmItem[];
  goldRate18k: number;
  bankAccounts?: BankAccount[];
  settings?: StoreSettings;
  onUpdateCheckStatus?: (id: string, status: CheckStatus, targetAccountId?: string, targetType?: 'bank' | 'cash') => void;
  onUpdateDebtDueDate?: (debtId: string, newDueDate: string) => void;
  onUpdateCheckDueDate?: (checkId: string, newDueDate: string) => void;
  onSettleDebt?: (debtId: string) => void;
  onNavigate?: (tab: string) => void;
  onOpenDebts?: () => void;
  onOpenTreasury?: () => void;
  onOpenContacts?: () => void;
  onOpenColleagueLedger?: (contactId: string) => void;
}

export const MaturityAlarmHubModal: React.FC<MaturityAlarmHubModalProps> = ({
  isOpen,
  onClose,
  alarms,
  goldRate18k,
  bankAccounts = [],
  settings,
  onUpdateCheckStatus,
  onUpdateDebtDueDate,
  onUpdateCheckDueDate,
  onSettleDebt,
  onNavigate,
  onOpenDebts,
  onOpenTreasury,
  onOpenContacts,
  onOpenColleagueLedger,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [activeTab, setActiveTab] = useState<'all' | 'receivable' | 'payable' | 'gold' | 'timeline'>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | 'overdue' | 'today' | 'near_3days'>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Quick Action Modals
  const [selectedAlarmForSms, setSelectedAlarmForSms] = useState<MaturityAlarmItem | null>(null);
  const [rolloverAlarm, setRolloverAlarm] = useState<MaturityAlarmItem | null>(null);
  const [newDueDateInput, setNewDueDateInput] = useState<string>('');
  
  // Check Clearance Modal
  const [clearingAlarm, setClearingAlarm] = useState<MaturityAlarmItem | null>(null);
  const [clearTargetAccountId, setClearTargetAccountId] = useState<string>(bankAccounts[0]?.id || '');
  const [clearTargetType, setClearTargetType] = useState<'bank' | 'cash'>('bank');

  const stats = useMemo(() => getAlarmStats(alarms, goldRate18k), [alarms, goldRate18k]);

  if (!isOpen) return null;

  const handlePlaySound = (type: 'urgent' | 'warning' | 'notice') => {
    if (soundEnabled) {
      playMaturityChime(type);
    }
  };

  const handleCopySms = (alarm: MaturityAlarmItem) => {
    navigator.clipboard.writeText(alarm.smsReminderText).catch(() => {});
    setCopiedId(alarm.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleOpenRollover = (alarm: MaturityAlarmItem) => {
    setRolloverAlarm(alarm);
    const todayStr = getTodayJalali().str;
    setNewDueDateInput(addDaysToJalali(todayStr, 7));
  };

  const handleSaveRollover = () => {
    if (!rolloverAlarm || !newDueDateInput) return;
    if (rolloverAlarm.sourceType === 'debt' && onUpdateDebtDueDate) {
      onUpdateDebtDueDate(rolloverAlarm.sourceId, newDueDateInput);
    } else if (rolloverAlarm.sourceType === 'check' && onUpdateCheckDueDate) {
      onUpdateCheckDueDate(rolloverAlarm.sourceId, newDueDateInput);
    }
    setRolloverAlarm(null);
  };

  const handleConfirmClearCheck = () => {
    if (!clearingAlarm || !onUpdateCheckStatus) return;
    onUpdateCheckStatus(clearingAlarm.sourceId, 'cleared', clearTargetAccountId, clearTargetType);
    setClearingAlarm(null);
  };

  // Filter alarms
  const filteredAlarms = alarms.filter(alarm => {
    // Category tab filter
    if (activeTab === 'receivable' && alarm.category !== 'check_receivable') return false;
    if (activeTab === 'payable' && alarm.category !== 'check_payable') return false;
    if (activeTab === 'gold' && (alarm.category !== 'gold_debt' && alarm.category !== 'contact_commitment')) return false;

    // Urgency filter
    if (urgencyFilter === 'overdue' && alarm.urgency !== 'overdue') return false;
    if (urgencyFilter === 'today' && alarm.urgency !== 'today') return false;
    if (urgencyFilter === 'near_3days' && (alarm.urgency !== 'near_3days' && alarm.urgency !== 'today')) return false;

    // Search filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = alarm.contactName.toLowerCase().includes(q);
      const matchTitle = alarm.title.toLowerCase().includes(q);
      const matchCheckNum = alarm.checkNumber?.includes(q);
      const matchSayad = alarm.sayadId?.includes(q);
      const matchBank = alarm.bankName?.toLowerCase().includes(q);
      if (!matchName && !matchTitle && !matchCheckNum && !matchSayad && !matchBank) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-right">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner shrink-0 relative">
              <Bell size={22} className="animate-bounce" />
              {stats.urgentCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-600 text-white rounded-full text-[10px] font-black flex items-center justify-center border-2 border-slate-900 animate-pulse">
                  {stats.urgentCount}
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-100">
                  مرکز هوشمند آلارم سررسید چک‌ها و تسویه‌های طلایی
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono">
                  نسخه طلایی
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                سامانه پایش سررسید چک‌های صیادی، تعهدات وزنی عیار ۷۵۰، و کنترل نقدینگی حساب‌ها
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Chime Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) handlePlaySound('notice');
              }}
              title={soundEnabled ? 'صدای زنگوله فعال است (کلیک برای بی‌صدا کردن)' : 'بی‌صدا (کلیک برای فعال‌سازی صدا)'}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                soundEnabled 
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25' 
                  : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
              }`}
            >
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>

            {/* Test Chime */}
            {soundEnabled && (
              <button
                type="button"
                onClick={() => handlePlaySound('warning')}
                title="تست صدای هشدار"
                className="hidden sm:inline-flex items-center gap-1 text-[10px] px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 font-bold transition-colors cursor-pointer"
              >
                <span>تست صدا</span>
              </button>
            )}

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Top KPI Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 p-3 sm:p-5 bg-slate-950/60 border-b border-slate-800/80 shrink-0">
          
          {/* 1. Urgent Alarms */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold">هشدارهای فوری (امروز/معوق)</span>
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-black font-mono text-rose-400">
                {stats.urgentCount}
              </span>
              <span className="text-[11px] text-slate-400">مورد بحرانی</span>
            </div>
            <div className="text-[10px] text-rose-300/80 mt-1 flex items-center gap-1">
              <span>{stats.overdueCount} معوق گذشته</span>
              <span>•</span>
              <span>{stats.todayCount} سررسید امروز</span>
            </div>
          </div>

          {/* 2. Receivable Checks */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold">چک‌های دریافتنی مشتریان</span>
              <CreditCard size={14} className="text-emerald-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-xl font-black font-mono text-emerald-400">
                {formatCurrency(stats.receivableChecksAmount)}
              </span>
              <span className="text-[10px] text-slate-400">{currencyLabel}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              تعداد: <strong className="text-slate-200">{stats.receivableChecksCount} فقره</strong> در صف وصول
            </div>
          </div>

          {/* 3. Payable Checks & Bank Deficits */}
          <div className={`rounded-2xl p-3 border flex flex-col justify-between transition-colors ${
            stats.payableDeficitAlertsCount > 0 
              ? 'bg-rose-950/40 border-rose-700/60' 
              : 'bg-slate-900/90 border-slate-800'
          }`}>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold">چک‌های پرداختی به همکاران</span>
              <Building2 size={14} className={stats.payableDeficitAlertsCount > 0 ? 'text-rose-400' : 'text-blue-400'} />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-xl font-black font-mono text-blue-300">
                {formatCurrency(stats.payableChecksAmount)}
              </span>
              <span className="text-[10px] text-slate-400">{currencyLabel}</span>
            </div>
            <div className="text-[10px] mt-1">
              {stats.payableDeficitAlertsCount > 0 ? (
                <span className="text-rose-400 font-bold flex items-center gap-1">
                  <ShieldAlert size={12} className="shrink-0 animate-pulse" />
                  {stats.payableDeficitAlertsCount} چک کسری موجودی دارد!
                </span>
              ) : (
                <span className="text-slate-400">
                  {stats.payableChecksCount} فقره چک صادره (موجودی کافی)
                </span>
              )}
            </div>
          </div>

          {/* 4. Gold Commitments (وزنی ۷۵۰) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold">تسویه‌های طلایی (عیار ۷۵۰)</span>
              <Scale size={14} className="text-amber-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-xl font-black font-mono text-amber-300">
                {stats.totalGoldWeight750.toFixed(2)}
              </span>
              <span className="text-[11px] font-bold text-amber-400">گرم ۷۵۰</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              ارزش روز: <span className="font-mono text-amber-200 font-bold">{formatCurrency(stats.goldEstimatedValueToman)}</span> {currencySymbol}
            </div>
          </div>

        </div>

        {/* Filter Toolbar */}
        <div className="p-3 sm:p-4 bg-slate-950/40 border-b border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shrink-0">
          {/* Main Category Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              همه آلارم‌ها ({alarms.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('receivable')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                activeTab === 'receivable'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <CreditCard size={13} />
              <span>چک‌های دریافتی ({stats.receivableChecksCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('payable')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                activeTab === 'payable'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Building2 size={13} />
              <span>چک‌های پرداختی ({stats.payableChecksCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gold')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                activeTab === 'gold'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Scale size={13} />
              <span>تسویه‌های طلایی ({stats.goldSettlementCount})</span>
            </button>
          </div>

          {/* Search & Urgency Pill */}
          <div className="flex items-center gap-2">
            {/* Search Input */}
            <input
              type="text"
              placeholder="جستجو نام، شماره چک، صیاد..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50 w-full sm:w-56"
            />

            {/* Quick Urgency Selector */}
            <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-[11px] shrink-0">
              <button
                type="button"
                onClick={() => setUrgencyFilter('all')}
                className={`px-2 py-0.5 rounded-lg font-bold transition-colors ${
                  urgencyFilter === 'all' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                کل
              </button>
              <button
                type="button"
                onClick={() => setUrgencyFilter('overdue')}
                className={`px-2 py-0.5 rounded-lg font-bold transition-colors ${
                  urgencyFilter === 'overdue' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                معوق
              </button>
              <button
                type="button"
                onClick={() => setUrgencyFilter('today')}
                className={`px-2 py-0.5 rounded-lg font-bold transition-colors ${
                  urgencyFilter === 'today' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                امروز
              </button>
              <button
                type="button"
                onClick={() => setUrgencyFilter('near_3days')}
                className={`px-2 py-0.5 rounded-lg font-bold transition-colors ${
                  urgencyFilter === 'near_3days' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                تا ۳ روز
              </button>
            </div>
          </div>
        </div>

        {/* Alarms List Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3">
          {filteredAlarms.length === 0 ? (
            <div className="text-center py-14 px-4 bg-slate-950/40 rounded-3xl border border-dashed border-slate-800">
              <CheckCircle2 size={42} className="text-emerald-400 mx-auto mb-3" />
              <div className="text-sm font-bold text-slate-200">
                هیچ سررسید معوق یا هشداری با این فیلترها وجود ندارد
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                تمامی چک‌ها، بدهی‌ها و تسویه‌های طلایی در وضعیت عادی قرار دارند یا موعد سررسید آن‌ها فراتر از بازه اعلامی است.
              </p>
            </div>
          ) : (
            filteredAlarms.map((alarm) => {
              const isOverdue = alarm.urgency === 'overdue';
              const isToday = alarm.urgency === 'today';
              const isNear = alarm.urgency === 'near_3days';

              return (
                <div 
                  key={alarm.id}
                  className={`rounded-2xl p-4 border transition-all hover:border-slate-600/80 ${
                    isOverdue 
                      ? 'bg-rose-950/30 border-rose-800/60 hover:bg-rose-950/40' 
                      : isToday 
                        ? 'bg-amber-950/30 border-amber-700/60 hover:bg-amber-950/40' 
                        : isNear 
                          ? 'bg-orange-950/20 border-orange-800/40 hover:bg-orange-950/30' 
                          : 'bg-slate-900/80 border-slate-800 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    
                    {/* Right side: Category, Urgency, Title */}
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        
                        {/* Urgency Badge */}
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1 border ${
                          isOverdue 
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse' 
                            : isToday 
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/50' 
                              : isNear 
                                ? 'bg-orange-500/20 text-orange-300 border-orange-500/40' 
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          <Clock size={11} />
                          <span>{alarm.urgencyLabel}</span>
                        </span>

                        {/* Category Badge */}
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          alarm.category === 'check_receivable'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                            : alarm.category === 'check_payable'
                              ? 'bg-blue-950 text-blue-300 border-blue-800'
                              : alarm.category === 'gold_debt'
                                ? 'bg-amber-950 text-amber-300 border-amber-800'
                                : 'bg-purple-950 text-purple-300 border-purple-800'
                        }`}>
                          {alarm.category === 'check_receivable' && 'چک دریافتنی مشتری'}
                          {alarm.category === 'check_payable' && 'چک پرداختنی به همکار'}
                          {alarm.category === 'gold_debt' && 'تسویه بدهی وزنی طلای ۷۵۰'}
                          {alarm.category === 'contact_commitment' && 'تعهد دفتری همکار'}
                          {alarm.category === 'workshop_delivery' && 'تحویل کارگاه طلاسازی'}
                        </span>

                        {/* Due Date */}
                        <span className="text-xs text-slate-400 font-mono flex items-center gap-1 mr-1">
                          <Calendar size={12} className="text-slate-500" />
                          موعد: <strong className="text-slate-200">{alarm.dueDate}</strong>
                        </span>
                      </div>

                      {/* Main Title & Description */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                          <span>{alarm.title}</span>
                          {alarm.bankDeficit?.hasDeficit && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-600 text-white font-black animate-pulse">
                              کسری حساب!
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                          {alarm.description}
                        </p>
                      </div>

                      {/* Extra Technical Details */}
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400 font-mono">
                        {alarm.sayadId && (
                          <span>صیاد: <strong className="text-slate-300">{alarm.sayadId}</strong></span>
                        )}
                        {alarm.contactPhone && (
                          <a 
                            href={`tel:${alarm.contactPhone}`}
                            className="flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors"
                          >
                            <Phone size={11} />
                            <span>{alarm.contactPhone}</span>
                          </a>
                        )}
                      </div>

                      {/* Bank Deficit Warning Box */}
                      {alarm.bankDeficit?.hasDeficit && (
                        <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-700/60 text-xs text-rose-200 mt-2 space-y-1">
                          <div className="font-bold flex items-center gap-1 text-rose-300">
                            <ShieldAlert size={14} className="text-rose-400 shrink-0" />
                            <span>هشدار کسری موجودی حساب {alarm.bankDeficit.bankName}:</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 font-mono text-[11px] pt-1">
                            <div>مبلغ چک: <strong className="text-white">{formatCurrency(alarm.bankDeficit.checkAmount)}</strong></div>
                            <div>موجودی حساب: <strong className="text-amber-300">{formatCurrency(alarm.bankDeficit.currentBalance)}</strong></div>
                            <div className="text-rose-300 font-bold">کسری: <strong>{formatCurrency(alarm.bankDeficit.deficitAmount)}</strong> {currencyLabel}</div>
                          </div>
                        </div>
                      )}

                      {/* Gold Valuation Swing Info */}
                      {alarm.goldValuation && alarm.goldValuation.variancePercent !== undefined && alarm.goldValuation.variancePercent !== 0 && (
                        <div className="p-2 rounded-xl bg-amber-950/40 border border-amber-800/40 text-[11px] text-amber-300 flex items-center justify-between gap-2 mt-2">
                          <div className="flex items-center gap-1">
                            <Scale size={13} className="text-amber-400" />
                            <span>نوسان مظنه طلا از زمان ثبت:</span>
                            <strong className="font-mono">{alarm.goldValuation.variancePercent > 0 ? '+' : ''}{alarm.goldValuation.variancePercent}٪</strong>
                          </div>
                          <div className="font-mono text-slate-300">
                            ارزش روز تعهد: <strong className="text-amber-300">{formatCurrency(alarm.goldValuation.liveValueToman)}</strong> {currencyLabel}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Left side: Figures & Quick Action Buttons */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800/80">
                      
                      {/* Monetary or Weight Value */}
                      <div className="text-right lg:text-left">
                        {alarm.goldWeight750 > 0 && (
                          <div className="text-base sm:text-lg font-black font-mono text-amber-300">
                            {alarm.goldWeight750.toFixed(3)} <span className="text-xs font-sans text-amber-400">گرم ۷۵۰</span>
                          </div>
                        )}
                        {alarm.amountToman > 0 && (
                          <div className="text-sm font-bold font-mono text-slate-200">
                            {formatCurrency(alarm.amountToman)} <span className="text-[10px] font-sans text-slate-400">{currencyLabel}</span>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons Row */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        
                        {/* Check Clear Action */}
                        {alarm.sourceType === 'check' && alarm.category === 'check_receivable' && (
                          <button
                            type="button"
                            onClick={() => setClearingAlarm(alarm)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                          >
                            <CheckCircle2 size={13} />
                            <span>وصول چک</span>
                          </button>
                        )}

                        {/* Settle Gold / Open Colleague Ledger */}
                        {(alarm.category === 'gold_debt' || alarm.category === 'contact_commitment') && (
                          <button
                            type="button"
                            onClick={() => {
                              if (onOpenColleagueLedger && alarm.contactId) {
                                onClose();
                                onOpenColleagueLedger(alarm.contactId);
                              } else if (onOpenDebts) {
                                onClose();
                                onOpenDebts();
                              }
                            }}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                          >
                            <Scale size={13} />
                            <span>تسویه / مظنه طلا</span>
                          </button>
                        )}

                        {/* Rollover / Extend Due Date */}
                        <button
                          type="button"
                          onClick={() => handleOpenRollover(alarm)}
                          title="تمدید سررسید و تعیین موعد جدید"
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Calendar size={12} className="text-amber-400" />
                          <span>تمدید</span>
                        </button>

                        {/* Copy Official SMS */}
                        <button
                          type="button"
                          onClick={() => handleCopySms(alarm)}
                          title="کپی متن پیامک رسمی یادآوری صنف زرگری"
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === alarm.id ? (
                            <>
                              <Check size={12} className="text-emerald-400" />
                              <span className="text-emerald-400 text-[11px] font-bold">کپی شد!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} className="text-slate-400" />
                              <span className="text-[11px]">متن پیامک</span>
                            </>
                          )}
                        </button>

                        {/* Call Button */}
                        {alarm.contactPhone && (
                          <a
                            href={`tel:${alarm.contactPhone}`}
                            title={`تماس تلفنی با ${alarm.contactName}`}
                            className="p-1.5 bg-slate-800 hover:bg-emerald-950 hover:text-emerald-300 text-slate-400 rounded-lg text-xs transition-colors cursor-pointer"
                          >
                            <Phone size={13} />
                          </a>
                        )}

                      </div>
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="text-slate-400 text-[11px] flex items-center gap-2">
            <span>میانبرهای دسترسی مستقیم:</span>
            {onOpenTreasury && (
              <button 
                onClick={() => { onClose(); onOpenTreasury(); }}
                className="text-amber-400 hover:underline cursor-pointer"
              >
                دفتر چک‌های خزانه‌داری
              </button>
            )}
            <span>•</span>
            {onOpenDebts && (
              <button 
                onClick={() => { onClose(); onOpenDebts(); }}
                className="text-amber-400 hover:underline cursor-pointer"
              >
                کارتابل نسیه و مطالبات
              </button>
            )}
            <span>•</span>
            {onOpenContacts && (
              <button 
                onClick={() => { onClose(); onOpenContacts(); }}
                className="text-amber-400 hover:underline cursor-pointer"
              >
                دفتر اشخاص و کیفی‌ها
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            بستن مرکز آلارم
          </button>
        </div>

      </div>

      {/* Rollover Due Date Sub-Modal */}
      {rolloverAlarm && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4 text-right">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                <Calendar className="text-amber-400" size={16} />
                <span>تمدید سررسید: {rolloverAlarm.title}</span>
              </h3>
              <button onClick={() => setRolloverAlarm(null)} className="text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              سررسید فعلی: <strong className="text-rose-400 font-mono">{rolloverAlarm.dueDate}</strong> ({rolloverAlarm.urgencyLabel})
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                تاریخ موعد سررسید جدید:
              </label>
              <PersianDatePicker
                value={newDueDateInput}
                onChange={setNewDueDateInput}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRolloverAlarm(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleSaveRollover}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-md transition-all active:scale-95"
              >
                ثبت موعد جدید
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Check Clearance Sub-Modal */}
      {clearingAlarm && (
        <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4 text-right">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                <CheckCircle2 className="text-emerald-400" size={16} />
                <span>وصول چک صیادی به حساب طلافروشی</span>
              </h3>
              <button onClick={() => setClearingAlarm(null)} className="text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1 text-xs">
              <div>شماره چک: <strong className="text-amber-300 font-mono">#{clearingAlarm.checkNumber}</strong></div>
              <div>مبلغ چک: <strong className="text-emerald-400 font-mono text-sm">{formatCurrency(clearingAlarm.amountToman)}</strong> {currencyLabel}</div>
              <div>صادرکننده: <strong className="text-slate-200">{clearingAlarm.contactName}</strong></div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                واریز به حساب بانکی طلافروشی:
              </label>
              <select
                value={clearTargetAccountId}
                onChange={(e) => setClearTargetAccountId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200"
              >
                {bankAccounts.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.bankName} - {b.accountNumber} (موجودی: {formatCurrency(b.balance)} ت)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setClearingAlarm(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleConfirmClearCheck}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95"
              >
                تأیید وصول و افزایش موجودی
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
