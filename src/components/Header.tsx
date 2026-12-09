import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Bell, Scale, RefreshCw, ShieldCheck, 
  Calendar, Clock, AlertTriangle, CheckCircle2, 
  Database, UserCheck, LogOut, Coins, Download,
  Sun, Moon, CalendarDays, Plus, Wifi, WifiOff, X, 
  Globe, Radio, Check, Maximize, Minimize, Calculator, 
  TrendingUp, TrendingDown, Copy, ChevronDown, 
  Settings, User, Sparkles, Zap, CreditCard, ArrowUpRight, 
  ArrowDownRight, CheckSquare, Layers, Search, Menu
} from 'lucide-react';
import { GoldRate, CheckItem, Product, DebtItem } from '../types';
import { PersianCalendarTask } from '../types/calendar';
import { useCurrency } from '../utils/currencyHelper';
import { HeaderPersianCalendarModal } from './HeaderPersianCalendarModal';
import { MaturityAlarmItem } from '../services/alarmService';
import { forcePurgeCacheAndReload } from '../pwa';

interface HeaderProps {
  currentRate?: GoldRate;
  rates?: GoldRate[];
  goldRate18k?: number;
  isFetchingRates?: boolean;
  checks?: CheckItem[];
  products?: Product[];
  debts?: DebtItem[];
  maturityAlarms?: MaturityAlarmItem[];
  calendarTasks?: PersianCalendarTask[];
  onAddCalendarTask?: (task: Omit<PersianCalendarTask, 'id' | 'createdAt'>) => void;
  onToggleCalendarTask?: (taskId: string) => void;
  onDeleteCalendarTask?: (taskId: string) => void;
  currentUser?: { username: string; name: string; role: string } | null;
  currentTheme?: 'night' | 'day';
  onToggleTheme?: () => void;
  onOpenScale: () => void;
  onRefreshRates?: () => void;
  onUpdateGoldRate?: (rate: number) => void;
  onNavigate?: (tab: string) => void;
  onOpenSales?: () => void;
  onOpenPurchases?: () => void;
  onOpenDebts?: () => void;
  onOpenCalculator?: () => void;
  onOpenAlarmHub?: () => void;
  onLogout?: () => void;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRate,
  rates = [],
  goldRate18k,
  isFetchingRates = false,
  checks = [],
  products = [],
  debts = [],
  maturityAlarms = [],
  calendarTasks = [],
  onAddCalendarTask,
  onToggleCalendarTask,
  onDeleteCalendarTask,
  currentUser,
  currentTheme = 'night',
  onToggleTheme,
  onOpenScale,
  onRefreshRates,
  onUpdateGoldRate,
  onNavigate,
  onOpenSales,
  onOpenPurchases,
  onOpenDebts,
  onOpenCalculator,
  onOpenAlarmHub,
  onLogout,
  onToggleMobileMenu,
}) => {
  const { currencyUnit, currencyLabel, currencySymbol, toggleCurrencyUnit, formatCurrency, fromToman, toToman } = useCurrency();
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [notificationTab, setNotificationTab] = useState<'all' | 'debts' | 'checks' | 'products' | 'calendar'>('all');
  const [showNetworkInfo, setShowNetworkInfo] = useState<boolean>(false);
  const [showRatesModal, setShowRatesModal] = useState<boolean>(false);
  const [showUserDropdown, setShowUserDropdown] = useState<boolean>(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copiedRateId, setCopiedRateId] = useState<string | null>(null);
  const [manualRateInput, setManualRateInput] = useState<string>('');

  // Dropdown / Popover Click-Outside Refs
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const networkInfoRef = useRef<HTMLDivElement>(null);
  const ratesModalRef = useRef<HTMLDivElement>(null);

  // Network Online/Offline State & Active Ping Check
  const [isOnline, setIsOnline] = useState<boolean>(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [isCheckingConnection, setIsCheckingConnection] = useState<boolean>(false);
  const [lastCheckedTime, setLastCheckedTime] = useState<string>('');

  // Fullscreen Detection & Handler
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {
        // Fallback for browsers that block auto-fullscreen
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (userDropdownRef.current && !userDropdownRef.current.contains(target)) {
        setShowUserDropdown(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setShowNotifications(false);
      }
      if (networkInfoRef.current && !networkInfoRef.current.contains(target)) {
        setShowNetworkInfo(false);
      }
      if (ratesModalRef.current && !ratesModalRef.current.contains(target)) {
        setShowRatesModal(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut listener (F2: Calculator, F11 / Alt+F: Fullscreen)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        if (onOpenCalculator) onOpenCalculator();
        else if (onNavigate) onNavigate('calculator');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenCalculator, onNavigate]);

  const checkConnectivity = useCallback(async () => {
    setIsCheckingConnection(true);
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOnline(false);
        setIsCheckingConnection(false);
        setLastCheckedTime(new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        return;
      }

      // Quick fetch probe with cache-busting and short timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      
      const res = await fetch(`/api/health?t=${Date.now()}`, { 
        method: 'GET',
        signal: controller.signal,
        cache: 'no-store'
      }).catch(() => null);
      
      clearTimeout(timeoutId);

      if (res && res.ok) {
        setIsOnline(true);
      } else {
        setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
      }
    } catch {
      setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : false);
    } finally {
      setIsCheckingConnection(false);
      setLastCheckedTime(new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('fa-IR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Online / Offline event listeners & periodic ping check
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      checkConnectivity();
      if (onRefreshRates) onRefreshRates();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setLastCheckedTime(new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    checkConnectivity();
    const pingInterval = setInterval(checkConnectivity, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(pingInterval);
    };
  }, [checkConnectivity, onRefreshRates]);

  // Rates calculation
  const effective18kPrice = goldRate18k || (currentRate ? currentRate.price : 4850000);
  const display18kPrice = fromToman(effective18kPrice);

  // Key market benchmarks
  const mazanehPrice = Math.round(effective18kPrice * 4.3318);
  const displayMazaneh = fromToman(mazanehPrice);

  const emamiRate = rates.find(r => r.assetType === 'coin_emami')?.price || 51800000;
  const displayEmami = fromToman(emamiRate);

  const ounceRate = rates.find(r => r.assetType === 'ounce_usd')?.price || 2715;

  // Market items list for popover
  const marketRatesList = [
    { id: 'gold_18k', title: 'طلای ۱۸ عیار (گرم)', price: effective18kPrice, change: '+۰.۴٪', isPositive: true, icon: '🪙' },
    { id: 'mazaneh', title: 'مظنه آبشده (مثقال)', price: mazanehPrice, change: '+۰.۴٪', isPositive: true, icon: '⚖️' },
    { id: 'gold_24k', title: 'طلای ۲۴ عیار / شمش', price: Math.round(effective18kPrice * (24 / 18)), change: '+۰.۴٪', isPositive: true, icon: '✨' },
    { id: 'coin_emami', title: 'سکه تمام طرح جدید (امامی)', price: emamiRate, change: '-۰.۱٪', isPositive: false, icon: '🥇' },
    { id: 'coin_bahar', title: 'سکه بهار آزادی (طرح قدیم)', price: rates.find(r => r.assetType === 'coin_bahar')?.price || 46200000, change: '۰.۰٪', isPositive: true, icon: '🥈' },
    { id: 'coin_half', title: 'نیم سکه بهار آزادی', price: rates.find(r => r.assetType === 'coin_half')?.price || 26800000, change: '+۰.۲٪', isPositive: true, icon: '🪙' },
    { id: 'coin_quarter', title: 'ربع سکه بهار آزادی', price: rates.find(r => r.assetType === 'coin_quarter')?.price || 16500000, change: '+۰.۵٪', isPositive: true, icon: '💰' },
  ];

  const handleCopyRate = (id: string, price: number) => {
    const formatted = `${formatCurrency(fromToman(price))} ${currencyLabel}`;
    navigator.clipboard.writeText(formatted).catch(() => {});
    setCopiedRateId(id);
    setTimeout(() => setCopiedRateId(null), 2000);
  };

  const handleApplyManualRate = () => {
    const num = parseInt(manualRateInput.replace(/,/g, ''), 10);
    if (!isNaN(num) && num > 0) {
      const tomanValue = currencyUnit === 'rial' ? toToman(num) : num;
      if (onUpdateGoldRate) {
        onUpdateGoldRate(tomanValue);
      }
      setManualRateInput('');
      setShowRatesModal(false);
    }
  };

  // Notifications & Maturity Alarms calculation
  const urgentAlarms = (maturityAlarms || []).filter(a => a.urgency === 'overdue' || a.urgency === 'today');
  const checkAlarms = (maturityAlarms || []).filter(a => a.category === 'check_receivable' || a.category === 'check_payable');
  const goldAlarms = (maturityAlarms || []).filter(a => a.category === 'gold_debt' || a.category === 'contact_commitment');
  const lowStockProducts = (products || []).filter(p => p.status === 'available' && (p.weight || p.netGoldWeight || 0) < 2);
  const pendingCalendarTasks = (calendarTasks || []).filter(t => !t.isCompleted);
  const totalNotifications = (maturityAlarms?.length || 0) + lowStockProducts.length + pendingCalendarTasks.length;

  return (
    <header className="bg-slate-900/98 backdrop-blur-xl border-b border-slate-800/90 text-slate-100 px-2 sm:px-4 md:px-5 py-1.5 sm:py-2 flex items-center justify-between gap-1 sm:gap-2.5 md:gap-3 sticky top-0 z-40 shadow-xl shadow-black/25 select-none transition-colors duration-200">
      
      {/* Right side: Mobile Menu Hamburger & Branding */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="md:hidden p-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 active:scale-95 transition-all cursor-pointer shrink-0"
            title="باز کردن منوی ناوبری"
            aria-label="منوی ناوبری"
          >
            <Menu size={18} />
          </button>
        )}

        <div 
          onClick={() => onNavigate && onNavigate('dashboard')}
          className="flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0 cursor-pointer group"
          title="طلافروشی حاجی‌زاده - بازگشت به میز کار (Dashboard)"
        >
        <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-xl bg-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/10 border border-amber-400/40 overflow-hidden shrink-0 group-hover:border-amber-400 group-hover:shadow-amber-500/20 transition-all active:scale-95">
          <img 
            src="/icon-192.png" 
            alt="لوگوی طلافروشی حاجی‌زاده" 
            className="w-full h-full object-cover transition-transform group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="font-black text-xs sm:text-sm md:text-base text-amber-400 tracking-tight group-hover:text-amber-300 transition-colors leading-tight truncate max-w-[85px] sm:max-w-[140px] md:max-w-none">
              طلافروشی حاجی‌زاده
            </h1>
            <span className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-black bg-amber-500/10 text-amber-300 border border-amber-500/30">
              نسخه صنفی زرگری
            </span>
          </div>
          <p className="text-[9px] sm:text-[10px] text-slate-400 leading-none mt-0.5 hidden md:block font-medium">
            سامانه تخصصی حسابداری و صندوق طلا و جواهر
          </p>
        </div>
      </div>
      </div>

      {/* Center: Live Rates Banner & Multi-Market Ticker (Interactive) */}
      <div className="relative flex items-center justify-center shrink min-w-0 mx-0.5 sm:mx-2" ref={ratesModalRef}>
        {/* Full Interactive Banner on Desktop (lg: 1024px+) */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-2.5 bg-slate-950/90 px-3 py-1.5 rounded-2xl border border-slate-800 shadow-inner hover:border-amber-500/40 transition-all">
          
          {/* 18K Gold Rate Trigger */}
          <button
            type="button"
            onClick={() => setShowRatesModal(!showRatesModal)}
            className="flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-opacity"
            title="کلیک برای مشاهده تابلوی نرخ‌های زنده و ثبت نرخ دستی"
          >
            <span 
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                isOnline 
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse' 
                  : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)] animate-ping'
              }`} 
            />
            <span className="text-xs text-slate-300 font-bold whitespace-nowrap">۱۸ عیار:</span>
            <span className="text-sm font-black text-amber-300 font-mono tracking-wide whitespace-nowrap">
              {display18kPrice.toLocaleString('fa-IR')}
            </span>
            <span className="text-[11px] text-amber-400 font-bold whitespace-nowrap">{currencyLabel}</span>
            <ChevronDown size={13} className="text-slate-400 hover:text-amber-300 transition-colors" />
          </button>

          {/* Refresh Button */}
          {onRefreshRates && (
            <button 
              type="button"
              onClick={onRefreshRates}
              disabled={isFetchingRates}
              title={isOnline ? "بروزرسانی آنلاین نرخ‌ها از اتحادیه طلا (TGJU)" : "در حالت آفلاین آخرین نرخ ذخیره‌شده استفاده می‌شود"}
              className="p-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer text-slate-400 hover:text-amber-400 hover:bg-slate-800/80 disabled:opacity-50 active:scale-95 border-r border-slate-800 pr-2"
            >
              <RefreshCw size={13} className={isFetchingRates ? 'animate-spin text-amber-400' : ''} />
              <span className="text-[10px] hidden xl:inline text-slate-400">
                {isFetchingRates ? 'در حال دریافت...' : 'بروزرسانی'}
              </span>
            </button>
          )}
        </div>

        {/* Medium Screen Rate Pill (sm: to lg:) */}
        <button
          type="button"
          onClick={() => setShowRatesModal(!showRatesModal)}
          className="hidden sm:flex lg:hidden items-center gap-1.5 bg-slate-950/95 hover:bg-slate-900 px-3 py-1.5 rounded-xl border border-amber-500/40 shadow-sm cursor-pointer transition-all active:scale-95 group"
          title="مظنه طلای ۱۸ عیار - برای مشاهده تابلوی نرخ‌ها کلیک کنید"
        >
          <span 
            className={`w-2 h-2 rounded-full shrink-0 ${
              isOnline 
                ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)] animate-pulse' 
                : 'bg-rose-500 animate-ping'
            }`} 
          />
          <span className="text-xs text-slate-300 font-bold">۱۸ عیار:</span>
          <span className="text-xs font-black text-amber-300 font-mono tracking-tight whitespace-nowrap">
            {display18kPrice.toLocaleString('fa-IR')}
          </span>
          <span className="text-[10px] text-amber-400 font-bold">{currencySymbol}</span>
          <ChevronDown size={12} className="text-slate-400 group-hover:text-amber-400 shrink-0" />
        </button>

        {/* Ultra-Compact Gold Price Chip on Mobile (< sm: 640px) */}
        <button
          type="button"
          onClick={() => setShowRatesModal(!showRatesModal)}
          className="flex sm:hidden items-center gap-1 bg-slate-950/95 hover:bg-slate-900 active:bg-amber-950/40 px-2 py-1 rounded-lg border border-amber-500/40 shadow-sm cursor-pointer transition-all active:scale-95 min-w-0"
          title="مظنه طلا و سکه - برای تابلو کلیک کنید"
        >
          <span 
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
            }`} 
          />
          <span className="text-[11px] font-black text-amber-300 font-mono tracking-tight whitespace-nowrap">
            {display18kPrice.toLocaleString('fa-IR')}
          </span>
          <span className="text-[9px] text-amber-400 font-bold">{currencySymbol}</span>
          <ChevronDown size={10} className="text-slate-400 shrink-0" />
        </button>

        {/* Live Rates & Market Board Popover Modal */}
        {showRatesModal && (
          <div className="fixed sm:absolute left-2 right-2 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 top-13 sm:top-full mt-1.5 w-auto sm:w-96 bg-slate-900/98 border border-amber-500/40 rounded-2xl shadow-2xl z-50 p-4 text-right backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Popover Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2 text-amber-300 font-black text-xs">
                <Sparkles size={15} className="text-amber-400" />
                <span>تابلوی لحظه‌ای نرخ‌های بازار طلا و سکه</span>
              </div>
              <div className="flex items-center gap-1.5">
                {onRefreshRates && (
                  <button
                    type="button"
                    onClick={onRefreshRates}
                    disabled={isFetchingRates}
                    title="دریافت زنده نرخ‌ها از اتحادیه"
                    className="p-1 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <RefreshCw size={13} className={isFetchingRates ? 'animate-spin text-amber-400' : ''} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowRatesModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Rates Grid */}
            <div className="mt-3 space-y-2 max-h-64 overflow-y-auto pr-0.5">
              {marketRatesList.map((item) => {
                const isCopied = copiedRateId === item.id;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/30 transition-all group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm">{item.icon}</span>
                      <div>
                        <div className="text-xs font-bold text-slate-200 truncate">{item.title}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <span className={item.isPositive ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                            {item.change}
                          </span>
                          <span>• اتحادیه تهران</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-left">
                        <div className="font-mono font-black text-amber-300 text-xs">
                          {formatCurrency(fromToman(item.price))}
                        </div>
                        <div className="text-[9px] text-slate-400">{currencyLabel}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyRate(item.id, item.price)}
                        title="کپی نرخ"
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-amber-300 border border-slate-800 transition-colors cursor-pointer"
                      >
                        {isCopied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Manual Rate Adjuster */}
            {onUpdateGoldRate && (
              <div className="mt-3 pt-3 border-t border-slate-800 space-y-2">
                <label className="text-[11px] font-bold text-slate-300 block">
                  ثبت نرخ دستی طلای ۱۸ عیار ({currencyLabel}):
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={manualRateInput}
                    onChange={(e) => setManualRateInput(e.target.value)}
                    placeholder={`مثلاً ${effective18kPrice}`}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-amber-300 font-mono text-left focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={handleApplyManualRate}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-colors cursor-pointer shrink-0"
                  >
                    ثبت نرخ
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Left side: Advanced Quick Action Bar & Utilities */}
      <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 shrink-0">
        
        {/* Real-time Internet Connection Status (Online / Offline) Indicator */}
        <div className="relative" ref={networkInfoRef}>
          <button
            type="button"
            onClick={() => setShowNetworkInfo(!showNetworkInfo)}
            title={isOnline 
              ? 'وضعیت اتصال اینترنت: آنلاین (متصل) - برای جزئیات کلیک کنید' 
              : 'وضعیت اتصال اینترنت: آفلاین (قطع) - برای جزئیات کلیک کنید'}
            className={`h-7 sm:h-8 md:h-8.5 px-1.5 sm:px-2 rounded-lg sm:rounded-xl border flex items-center gap-1 text-xs font-bold transition-all cursor-pointer select-none active:scale-95 ${
              isOnline
                ? (currentTheme === 'day' 
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300 shadow-sm' 
                    : 'bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-950/30')
                : (currentTheme === 'day' 
                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-900 border-rose-300 shadow-sm animate-pulse' 
                    : 'bg-rose-950/70 hover:bg-rose-900/70 text-rose-200 border-rose-500/50 shadow-sm shadow-rose-950/40 animate-pulse')
            }`}
          >
            {isOnline ? (
              <>
                <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-full w-full bg-emerald-500"></span>
                </span>
                <Wifi size={12} className="text-emerald-400 shrink-0" />
                <span className="text-[11px] font-black hidden lg:inline">آنلاین</span>
              </>
            ) : (
              <>
                <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-full w-full bg-rose-500"></span>
                </span>
                <WifiOff size={12} className="text-rose-400 shrink-0" />
                <span className="text-[10px] font-black hidden sm:inline">آفلاین</span>
              </>
            )}
          </button>

          {/* Network Status Details Popover Modal */}
          {showNetworkInfo && (
            <div className="fixed sm:absolute left-2 right-2 sm:right-auto sm:left-0 top-12 sm:top-full mt-1.5 w-auto sm:w-80 max-w-sm bg-slate-900/98 border border-slate-700 rounded-2xl shadow-2xl z-50 p-3.5 text-right backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                <div className="flex items-center gap-1.5">
                  {isOnline ? (
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                      <Wifi size={13} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                      <WifiOff size={13} />
                    </div>
                  )}
                  <span className="text-xs font-bold text-slate-200">وضعیت ارتباط و شبکه</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNetworkInfo(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="mt-3 space-y-2.5 text-xs">
                {/* Status State Card */}
                <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
                  isOnline 
                    ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300' 
                    : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                }`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                    <span className="font-bold text-[11px] sm:text-xs">
                      {isOnline ? 'اتصال به شبکه آنلاین و پایدار' : 'عدم اتصال به اینترنت (حالت آفلاین)'}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950/60 border border-slate-800 text-slate-300">
                    {isOnline ? 'Connected' : 'Offline'}
                  </span>
                </div>

                {/* Local Storage & Offline Capability Notice */}
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 text-[11px] text-slate-300 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                    <Database size={13} />
                    <span>قابلیت کارکرد آفلاین (Offline-First)</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed text-[10px] sm:text-[11px]">
                    تمامی فاکتورها، وزن‌های طلا، حساب‌ها و تنظیمات به صورت امن روی حافظه محلی ذخیره می‌شوند و بدون اینترنت نیز بدون وقفه کار می‌کنند.
                  </p>
                </div>

                {/* Last checked timestamp */}
                {lastCheckedTime && (
                  <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
                    <span>آخرین بررسی اتصال:</span>
                    <span className="font-mono text-slate-300 font-bold">{lastCheckedTime}</span>
                  </div>
                )}

                {/* Manual Refresh / Re-test Button */}
                <button
                  type="button"
                  onClick={() => {
                    checkConnectivity();
                    if (onRefreshRates) onRefreshRates();
                  }}
                  disabled={isCheckingConnection}
                  className="w-full mt-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw size={13} className={isCheckingConnection ? 'animate-spin text-amber-400' : 'text-slate-400'} />
                  <span>{isCheckingConnection ? 'در حال بررسی اتصال...' : 'بررسی مجدد اتصال و نرخ‌ها'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quick Utilities Group */}
        <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-950/80 p-0.5 sm:p-1 rounded-xl border border-slate-800">
          
          {/* Quick Calculator Action Button (F2) */}
          <button
            type="button"
            onClick={() => {
              if (onOpenCalculator) onOpenCalculator();
              else if (onNavigate) onNavigate('calculator');
            }}
            title="ماشین حساب تخصصی زرگری و طلافروشی (کلید میانبر F2)"
            className="h-7 w-7 sm:h-7.5 sm:w-7.5 md:h-8 md:w-8 flex items-center justify-center rounded-lg text-xs font-bold text-slate-300 hover:text-amber-300 hover:bg-slate-800/80 transition-all cursor-pointer active:scale-95 relative group"
          >
            <Calculator size={14} className="shrink-0 group-hover:scale-110 transition-transform text-amber-400" />
            <span className="absolute -bottom-1 -right-1 text-[8px] font-mono bg-slate-900 px-1 rounded border border-slate-700 text-slate-400 hidden xl:block">
              F2
            </span>
          </button>

          {/* Fullscreen Mode Toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'خروج از حالت تمام‌صفحه' : 'حالت تمام‌صفحه برای پیشخوان طلافروشی (F11)'}
            className="h-7 w-7 sm:h-7.5 sm:w-7.5 md:h-8 md:w-8 hidden sm:flex items-center justify-center rounded-lg text-xs font-bold text-slate-300 hover:text-amber-300 hover:bg-slate-800/80 transition-all cursor-pointer active:scale-95"
          >
            {isFullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
          </button>

          {/* Theme Toggle Button */}
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              title={currentTheme === 'day' ? 'تغییر به تم شب (تاریک)' : 'تغییر به تم روز (روشن)'}
              className={`h-7 w-7 sm:h-7.5 sm:w-7.5 md:h-8 md:w-8 flex items-center justify-center rounded-lg text-xs font-bold border transition-all cursor-pointer select-none active:scale-95 ${
                currentTheme === 'day'
                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300 shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border-slate-800 shadow-sm'
              }`}
            >
              {currentTheme === 'day' ? (
                <Sun size={14} className="text-amber-600 shrink-0" />
              ) : (
                <Moon size={14} className="text-amber-400 shrink-0" />
              )}
            </button>
          )}

          {/* Currency Quick Toggle (Pill) */}
          <button
            type="button"
            onClick={toggleCurrencyUnit}
            title={`تغییر واحد نمایش مبالغ به ${currencyUnit === 'toman' ? 'ریال' : 'تومان'}`}
            className={`h-7 sm:h-7.5 md:h-8 flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer select-none active:scale-95 ${
              currencyUnit === 'rial'
                ? 'bg-blue-950/80 hover:bg-blue-900/80 text-blue-300 border-blue-600/50 shadow-sm'
                : 'bg-amber-950/80 hover:bg-amber-900/80 text-amber-300 border-amber-600/50 shadow-sm'
            }`}
          >
            <Coins size={12} className="shrink-0 hidden xs:inline" />
            <span className="text-[10px] sm:text-[11px] font-black">{currencyLabel}</span>
          </button>

          {/* Digital Scale Trigger Button */}
          <button
            type="button"
            onClick={onOpenScale}
            className="h-7 sm:h-7.5 md:h-8 flex items-center gap-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black px-1.5 sm:px-2.5 rounded-lg text-xs shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer select-none"
            title="اتصال و خواندن وزن آنلاین از ترازوی دیجیتال طلافروشی"
          >
            <Scale size={13} className="shrink-0 text-slate-950" />
            <span className="hidden sm:inline font-bold text-[11px]">ترازو</span>
          </button>
        </div>

        {/* Persian Calendar & Schedule Hub */}
        <button
          type="button"
          onClick={() => setIsCalendarModalOpen(true)}
          title="تقویم شمسی و دفتر ثبت کارهای خاص، سررسیدها و موعد تحویل طلا"
          className="h-7 w-7 sm:h-7.5 sm:w-7.5 md:h-8.5 md:w-8.5 flex items-center justify-center rounded-lg sm:rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-400 hover:text-amber-300 border border-slate-800 hover:border-amber-500/40 shadow-sm transition-all active:scale-95 cursor-pointer select-none relative group shrink-0"
        >
          <CalendarDays size={14} className="shrink-0 group-hover:scale-110 transition-transform" />
          {pendingCalendarTasks.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] sm:min-w-[16px] sm:h-[16px] px-0.5 text-[9px] font-black font-mono rounded-full bg-amber-500 text-slate-950 flex items-center justify-center leading-none shadow-md shadow-amber-500/30">
              {pendingCalendarTasks.length}
            </span>
          )}
        </button>

        {/* Live Clock & Persian Date (Visible on Large/XL Screens) */}
        <div 
          onClick={() => setIsCalendarModalOpen(true)}
          className="hidden xl:flex flex-col justify-center text-right text-xs text-slate-400 bg-slate-950/80 hover:bg-slate-800 hover:border-amber-500/40 px-2.5 py-1 rounded-xl border border-slate-800 shrink-0 cursor-pointer transition-colors select-none whitespace-nowrap min-w-max"
          title="مشاهده تقویم و رویدادهای روز"
          dir="rtl"
        >
          <div className="flex items-center gap-1 text-slate-200 font-mono text-xs font-bold leading-none">
            <Clock size={11} className="text-amber-400 shrink-0" />
            <span>{currentTime}</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-slate-400 leading-none mt-1 font-sans">
            <Calendar size={10} className="text-amber-500/80 shrink-0" />
            <span>{currentDate}</span>
          </div>
        </div>

        {/* Smart Notifications Center */}
        <div className="relative shrink-0" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="h-7 w-7 sm:h-7.5 sm:w-7.5 md:h-8.5 md:w-8.5 flex items-center justify-center rounded-lg sm:rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-amber-300 border border-slate-800 hover:border-slate-700 relative transition-all active:scale-95 cursor-pointer"
            title="اعلان‌ها و هشدارهای مالی و انبار"
          >
            <Bell size={14} />
            {totalNotifications > 0 && (
              <span className={`absolute -top-1 -right-1 min-w-[14px] h-[14px] sm:min-w-[16px] sm:h-[16px] px-0.5 text-white rounded-full text-[9px] flex items-center justify-center font-bold shadow-md ${
                urgentAlarms.length > 0 ? 'bg-rose-600 animate-pulse' : 'bg-amber-500 text-slate-950'
              }`}>
                {totalNotifications}
              </span>
            )}
          </button>

          {/* Categorized Notifications Dropdown */}
          {showNotifications && (
            <div className="fixed sm:absolute left-2 right-2 sm:right-auto sm:left-0 top-12 sm:top-full mt-1.5 w-auto sm:w-88 max-w-sm bg-slate-900/98 border border-slate-700 rounded-2xl shadow-2xl z-50 p-3.5 text-right backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
              {/* Header */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-800 text-xs font-bold text-slate-300">
                <div className="flex items-center gap-1.5">
                  <Bell size={13} className="text-amber-400" />
                  <span>مرکز هشدارهای هوشمند طلافروشی</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-amber-400 font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800">
                    {totalNotifications} مورد
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>

              {/* Quick Action to open Full Maturity Alarm Hub */}
              {onOpenAlarmHub && (
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    onOpenAlarmHub();
                  }}
                  className="w-full mt-2.5 mb-1 p-2 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:brightness-110 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 active:scale-98 transition-all cursor-pointer"
                >
                  <Bell size={13} className="animate-bounce" />
                  <span>باز کردن مرکز جامع آلارم سررسیدها ({maturityAlarms.length})</span>
                </button>
              )}

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 mt-2 pb-2 border-b border-slate-800/80 overflow-x-auto text-[10px]">
                <button
                  type="button"
                  onClick={() => setNotificationTab('all')}
                  className={`px-2 py-1 rounded-lg font-bold transition-colors shrink-0 cursor-pointer ${
                    notificationTab === 'all' ? 'bg-amber-500 text-slate-950' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  همه ({totalNotifications})
                </button>
                <button
                  type="button"
                  onClick={() => setNotificationTab('checks')}
                  className={`px-2 py-1 rounded-lg font-bold transition-colors shrink-0 cursor-pointer ${
                    notificationTab === 'checks' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  چک‌ها ({checkAlarms.length})
                </button>
                <button
                  type="button"
                  onClick={() => setNotificationTab('debts')}
                  className={`px-2 py-1 rounded-lg font-bold transition-colors shrink-0 cursor-pointer ${
                    notificationTab === 'debts' ? 'bg-rose-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  تسویه طلا ({goldAlarms.length})
                </button>
                <button
                  type="button"
                  onClick={() => setNotificationTab('products')}
                  className={`px-2 py-1 rounded-lg font-bold transition-colors shrink-0 cursor-pointer ${
                    notificationTab === 'products' ? 'bg-amber-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  ویترین ({lowStockProducts.length})
                </button>
              </div>

              {/* Notification List */}
              <div className="mt-2 space-y-2 max-h-72 overflow-y-auto">
                {/* Maturity Alarms items */}
                {(notificationTab === 'all' || notificationTab === 'checks' || notificationTab === 'debts') && 
                  maturityAlarms
                    .filter(a => {
                      if (notificationTab === 'checks') return a.category === 'check_receivable' || a.category === 'check_payable';
                      if (notificationTab === 'debts') return a.category === 'gold_debt' || a.category === 'contact_commitment';
                      return true;
                    })
                    .slice(0, 6)
                    .map(a => {
                      const isOverdue = a.urgency === 'overdue';
                      const isToday = a.urgency === 'today';
                      return (
                        <div 
                          key={a.id} 
                          onClick={() => { 
                            setShowNotifications(false); 
                            if (onOpenAlarmHub) onOpenAlarmHub(); 
                            else if (onNavigate) onNavigate(a.sourceType === 'check' ? 'treasury' : 'debts'); 
                          }}
                          className={`p-2.5 rounded-xl text-xs cursor-pointer border transition-colors ${
                            isOverdue 
                              ? 'bg-rose-950/40 hover:bg-rose-900/50 border-rose-800/60' 
                              : isToday 
                                ? 'bg-amber-950/40 hover:bg-amber-900/50 border-amber-700/60' 
                                : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/50'
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span className="flex items-center gap-1 text-[11px]">
                              <AlertTriangle size={12} className={isOverdue ? 'text-rose-400' : 'text-amber-400'} />
                              <span className={isOverdue ? 'text-rose-300' : 'text-amber-300'}>
                                {a.title}
                              </span>
                            </span>
                            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              isOverdue ? 'bg-rose-900 text-rose-200' : 'bg-amber-900 text-amber-200'
                            }`}>
                              {a.urgencyLabel}
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-300 mt-1">
                            <span>طرف‌حساب: <strong className="text-amber-300">{a.contactName}</strong></span>
                            {a.goldWeight750 > 0 ? (
                              <strong className="text-amber-300 font-mono">{a.goldWeight750.toFixed(3)} گرم ۷۵۰</strong>
                            ) : (
                              <strong className="text-slate-200 font-mono">{formatCurrency(a.amountToman)} {currencySymbol}</strong>
                            )}
                          </div>
                        </div>
                      );
                    })}

                {(notificationTab === 'all' || notificationTab === 'products') && lowStockProducts.map(p => (
                  <div 
                    key={p.id} 
                    onClick={() => { setShowNotifications(false); if (onNavigate) onNavigate('inventory'); }}
                    className="p-2.5 bg-slate-800/60 hover:bg-slate-800 rounded-xl text-xs cursor-pointer border border-slate-700/50 transition-colors"
                  >
                    <div className="flex items-center justify-between text-amber-300 font-medium">
                      <span className="text-[11px] flex items-center gap-1">
                        <Layers size={12} className="text-amber-400 shrink-0" />
                        کالای کم‌وزن / ویترین
                      </span>
                      <span className="font-mono text-[11px]">{p.weight} گرم</span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">{p.name}</p>
                  </div>
                ))}

                {(notificationTab === 'all' || notificationTab === 'calendar') && pendingCalendarTasks.map(t => (
                  <div 
                    key={t.id} 
                    onClick={() => { setShowNotifications(false); setIsCalendarModalOpen(true); }}
                    className="p-2.5 bg-amber-950/30 hover:bg-amber-950/50 rounded-xl text-xs cursor-pointer border border-amber-800/40 transition-colors"
                  >
                    <div className="flex items-center justify-between text-amber-200 font-medium">
                      <span className="text-[11px] flex items-center gap-1">
                        <CalendarDays size={12} className="text-amber-400 shrink-0" />
                        یادآوری تقویم: {t.title}
                      </span>
                      <span className="text-[10px] text-amber-400/80">{t.date}</span>
                    </div>
                  </div>
                ))}

                {totalNotifications === 0 && (
                  <div className="text-center py-6 text-xs text-slate-500">
                    <CheckCircle2 size={26} className="mx-auto mb-2 text-emerald-500" />
                    همه امور مالی، نسیه‌ها، چک‌ها و ویترین در وضعیت مطلوب و پایدار قرار دارند.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Quick Menu Dropdown */}
        <div className="relative shrink-0" ref={userDropdownRef}>
          <div 
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-1 sm:gap-1.5 pr-1 sm:pr-1.5 border-r border-slate-800 h-7 sm:h-8 shrink-0 cursor-pointer group"
          >
            <div 
              className="w-7 h-7 sm:w-7.5 sm:h-7.5 md:w-8 md:h-8 rounded-lg sm:rounded-xl bg-slate-950 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-xs shadow-inner shrink-0 group-hover:border-amber-400 group-hover:bg-amber-500/10 transition-all active:scale-95"
              title={currentUser ? `${currentUser.name} (${currentUser.role})` : 'پروفایل کاربر و زرگری'}
            >
              <UserCheck size={14} />
            </div>
            <div 
              className="hidden lg:block text-right select-none"
              title="مشاهده منوی سریع کاربر"
            >
              <div className="text-xs font-bold text-slate-200 leading-tight group-hover:text-amber-300 transition-colors">
                {currentUser?.name || 'علی حاجی‌زاده'}
              </div>
              <div className="text-[10px] text-emerald-400 flex items-center gap-1 leading-tight mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>{currentUser?.role || 'مدیر ارشد'}</span>
              </div>
            </div>
            <ChevronDown size={12} className="text-slate-400 group-hover:text-slate-200 hidden lg:block" />
          </div>

          {/* User Profile Quick Menu */}
          {showUserDropdown && (
            <div className="fixed sm:absolute left-2 right-2 sm:right-auto sm:left-0 top-12 sm:top-full mt-1.5 w-auto sm:w-64 bg-slate-900/98 border border-slate-700 rounded-2xl shadow-2xl z-50 p-3 text-right backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
              
              {/* User Card */}
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-slate-950 border border-amber-500/50 flex items-center justify-center text-amber-400 font-black text-sm">
                  {currentUser?.name ? currentUser.name.charAt(0) : 'ع'}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-slate-100 text-xs truncate">
                    {currentUser?.name || 'علی حاجی‌زاده'}
                  </div>
                  <div className="text-[10px] text-amber-400 mt-0.5">
                    {currentUser?.role || 'مدیریت طلافروشی'}
                  </div>
                </div>
              </div>

              {/* Quick Navigation Items */}
              <div className="mt-2 space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    if (onNavigate) onNavigate('profile');
                  }}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-slate-300 hover:text-amber-300 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <User size={14} className="text-amber-400" />
                  <span>پروفایل کاربر و پروانه زرگری</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    if (onNavigate) onNavigate('settings');
                  }}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-slate-300 hover:text-amber-300 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Settings size={14} className="text-slate-400" />
                  <span>تنظیمات سیستم و خزانه‌داری</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    setIsCalendarModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-slate-300 hover:text-amber-300 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <CalendarDays size={14} className="text-emerald-400" />
                  <span>تقویم و یادداشت‌های زرگری</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    forcePurgeCacheAndReload();
                  }}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-amber-300 hover:bg-amber-950/40 border border-amber-900/30 transition-colors cursor-pointer"
                  title="پاکسازی حافظه کش مرورگر و بارگذاری تازه‌ترین نسخه کدها"
                >
                  <RefreshCw size={14} className="text-amber-400" />
                  <span>بروزرسانی کش و آخرین نسخه</span>
                </button>

                {onLogout && (
                  <div className="pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserDropdown(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 p-2 rounded-xl text-rose-300 hover:bg-rose-950/40 border border-transparent hover:border-rose-900/40 transition-colors cursor-pointer font-bold"
                    >
                      <LogOut size={14} />
                      <span>خروج امن از حساب</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Persian Solar Calendar & Task Assignment Modal */}
      <HeaderPersianCalendarModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        tasks={calendarTasks}
        onAddTask={(task) => {
          if (onAddCalendarTask) onAddCalendarTask(task);
        }}
        onToggleTask={(taskId) => {
          if (onToggleCalendarTask) onToggleCalendarTask(taskId);
        }}
        onDeleteTask={(taskId) => {
          if (onDeleteCalendarTask) onDeleteCalendarTask(taskId);
        }}
      />
    </header>
  );
};
