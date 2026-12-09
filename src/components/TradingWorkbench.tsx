import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, Coins, Scale, Calculator, Wallet, FileText, 
  ArrowUpRight, ArrowDownRight, CheckCircle2, AlertTriangle, 
  Clock, Plus, Trash2, Edit3, Bookmark, Sparkles, Phone,
  TrendingUp, TrendingDown, ArrowRightLeft, ShieldAlert
} from 'lucide-react';
import { Product, SaleInvoice, CheckItem, Contact, DebtItem } from '../types';
import { useCurrency } from '../utils/currencyHelper';
import { getTodayJalali } from '../utils/jalaliDate';

interface TradingWorkbenchProps {
  products: Product[];
  invoices: SaleInvoice[];
  purchases?: any[];
  checks: CheckItem[];
  contacts: Contact[];
  debts?: DebtItem[];
  goldRate18k: number;
  onNavigate: (tab: string) => void;
  onOpenScale?: () => void;
  onOpenCalculator?: () => void;
}

export const TradingWorkbench: React.FC<TradingWorkbenchProps> = ({
  products = [],
  invoices = [],
  purchases = [],
  checks = [],
  contacts = [],
  debts = [],
  goldRate18k,
  onNavigate,
  onOpenScale,
  onOpenCalculator,
}) => {
  const { currencyLabel, currencySymbol, fromToman, formatShort, formatCurrency } = useCurrency();

  // Scratchpad quick notes
  const [scratchNotes, setScratchNotes] = useState<{ id: string; text: string; done: boolean; time: string }[]>(() => {
    try {
      const saved = localStorage.getItem('goldsmith_scratchpad');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: '1', text: 'مظنه تلفنی آقای حسینی بازار بزرگ: مثقال ۷۰۵ معادل مظنه روز', done: false, time: '۱۰:۳۰' },
      { id: '2', text: 'سفارش ساخت دستبند کارتیه خانم احمدی (تحویل پنج‌شنبه)', done: false, time: '۱۱:۴۵' },
    ];
  });
  const [newNoteText, setNewNoteText] = useState('');

  const saveNotes = (updated: typeof scratchNotes) => {
    setScratchNotes(updated);
    try {
      localStorage.setItem('goldsmith_scratchpad', JSON.stringify(updated));
    } catch {}
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    const time = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const updated = [{ id: Date.now().toString(), text: newNoteText.trim(), done: false, time }, ...scratchNotes];
    saveNotes(updated);
    setNewNoteText('');
  };

  const handleToggleNote = (id: string) => {
    const updated = scratchNotes.map(n => n.id === id ? { ...n, done: !n.done } : n);
    saveNotes(updated);
  };

  const handleDeleteNote = (id: string) => {
    const updated = scratchNotes.filter(n => n.id !== id);
    saveNotes(updated);
  };

  // ==========================================
  // TODAY'S GOLD & CASH RECONCILIATION
  // ==========================================
  const [reconcilePeriod, setReconcilePeriod] = useState<'today' | 'all'>('today');
  const now = new Date();
  const todayYMD = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}`;
  const todayJalali = getTodayJalali().str;
  
  // Filter invoices for selected period
  const periodInvoices = invoices.filter(inv => {
    if (reconcilePeriod === 'all') return true;
    if (!inv.issueDate) return true; // If no date, include in active session
    return inv.issueDate.includes(todayJalali) || inv.issueDate.includes(todayYMD);
  });

  const periodPurchases = (purchases || []).filter(p => {
    if (reconcilePeriod === 'all') return true;
    const pDate = p.issueDate || p.createdAt || '';
    if (!pDate) return true;
    return pDate.includes(todayJalali) || pDate.includes(todayYMD);
  });

  const todayGoldSoldWeight = periodInvoices.reduce((sum, inv) => {
    const itemsWeight = inv.items?.reduce((itemSum, item) => itemSum + (item.weight || item.netGoldWeight || 0), 0) || 0;
    return sum + itemsWeight;
  }, 0);

  const todayGoldPurchasedWeight = periodPurchases.reduce((sum, p) => sum + (p.weight || p.netGoldWeight || 0), 0);

  // Net gold change today (ورودی - خروجی)
  const netGoldBalanceToday = Number((todayGoldPurchasedWeight - todayGoldSoldWeight).toFixed(3));

  // Cash flows
  const todayCashReceived = periodInvoices.reduce((sum, inv) => sum + (inv.paidAmount || inv.finalPayable || 0), 0);
  const todayCashPaid = periodPurchases.reduce((sum, p) => sum + (p.finalPayable || p.totalAmount || 0), 0);
  const netCashFlowToday = todayCashReceived - todayCashPaid;

  // Urgent Alerts (چک‌های سررسید نزدیک، نسیه‌های معوق)
  const urgentChecks = checks.filter(c => c.type === 'receivable' && (c.status === 'received' || c.status === 'in_clearing'));
  const overdueDebts = debts.filter(d => d.status === 'overdue');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. TODAY'S RECONCILIATION & DESK BALANCING (2 Cols) */}
      <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Scale size={18} className="text-amber-400" />
                <span>تراز دخل و مبادلات وزنی و ریالی {reconcilePeriod === 'today' ? 'امروز' : 'دوره'}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                پایش لحظه‌ای گردش طلای خالص، ورودی/خروجی ویترین و خالص نقدینگی صندوق
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setReconcilePeriod('today')}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                    reconcilePeriod === 'today'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  امروز
                </button>
                <button
                  type="button"
                  onClick={() => setReconcilePeriod('all')}
                  className={`px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                    reconcilePeriod === 'all'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  کل دوره‌ها
                </button>
              </div>
              <span className="text-[11px] font-mono bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-slate-300">
                نرخ طلا: {fromToman(goldRate18k).toLocaleString('fa-IR')} {currencyLabel}
              </span>
            </div>
          </div>

          {/* Balance Cards (Weight Balance & Cash Balance) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5">
            {/* Weight Balance Card */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold text-slate-200">تراز وزنی طلای امروز</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono">
                  ۷۵۰ عیار
                </span>
              </div>

              <div className="my-2">
                <div className="text-2xl font-black font-mono flex items-baseline gap-1">
                  <span className={netGoldBalanceToday >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {netGoldBalanceToday >= 0 ? '+' : ''}{netGoldBalanceToday.toLocaleString('fa-IR')}
                  </span>
                  <span className="text-xs font-sans text-slate-400">گرم خالص</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  ارزش ریالی تراز وزنی: <strong className="text-slate-200 font-mono">{formatShort(Math.abs(netGoldBalanceToday * goldRate18k))}</strong>
                </div>
              </div>

              {/* In vs Out details */}
              <div className="grid grid-cols-2 gap-2 pt-2.5 mt-2.5 border-t border-slate-800 text-[11px] font-mono">
                <div>
                  <span className="text-slate-500 block font-sans">طلای فروخته‌شده:</span>
                  <span className="text-rose-400 font-bold">-{todayGoldSoldWeight.toFixed(3)} گرم</span>
                </div>
                <div className="border-r border-slate-800 pr-2">
                  <span className="text-slate-500 block font-sans">طلای خریداری‌شده:</span>
                  <span className="text-emerald-400 font-bold">+{todayGoldPurchasedWeight.toFixed(3)} گرم</span>
                </div>
              </div>
            </div>

            {/* Cash Flow Balance Card */}
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-semibold text-slate-200">گردش و مانده نقدینگی صندوق</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono">
                  صندوق ریالی
                </span>
              </div>

              <div className="my-2">
                <div className="text-2xl font-black font-mono flex items-baseline gap-1">
                  <span className={netCashFlowToday >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {netCashFlowToday >= 0 ? '+' : ''}{fromToman(netCashFlowToday).toLocaleString('fa-IR')}
                  </span>
                  <span className="text-xs font-sans text-slate-400">{currencyLabel}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  وضعیت صندوق: <strong className={netCashFlowToday >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{netCashFlowToday >= 0 ? 'مازاد دریافت نقدی' : 'مازاد پرداخت نقدی'}</strong>
                </div>
              </div>

              {/* Cash in vs out details */}
              <div className="grid grid-cols-2 gap-2 pt-2.5 mt-2.5 border-t border-slate-800 text-[11px] font-mono">
                <div>
                  <span className="text-slate-500 block font-sans">دریافتی نقد/کارتخوان:</span>
                  <span className="text-emerald-400 font-bold">{formatShort(todayCashReceived)}</span>
                </div>
                <div className="border-r border-slate-800 pr-2">
                  <span className="text-slate-500 block font-sans">پرداختی بابت خرید:</span>
                  <span className="text-rose-400 font-bold">{formatShort(todayCashPaid)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Grid */}
          <div>
            <span className="text-xs font-bold text-slate-400 mb-3 block">عملیات پرتکرار و میانبرهای میز کار:</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                onClick={() => onNavigate('sales')}
                className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-2xl font-bold text-xs shadow-md shadow-amber-500/20 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <ShoppingCart size={20} />
                <span>فاکتور فروش (F4)</span>
              </button>

              <button
                onClick={() => onNavigate('purchases')}
                className="p-3 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-amber-500/40 rounded-2xl font-semibold text-xs flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <Coins size={20} className="text-amber-400" />
                <span>خرید طلا / آبشده (F3)</span>
              </button>

              <button
                onClick={() => onNavigate('debts')}
                className="p-3 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-amber-500/40 rounded-2xl font-semibold text-xs flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <Wallet size={20} className="text-rose-400" />
                <span>کارتابل نسیه (F6)</span>
              </button>

              <button
                onClick={onOpenScale ? onOpenScale : () => onNavigate('inventory')}
                className="p-3 bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-amber-500/40 rounded-2xl font-semibold text-xs flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <Scale size={20} className="text-blue-400" />
                <span>ترازو دیجیتال (F8)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Action Alerts footer */}
        {(urgentChecks.length > 0 || overdueDebts.length > 0) && (
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-300">
              <AlertTriangle size={15} className="text-amber-400" />
              <span>
                {urgentChecks.length > 0 && `${urgentChecks.length} فقره چک نزد صندوق `}
                {overdueDebts.length > 0 && `| ${overdueDebts.length} فقره نسیه معوق`}
              </span>
            </div>
            <button
              onClick={() => onNavigate(urgentChecks.length > 0 ? 'accounts' : 'debts')}
              className="text-amber-400 hover:underline font-bold text-xs"
            >
              رسیدگی به موارد هشدار ←
            </button>
          </div>
        )}
      </div>

      {/* 2. GOLDSMITH SCRATCHPAD / QUICK NOTES (1 Col) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Bookmark size={16} className="text-amber-400" />
              <span>دفترچه مظنه و یادداشت‌های میز کار</span>
            </h3>
            <span className="text-[10px] text-slate-400">ذخیره خودکار</span>
          </div>

          {/* Add Note Form */}
          <form onSubmit={handleAddNote} className="mt-3 flex gap-1.5">
            <input
              type="text"
              placeholder="یادداشت فوری، مظنه تلفنی، سفارش ساخت..."
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold shrink-0 transition-colors"
              title="افزودن یادداشت جدید"
            >
              <Plus size={16} />
            </button>
          </form>

          {/* Notes List */}
          <div className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1">
            {scratchNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => handleToggleNote(note.id)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 text-xs group ${
                  note.done 
                    ? 'bg-slate-950/40 border-slate-900 text-slate-500 line-through'
                    : 'bg-slate-950/80 border-slate-800 text-slate-200 hover:border-amber-500/40'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className={`w-3.5 h-3.5 rounded-md border mt-0.5 flex items-center justify-center shrink-0 ${
                    note.done ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-600 group-hover:border-amber-400'
                  }`}>
                    {note.done && <CheckCircle2 size={12} />}
                  </span>
                  <div>
                    <p className="leading-snug">{note.text}</p>
                    <span className="text-[10px] text-slate-500 font-mono block mt-0.5">{note.time}</span>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteNote(note.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity p-1"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}

            {scratchNotes.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-500">
                هیچ یادداشتی ثبت نشده است.
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>تعداد یادداشت‌ها: {scratchNotes.length}</span>
          {scratchNotes.length > 0 && (
            <button
              onClick={() => saveNotes([])}
              className="text-rose-400 hover:underline"
            >
              پاکسازی همه
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
