import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, Scale, 
  ShoppingCart, AlertCircle, ArrowUpRight, ArrowDownRight, 
  PlusCircle, FileText, CheckCircle2, Wallet, Coins, RefreshCw, BarChart2,
  Activity, Globe, Sparkles, Clock, Check, Download, Upload, CreditCard, ShieldAlert,
  Lock, KeyRound, ShieldCheck, X, Shield, Eye, EyeOff
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from 'recharts';
import { GoldRate, Product, SaleInvoice, CheckItem, Contact, DebtItem, AppSettings } from '../types';
import { fetchAssetHistory, RateHistoryPoint } from '../services/rateService';
import { exportAllDataAsJSON, restoreAllDataFromJSON } from '../services/storageService';
import { encryptData, decryptData } from '../utils/cryptoUtils';
import { useCurrency } from '../utils/currencyHelper';
import { MazanehBoard } from '../components/MazanehBoard';
import { TradingWorkbench } from '../components/TradingWorkbench';

import { DashboardMaturityAlertBanner } from '../components/alarms/DashboardMaturityAlertBanner';
import { MaturityAlarmItem } from '../services/alarmService';

interface DashboardViewProps {
  currentTheme?: 'day' | 'night';
  rates?: GoldRate[];
  products: Product[];
  invoices: SaleInvoice[];
  purchases?: any[];
  checks: CheckItem[];
  contacts: Contact[];
  debts?: DebtItem[];
  maturityAlarms?: MaturityAlarmItem[];
  goldRate18k?: number;
  isFetchingRates?: boolean;
  onRefreshRates?: () => void;
  onNavigate: (tab: string) => void;
  onOpenScale?: () => void;
  onOpenAlarmHub?: () => void;
  onUpdateRate?: (assetType: string, newPrice: number) => void;
  onPrintInvoice?: (invoice: SaleInvoice) => void;
  onDataRestored?: () => void;
  onReloadData?: () => void;
  settings?: AppSettings;
  onUpdateSettings?: (settings: AppSettings) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentTheme,
  rates = [],
  products = [],
  invoices = [],
  purchases = [],
  checks = [],
  contacts = [],
  debts = [],
  maturityAlarms = [],
  goldRate18k: propGoldRate18k,
  isFetchingRates = false,
  onRefreshRates,
  onNavigate,
  onOpenScale,
  onOpenAlarmHub,
  onUpdateRate,
  onPrintInvoice,
  onDataRestored,
  settings,
  onUpdateSettings,
}) => {
  const { currencyUnit, currencyLabel, currencySymbol, formatCurrency, formatShort, fromToman, toToman } = useCurrency();
  const [chartPeriod, setChartPeriod] = useState<'1D' | '7D' | '30D' | '1Y'>('7D');
  const [selectedAssetForChart, setSelectedAssetForChart] = useState<string>('gold_18k');
  const [manualPriceInput, setManualPriceInput] = useState<{ [key: string]: string }>({});
  const [chartHistory, setChartHistory] = useState<RateHistoryPoint[]>([]);
  const [isLoadingChart, setIsLoadingChart] = useState<boolean>(false);
  const [editingAsset, setEditingAsset] = useState<string | null>(null);
  const [backupSuccess, setBackupSuccess] = useState<boolean>(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Backup & Crypto Modals State
  const [isBackupModalOpen, setIsBackupModalOpen] = useState<boolean>(false);
  const [backupStep, setBackupStep] = useState<'choice' | 'encrypt'>('choice');
  const [encryptPassword, setEncryptPassword] = useState<string>('');
  const [encryptPasswordConfirm, setEncryptPasswordConfirm] = useState<string>('');
  const [encryptError, setEncryptError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isEncrypting, setIsEncrypting] = useState<boolean>(false);

  // Decryption Restore Modal State
  const [isDecryptModalOpen, setIsDecryptModalOpen] = useState<boolean>(false);
  const [pendingEncryptedContent, setPendingEncryptedContent] = useState<string | null>(null);
  const [decryptPassword, setDecryptPassword] = useState<string>('');
  const [decryptError, setDecryptError] = useState<string | null>(null);
  const [showDecryptPassword, setShowDecryptPassword] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);

  const [activeTheme, setActiveTheme] = useState<'day' | 'night'>(() => {
    if (currentTheme) return currentTheme;
    if (typeof document !== 'undefined') {
      const dt = document.documentElement.getAttribute('data-theme');
      if (dt === 'day' || document.documentElement.classList.contains('theme-day')) return 'day';
    }
    return 'night';
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync theme reactively
  useEffect(() => {
    if (currentTheme) {
      setActiveTheme(currentTheme);
    }
  }, [currentTheme]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const observer = new MutationObserver(() => {
      const isDay = document.documentElement.getAttribute('data-theme') === 'day' || document.documentElement.classList.contains('theme-day');
      setActiveTheme(isDay ? 'day' : 'night');
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    return () => observer.disconnect();
  }, []);

  const showNotification = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message: msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Standard JSON Backup (معمولی)
  const handleDownloadStandardBackup = () => {
    try {
      const jsonStr = exportAllDataAsJSON();
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}`;
      link.setAttribute('href', url);
      link.setAttribute('download', `gold_store_backup_${dateStr}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setIsBackupModalOpen(false);
      setBackupSuccess(true);
      setBackupMessage('فایل پشتیبان استاندارد (JSON) دانلود شد.');
      showNotification('نسخه پشتیبان استاندارد با موفقیت دانلود شد.');
      setTimeout(() => {
        setBackupSuccess(false);
        setBackupMessage(null);
      }, 4000);
    } catch (err) {
      showNotification('خطا در تهیه نسخه پشتیبان استاندارد.', 'error');
    }
  };

  // Encrypted Backup (AES-256 رمزنگاری شده)
  const handleConfirmEncryptedBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    setEncryptError(null);

    if (!encryptPassword || encryptPassword.length < 4) {
      setEncryptError('رمز عبور باید حداقل ۴ کاراکتر باشد.');
      return;
    }
    if (encryptPassword !== encryptPasswordConfirm) {
      setEncryptError('تکرار رمز عبور با رمز اصلی مطابقت ندارد.');
      return;
    }

    try {
      setIsEncrypting(true);
      const plainJson = exportAllDataAsJSON();
      const encryptedJson = await encryptData(plainJson, encryptPassword);
      const blob = new Blob([encryptedJson], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}`;
      link.setAttribute('href', url);
      link.setAttribute('download', `gold_store_encrypted_${dateStr}.goldbackup`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setIsEncrypting(false);
      setIsBackupModalOpen(false);
      setEncryptPassword('');
      setEncryptPasswordConfirm('');
      setBackupStep('choice');
      setBackupSuccess(true);
      setBackupMessage('فایل پشتیبان رمزنگاری‌شده (AES-256) دانلود شد.');
      showNotification('فایل پشتیبان رمزنگاری‌شده فوق امنیتی با موفقیت دانلود شد.');
      setTimeout(() => {
        setBackupSuccess(false);
        setBackupMessage(null);
      }, 4000);
    } catch (err: any) {
      setIsEncrypting(false);
      setEncryptError('خطا در رمزنگاری داده‌ها: ' + (err.message || 'نامشخص'));
    }
  };

  // File Upload Processor (Supports both Plain JSON and Encrypted .goldbackup/.json)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        // Check if file is encrypted
        if (content.includes('"format": "gold-encrypted-backup"') || content.includes('"format":"gold-encrypted-backup"')) {
          setPendingEncryptedContent(content);
          setDecryptPassword('');
          setDecryptError(null);
          setIsDecryptModalOpen(true);
        } else {
          // Standard restore
          const success = restoreAllDataFromJSON(content);
          if (success) {
            showNotification('اطلاعات پشتیبان با موفقیت بازیابی شد.');
            if (onDataRestored) onDataRestored();
            else window.location.reload();
          } else {
            showNotification('فایل انتخاب شده معتبر نیست یا ساختار آن مغایرت دارد.', 'error');
          }
        }
      } catch (error) {
        showNotification('خطا در خواندن فایل پشتیبان.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Confirm Decrypt and Restore
  const handleConfirmDecrypt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingEncryptedContent) return;

    try {
      setIsDecrypting(true);
      setDecryptError(null);
      const decryptedJson = await decryptData(pendingEncryptedContent, decryptPassword);
      const success = restoreAllDataFromJSON(decryptedJson);
      setIsDecrypting(false);

      if (success) {
        setIsDecryptModalOpen(false);
        setPendingEncryptedContent(null);
        setDecryptPassword('');
        showNotification('پشتیبان رمزنگاری‌شده با موفقیت رمزگشایی و بازیابی شد.');
        if (onDataRestored) onDataRestored();
        else window.location.reload();
      } else {
        setDecryptError('ساختار داده‌های فایل پس از رمزگشایی نامعتبر است.');
      }
    } catch (err: any) {
      setIsDecrypting(false);
      setDecryptError(err.message || 'رمز عبور وارد شده اشتباه است.');
    }
  };

  const defaultGold18kObj: GoldRate = {
    assetType: 'gold_18k',
    title: 'طلای ۱۸ عیار (۷۵۰)',
    price: propGoldRate18k || 19040000,
    changePercent: 0.25,
    changeAmount: 47000,
    lastUpdated: 'لحظه‌ای',
    source: 'اتحادیه طلا (TGJU)',
  };

  const defaultRatesList: GoldRate[] = [
    defaultGold18kObj,
    { assetType: 'mazaneh', title: 'مظنه مثقال طلا', price: Math.round((propGoldRate18k || 19040000) * 4.3318), changePercent: 0.25, changeAmount: 200000, lastUpdated: 'لحظه‌ای', source: 'بازار تهران' },
    { assetType: 'coin_emami', title: 'سکه تمام امامی (طرح جدید)', price: 188990000, changePercent: 0.15, changeAmount: 250000, lastUpdated: 'لحظه‌ای', source: 'صرافی ملی' },
    { assetType: 'usd_irr', title: 'دلار بازار آزاد', price: 185600, changePercent: -0.75, changeAmount: -1400, lastUpdated: 'لحظه‌ای', source: 'بازار آزاد' },
  ];

  const activeRates = rates.length > 0 ? rates : defaultRatesList;
  const gold18k = activeRates.find(r => r.assetType === 'gold_18k') || defaultGold18kObj;

  // Load Real History Data for Chart
  useEffect(() => {
    let isMounted = true;
    setIsLoadingChart(true);

    fetchAssetHistory(selectedAssetForChart, chartPeriod)
      .then((data) => {
        if (isMounted) {
          setChartHistory(data);
          setIsLoadingChart(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoadingChart(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedAssetForChart, chartPeriod]);

  // Calculations for KPI cards
  const totalSalesAmount = (invoices || []).reduce((sum, inv) => sum + (inv.finalPayable || 0), 0);
  const totalProfitAmount = (invoices || []).reduce((sum, inv) => sum + (inv.totalProfit || 0), 0);
  const totalAvailableGoldWeight = (products || [])
    .filter(p => p.status === 'available')
    .reduce((sum, p) => sum + (p.netGoldWeight || p.weight || 0), 0);
  const currentGoldPrice = propGoldRate18k || (gold18k ? gold18k.price : 19040000);
  const totalAvailableGoldValue = Math.round(totalAvailableGoldWeight * currentGoldPrice);
  
  const totalCustomerDebt = (debts || [])
    .filter(d => d.type === 'customer_debt' && d.status !== 'settled')
    .reduce((sum, d) => sum + (d.amountToman - (d.settledAmountToman || 0)), 0);

  const overdueDebtsList = (debts || []).filter(d => d.status === 'overdue');

  const pendingChecksCount = (checks || []).filter(c => c.type === 'receivable' && (c.status === 'received' || c.status === 'in_clearing')).length;
  const pendingChecksSum = (checks || [])
    .filter(c => c.type === 'receivable' && (c.status === 'received' || c.status === 'in_clearing'))
    .reduce((sum, c) => sum + (c.amount || 0), 0);

  const selectedRateObj = activeRates.find(r => r.assetType === selectedAssetForChart) || gold18k;
  const isUSDAsset = selectedAssetForChart === 'ounce_usd';

  // Chart data source
  const chartData = chartHistory.length > 0
    ? chartHistory
    : (selectedRateObj.history && selectedRateObj.history.length > 0)
      ? selectedRateObj.history
      : [
          { time: '۱۰:۰۰', price: Math.round(selectedRateObj.price * 0.995) },
          { time: '۱۲:۰۰', price: Math.round(selectedRateObj.price * 0.998) },
          { time: '۱۴:۳۰', price: selectedRateObj.price },
        ];

  // Chart Statistics (Min, Max, Change in Period)
  const pricesInChart = chartData.map(d => d.price).filter(p => p > 0);
  const minPriceInChart = pricesInChart.length > 0 ? Math.min(...pricesInChart) : selectedRateObj.price;
  const maxPriceInChart = pricesInChart.length > 0 ? Math.max(...pricesInChart) : selectedRateObj.price;
  const firstPriceInChart = pricesInChart.length > 0 ? pricesInChart[0] : selectedRateObj.price;
  const lastPriceInChart = pricesInChart.length > 0 ? pricesInChart[pricesInChart.length - 1] : selectedRateObj.price;
  const periodDiff = lastPriceInChart - firstPriceInChart;
  const periodDiffPercent = firstPriceInChart > 0 ? Number(((periodDiff / firstPriceInChart) * 100).toFixed(2)) : 0;

  const handleManualPriceSave = (assetType: string) => {
    const rawVal = manualPriceInput[assetType];
    if (!rawVal) return;
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    const englishStr = String(rawVal).replace(/[۰-۹]/g, (w) => String(persianDigits.indexOf(w))).replace(/,/g, '').trim();
    const val = Number(englishStr);
    if (val && val > 0 && onUpdateRate) {
      const isUSD = assetType === 'ounce_usd';
      const valToSave = isUSD ? val : toToman(val);
      onUpdateRate(assetType, valToSave);
      setManualPriceInput(prev => ({ ...prev, [assetType]: '' }));
      setEditingAsset(null);
      showNotification(`نرخ با موفقیت به ${val.toLocaleString('fa-IR')} ${isUSD ? '$' : currencyLabel} بروزرسانی شد.`);
    }
  };

  const isDayTheme = activeTheme === 'day';
  
  // Navy blue for day theme, amber gold for dark theme
  const chartStrokeColor = isDayTheme ? '#1e3a8a' : '#f59e0b';
  const chartGradientColor = isDayTheme ? '#1e3a8a' : '#f59e0b';
  const chartGridColor = isDayTheme ? '#cbd5e1' : '#1e293b';
  const chartTooltipBg = isDayTheme ? '#ffffff' : '#0f172a';
  const chartTooltipBorder = isDayTheme ? '#1e3a8a' : '#f59e0b';
  const chartTooltipText = isDayTheme ? '#0f172a' : '#f8fafc';
  const chartIconColor = isDayTheme ? 'text-blue-900' : 'text-amber-400';
  const chartActiveBtnColor = isDayTheme 
    ? 'bg-blue-900 text-white font-bold shadow-md shadow-blue-950/25' 
    : 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-md shadow-amber-500/25';
  const chartSelectBorder = isDayTheme ? 'focus:border-blue-900' : 'focus:border-amber-500';

  // Dynamic Trend info for badge
  const isPositiveTrend = periodDiff !== 0 ? periodDiff > 0 : (selectedRateObj.changePercent >= 0);
  const isNeutralTrend = periodDiff === 0 && selectedRateObj.changePercent === 0;

  return (
    <div className="space-y-6">
      {/* Hidden File Input for Restore (supports .json and .goldbackup) */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".json,.goldbackup" 
        className="hidden" 
      />

      {/* Floating Notification Toast */}
      {notification && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl border shadow-xl flex items-center gap-2 text-sm font-medium transition-all animate-bounce ${
          notification.type === 'success' 
            ? 'bg-emerald-950/95 text-emerald-300 border-emerald-600 shadow-emerald-900/30' 
            : 'bg-rose-950/95 text-rose-300 border-rose-600 shadow-rose-900/30'
        }`}>
          {notification.type === 'success' ? <CheckCircle2 size={18} className="text-emerald-400" /> : <AlertCircle size={18} className="text-rose-400" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Top Banner: Quick Actions, Live Status & Backup Button */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-100">پیشخوان معاملات</h2>
            <span className="flex items-center gap-1 text-[11px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              نرخ لحظه‌ای
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Backup Button with Choice of Standard or Encrypted */}
          <button
            onClick={() => {
              setBackupStep('choice');
              setEncryptError(null);
              setEncryptPassword('');
              setEncryptPasswordConfirm('');
              setIsBackupModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-950/80 to-teal-950/80 hover:from-emerald-900 hover:to-teal-900 text-emerald-300 rounded-xl text-xs font-bold border border-emerald-600/50 shadow-sm shadow-emerald-950/40 transition-all active:scale-95 group"
            title="تهیه نسخه پشتیبان (معمولی یا رمزنگاری‌شده)"
          >
            <Download size={15} className={`transition-transform group-hover:-translate-y-0.5 ${backupSuccess ? 'text-emerald-400 animate-pulse' : 'text-emerald-400'}`} />
            <span>{backupSuccess ? (backupMessage || 'پشتیبان دانلود شد ✓') : 'پشتیبان‌گیری'}</span>
          </button>

          {/* Restore Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition-all"
            title="بازیابی اطلاعات از فایل پشتیبان (معمولی یا رمزدار)"
          >
            <Upload size={14} />
            <span>بازیابی</span>
          </button>

          {onRefreshRates && (
            <button
              onClick={onRefreshRates}
              disabled={isFetchingRates}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl text-xs font-semibold border border-amber-500/30 transition-all disabled:opacity-50"
              title="دریافت آخرین نرخ‌ها از اتحادیه طلا"
            >
              <RefreshCw size={14} className={isFetchingRates ? 'animate-spin text-amber-400' : ''} />
              <span>{isFetchingRates ? 'در حال دریافت...' : 'بروزرسانی مظنه'}</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('sales')}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95"
          >
            <ShoppingCart size={16} />
            <span>فاکتور فروش جدید</span>
          </button>

          <button
            onClick={() => onNavigate('purchases')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium border border-slate-700 transition-all"
          >
            <Coins size={16} className="text-amber-400" />
            <span>خرید طلا و آب‌شده</span>
          </button>

          <button
            onClick={() => onNavigate('calculator')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium border border-slate-700 transition-all"
          >
            <BarChart2 size={16} className="text-amber-400" />
            <span>محاسبه مظنه سریع</span>
          </button>

          {onOpenScale && (
            <button
              onClick={onOpenScale}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl text-xs font-medium border border-amber-500/30 transition-all"
            >
              <Scale size={16} />
              <span>ترازو دیجیتال</span>
            </button>
          )}
        </div>
      </div>

      {/* Smart Maturity Alarms & Overdue Debts Banner */}
      {maturityAlarms && maturityAlarms.length > 0 ? (
        <DashboardMaturityAlertBanner
          alarms={maturityAlarms}
          goldRate18k={propGoldRate18k || 4850000}
          onOpenAlarmHub={onOpenAlarmHub || (() => onNavigate('debts'))}
        />
      ) : overdueDebtsList.length > 0 && (
        <div className="bg-gradient-to-r from-rose-950/60 via-rose-900/40 to-slate-900 border border-rose-700/60 p-3.5 rounded-2xl flex items-center justify-between gap-3 text-rose-200 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
              <ShieldAlert size={18} />
            </div>
            <div>
              <div className="font-bold text-rose-100">
                توجه: تعداد {overdueDebtsList.length} فقره نسیه و بدهی معوق و سررسید گذشته ثبت شده است!
              </div>
              <div className="text-[11px] text-rose-300/80 mt-0.5">
                مجموع مطالبات معوق: {formatCurrency(overdueDebtsList.reduce((s, d) => s + d.amountToman, 0))} {currencyLabel}
              </div>
            </div>
          </div>
          <button
            onClick={() => onNavigate('debts')}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold shrink-0 transition-colors"
          >
            مشاهده کارتابل نسیه‌ها
          </button>
        </div>
      )}

      {/* Advanced Mazaneh & Coin Rates Board */}
      <MazanehBoard
        rates={activeRates}
        propGoldRate18k={propGoldRate18k}
        isFetchingRates={isFetchingRates}
        onRefreshRates={onRefreshRates}
        onUpdateRate={onUpdateRate}
        selectedAssetForChart={selectedAssetForChart}
        onSelectAssetForChart={setSelectedAssetForChart}
        isDayTheme={isDayTheme}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />

      {/* Main Stats KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Gold Weight In Stock */}
        <div 
          onClick={() => onNavigate('inventory')}
          className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-900 rounded-2xl p-4 transition-all cursor-pointer group shadow-sm"
          title="مشاهده موجودی انبار و ویترین طلا"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="group-hover:text-amber-300 transition-colors font-medium">موجودی وزنی طلا</span>
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl group-hover:scale-110 transition-transform">
              <Scale size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            {(totalAvailableGoldWeight || 0).toFixed(3)}
            <span className="text-xs font-sans text-slate-400 mr-1.5 font-normal">گرم</span>
          </div>
          <div className="text-xs text-slate-400 mt-2 flex justify-between items-center">
            <span>ارزش روز موجودی:</span>
            <span className="font-mono text-slate-300 font-bold">{formatShort(totalAvailableGoldValue)}</span>
          </div>
        </div>

        {/* Total Sales */}
        <div 
          onClick={() => onNavigate('invoices')}
          className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900 rounded-2xl p-4 transition-all cursor-pointer group shadow-sm"
          title="مشاهده سوابق و لیست فاکتورهای فروش"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="group-hover:text-emerald-300 transition-colors font-medium">مجموع فروش ثبت‌شده</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl group-hover:scale-110 transition-transform">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {fromToman(totalSalesAmount).toLocaleString('fa-IR')}
            <span className="text-xs font-sans text-slate-400 mr-1.5 font-normal">{currencyLabel}</span>
          </div>
          <div className="text-xs text-slate-400 mt-2 flex justify-between items-center">
            <span>سود ناخالص شناسایی‌شده:</span>
            <span className="font-mono text-emerald-300 font-bold">{formatShort(totalProfitAmount)}</span>
          </div>
        </div>

        {/* Customer Receivables */}
        <div 
          onClick={() => onNavigate('debts')}
          className="bg-slate-900/90 border border-slate-800 hover:border-rose-500/50 hover:bg-slate-900 rounded-2xl p-4 transition-all cursor-pointer group shadow-sm"
          title="مدیریت پرونده‌های نسیه و مطالبات"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="group-hover:text-rose-300 transition-colors font-medium">طلب از مشتریان (نسیه)</span>
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-xl group-hover:scale-110 transition-transform">
              <Wallet size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-400 font-mono">
            {fromToman(totalCustomerDebt).toLocaleString('fa-IR')}
            <span className="text-xs font-sans text-slate-400 mr-1.5 font-normal">{currencyLabel}</span>
          </div>
          <div className="text-xs text-slate-400 mt-2 flex justify-between items-center">
            <span>تعداد بدهکاران:</span>
            <span className="font-mono text-slate-300 font-bold">{contacts.filter(c => c.rialBalance < 0).length} نفر</span>
          </div>
        </div>

        {/* Pending Checks */}
        <div 
          onClick={() => onNavigate('accounts')}
          className="bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-900 rounded-2xl p-4 transition-all cursor-pointer group shadow-sm"
          title="مشاهده و مدیریت چک‌های دریافتی و پرداختی"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="group-hover:text-blue-300 transition-colors font-medium">چک‌های صیادی نزد صندوق</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl group-hover:scale-110 transition-transform">
              <FileText size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-blue-400 font-mono">
            {fromToman(pendingChecksSum).toLocaleString('fa-IR')}
            <span className="text-xs font-sans text-slate-400 mr-1.5 font-normal">{currencyLabel}</span>
          </div>
          <div className="text-xs text-slate-400 mt-2 flex justify-between items-center">
            <span>تعداد چک‌های باز:</span>
            <span className="font-mono text-slate-300 font-bold">{pendingChecksCount} فقره</span>
          </div>
        </div>
      </div>

      {/* Jeweler Trading Workbench & Daily Balancer */}
      <TradingWorkbench
        products={products}
        invoices={invoices}
        purchases={purchases}
        checks={checks}
        contacts={contacts}
        debts={debts}
        goldRate18k={currentGoldPrice}
        onNavigate={onNavigate}
        onOpenScale={onOpenScale}
        onOpenCalculator={() => onNavigate('calculator')}
      />

      {/* Real-time Interactive Chart Section & Quick Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Chart (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <BarChart2 size={16} className={chartIconColor} />
                <span>نمودار دقیق نوسانات قیمتی: {selectedRateObj.title}</span>
                {isLoadingChart && (
                  <RefreshCw size={12} className={`animate-spin ${chartIconColor} mr-1`} />
                )}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {chartPeriod === '1D' 
                  ? 'روند لحظه‌ای و نوسانات دقیق از ۶ ساعت گذشته تا همین الان (به‌روزرسانی پیوسته)'
                  : 'داده‌های واقعی معاملات اتحادیه طلا و بازار در دوره‌های زمانی مختلف'}
              </p>
            </div>

            {/* Select Asset & Period Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedAssetForChart}
                onChange={(e) => setSelectedAssetForChart(e.target.value)}
                className={`bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none ${chartSelectBorder} font-medium`}
              >
                <option value="gold_18k">طلای ۱۸ عیار (۷۵۰)</option>
                <option value="mazaneh">مظنه مثقال طلا</option>
                <option value="gold_24k">طلای ۲۴ عیار</option>
                <option value="coin_emami">سکه تمام امامی</option>
                <option value="coin_bahar">سکه بهار آزادی</option>
                <option value="coin_half">نیم سکه</option>
                <option value="coin_quarter">ربع سکه</option>
                <option value="coin_gram">سکه یک گرمی</option>
                <option value="usd_irr">دلار بازار آزاد</option>
                <option value="ounce_usd">انس جهانی طلا ($)</option>
              </select>

              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px]">
                {([
                  { id: '1D', label: 'امروز' },
                  { id: '7D', label: '۷ روز' },
                  { id: '30D', label: '۳۰ روز' },
                  { id: '1Y', label: 'یک سال' },
                ] as const).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setChartPeriod(p.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                      chartPeriod === p.id
                        ? chartActiveBtnColor
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Trend Summary Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80 text-xs font-mono">
            <div>
              <span className="text-[10px] text-slate-500 font-sans block">آخرین نرخ:</span>
              <span className={`font-bold text-sm ${isDayTheme ? 'text-blue-900' : 'text-amber-400'}`}>
                {isUSDAsset ? `$${lastPriceInChart.toLocaleString('fa-IR')}` : formatShort(lastPriceInChart)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-sans block">بالاترین دوره:</span>
              <span className="font-bold text-emerald-400 text-sm">
                {isUSDAsset ? `$${maxPriceInChart.toLocaleString('fa-IR')}` : formatShort(maxPriceInChart)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-sans block">پایین‌ترین دوره:</span>
              <span className="font-bold text-rose-400 text-sm">
                {isUSDAsset ? `$${minPriceInChart.toLocaleString('fa-IR')}` : formatShort(minPriceInChart)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-sans block">بازدهی دوره:</span>
              <span className={`font-bold text-sm flex items-center gap-0.5 ${isPositiveTrend ? 'text-emerald-400' : isNeutralTrend ? (isDayTheme ? 'text-blue-900' : 'text-amber-400') : 'text-rose-400'}`}>
                {isPositiveTrend ? <ArrowUpRight size={14} /> : isNeutralTrend ? null : <ArrowDownRight size={14} />}
                {isPositiveTrend && periodDiffPercent > 0 ? '+' : ''}{periodDiffPercent}%
              </span>
            </div>
          </div>

          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendChartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartGradientColor} stopOpacity={isDayTheme ? 0.35 : 0.45}/>
                    <stop offset="95%" stopColor={chartGradientColor} stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis 
                  dataKey="time" 
                  stroke={isDayTheme ? '#475569' : '#94a3b8'} 
                  fontSize={11} 
                  tickMargin={6}
                />
                <YAxis 
                  stroke={isDayTheme ? '#475569' : '#94a3b8'} 
                  fontSize={11} 
                  domain={['auto', 'auto']}
                  tickFormatter={(val) => {
                    if (val == null || isNaN(val)) return '';
                    if (isUSDAsset) return `$${val}`;
                    const converted = fromToman(Number(val));
                    return converted >= 1000000 ? `${(converted / 1000000).toFixed(1)}M` : String(converted);
                  }} 
                />
                <Tooltip 
                  formatter={(val: number) => [
                    `${(isUSDAsset ? Number(val) : fromToman(Number(val))).toLocaleString('fa-IR')} ${isUSDAsset ? 'دلار' : currencyLabel}`, 
                    'نرخ قطعی'
                  ]}
                  labelFormatter={(label, payload) => {
                    const point = payload?.[0]?.payload;
                    return point?.fullDate ? `تاریخ: ${point.fullDate}` : `زمان: ${label}`;
                  }}
                  contentStyle={{ 
                    backgroundColor: chartTooltipBg, 
                    borderColor: chartTooltipBorder, 
                    borderRadius: '12px', 
                    fontSize: '12px',
                    color: chartTooltipText,
                    boxShadow: isDayTheme ? '0 10px 25px -5px rgba(30, 58, 138, 0.2)' : '0 10px 25px -5px rgba(245, 158, 11, 0.25)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke={chartStrokeColor} 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#trendChartGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Invoices & Quick Checks list (1 col) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <FileText size={16} className="text-amber-400" />
                <span>آخرین فاکتورهای صادره</span>
              </h3>
              <button 
                onClick={() => onNavigate('invoices')}
                className="text-xs text-amber-400 hover:underline"
              >
                مشاهده همه ({invoices.length})
              </button>
            </div>

            <div className="space-y-2.5">
              {invoices.slice(0, 4).map((inv) => (
                <div 
                  key={inv.id}
                  onClick={() => onPrintInvoice ? onPrintInvoice(inv) : onNavigate('invoices')}
                  className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-xl hover:border-amber-500/50 hover:bg-slate-950 transition-all flex items-center justify-between text-xs cursor-pointer group"
                >
                  <div>
                    <div className="font-bold text-slate-200 group-hover:text-amber-300 transition-colors flex items-center gap-1.5">
                      <span>{inv.contactName}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">#{inv.invoiceNumber} - {inv.issueDate}</div>
                  </div>
                  <div className="text-left">
                    <div className="font-mono font-bold text-amber-300">
                      {formatShort(inv.finalPayable)}
                    </div>
                    <span className="text-[10px] px-1.5 py-0.2 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded">
                      {inv.status === 'completed' ? 'تسویه کامل' : 'در انتظار'}
                    </span>
                  </div>
                </div>
              ))}

              {invoices.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-500">
                  هنوز فاکتوری صادر نشده است.
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">انبارگردانی لحظه‌ای طلا:</span>
            <button 
              onClick={() => onNavigate('inventory')}
              className="text-amber-400 hover:text-amber-300 font-bold"
            >
              مدیریت ویترین و گاوصندوق ←
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BACKUP CHOICE & ENCRYPTION MODAL */}
      {/* ========================================================================= */}
      {isBackupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in" dir="rtl">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Download size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-base">تهیه نسخه پشتیبان از نرم‌افزار طلافروشی</h3>
                  <p className="text-xs text-slate-400 mt-0.5">انتخاب فرمت ذخیره‌سازی داده‌های حساب‌ها و فاکتورها</p>
                </div>
              </div>
              <button
                onClick={() => setIsBackupModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {backupStep === 'choice' ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    نوع نسخه پشتیبان مورد نظر خود را برای ذخیره‌سازی روی کامپیوتر یا فلش‌مموری انتخاب کنید:
                  </p>

                  {/* Option 1: Standard JSON Backup */}
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-slate-600 transition-all space-y-3 group">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                          <FileText size={18} />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-slate-100 group-hover:text-blue-300 transition-colors">
                            ۱. پشتیبان‌گیری معمولی (JSON استاندارد)
                          </div>
                          <span className="text-[11px] text-slate-400">سریع، بدون رمز عبور، سازگار با تمامی سیستم‌ها</span>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800 font-mono">
                        .json
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed pr-11">
                      فایل استاندارد و بدون رمزنگاری؛ مناسب برای انتقال فوری داده‌ها و بایگانی هفتگی روی هارد مطمئن.
                    </p>
                    <div className="pr-11">
                      <button
                        onClick={handleDownloadStandardBackup}
                        className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-950/50 flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Download size={14} />
                        <span>دانلود مستقیم نسخه معمولی</span>
                      </button>
                    </div>
                  </div>

                  {/* Option 2: Encrypted AES-256 Backup */}
                  <div className="p-4 rounded-2xl bg-gradient-to-b from-amber-950/20 to-slate-950 border border-amber-500/40 hover:border-amber-400 transition-all space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 left-0 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-br-xl shadow">
                      پیشنهاد امنیتی
                    </div>
                    <div className="flex items-start justify-between pt-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-sm shadow-amber-500/20">
                          <ShieldCheck size={18} />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-amber-300">
                            ۲. پشتیبان‌گیری رمزنگاری‌شده (AES-256 فوق‌امنیتی)
                          </div>
                          <span className="text-[11px] text-slate-400">محافظت شده با رمز عبور اختصاصی شما</span>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-700 font-mono">
                        .goldbackup
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed pr-11">
                      اطلاعات طلای موجود، فاکتورها و مانده حساب مشتریان با الگوریتم رمزنگاری نظامی رمزگذاری می‌شود و هیچ‌کس بدون رمز نمی‌تواند به آن دسترسی داشته باشد.
                    </p>
                    <div className="pr-11">
                      <button
                        onClick={() => {
                          setBackupStep('encrypt');
                          setEncryptPassword('');
                          setEncryptPasswordConfirm('');
                          setEncryptError(null);
                        }}
                        className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 text-xs font-bold rounded-xl shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5 transition-all"
                      >
                        <KeyRound size={14} />
                        <span>تنظیم رمز و دانلود نسخه رمزدار</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Step 2: Password Form for Encrypted Backup */
                <form onSubmit={handleConfirmEncryptedBackup} className="space-y-4">
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-2.5 text-xs text-amber-300">
                    <ShieldAlert size={18} className="shrink-0 mt-0.5" />
                    <span>
                      رمز عبور دلخواه خود را تعیین کنید. <strong className="text-amber-200">این رمز را حتماً یادداشت کنید</strong> چون بازیابی اطلاعات فقط با این رمز ممکن است.
                    </span>
                  </div>

                  {encryptError && (
                    <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center gap-2">
                      <AlertCircle size={15} />
                      <span>{encryptError}</span>
                    </div>
                  )}

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        رمز عبور فایل پشتیبان:
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={encryptPassword}
                          onChange={(e) => setEncryptPassword(e.target.value)}
                          placeholder="حداقل ۴ کاراکتر..."
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                          required
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        تکرار رمز عبور:
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={encryptPasswordConfirm}
                          onChange={(e) => setEncryptPasswordConfirm(e.target.value)}
                          placeholder="تکرار همان رمز..."
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={isEncrypting}
                      className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                      {isEncrypting ? (
                        <>
                          <RefreshCw size={15} className="animate-spin" />
                          <span>در حال رمزگذاری و ایجاد فایل...</span>
                        </>
                      ) : (
                        <>
                          <Lock size={15} />
                          <span>تایید و دانلود فایل رمزنگاری‌شده (.goldbackup)</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBackupStep('choice')}
                      disabled={isEncrypting}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors"
                    >
                      بازگشت
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DECRYPT RESTORE MODAL (For Encrypted .goldbackup files) */}
      {/* ========================================================================= */}
      {isDecryptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in" dir="rtl">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Lock size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-base">رمزگشایی نسخه پشتیبان امنیتی</h3>
                  <p className="text-xs text-slate-400 mt-0.5">این فایل دارای رمزنگاری AES-256 است</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsDecryptModalOpen(false);
                  setPendingEncryptedContent(null);
                  setDecryptPassword('');
                }}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmDecrypt} className="p-6 space-y-4">
              <p className="text-xs text-slate-300 leading-relaxed">
                لطفاً رمز عبوری را که هنگام تهیه این نسخه پشتیبان تعیین کرده بودید وارد کنید تا داده‌های حسابداری بازگشایی شوند:
              </p>

              {decryptError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{decryptError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  رمز عبور فایل:
                </label>
                <div className="relative">
                  <input
                    type={showDecryptPassword ? 'text' : 'password'}
                    value={decryptPassword}
                    onChange={(e) => setDecryptPassword(e.target.value)}
                    placeholder="رمز عبور پشتیبان..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowDecryptPassword(!showDecryptPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showDecryptPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isDecrypting}
                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  {isDecrypting ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      <span>در حال رمزگشایی و بازنشانی...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={15} />
                      <span>رمزگشایی و بازیابی پایگاه داده</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsDecryptModalOpen(false);
                    setPendingEncryptedContent(null);
                    setDecryptPassword('');
                  }}
                  disabled={isDecrypting}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-colors"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
