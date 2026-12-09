import React, { useState } from 'react';
import { 
  TrendingUp, TrendingDown, RefreshCw, CheckCircle2, 
  FileText, ArrowRightLeft, ShieldAlert, Sparkles, Scale,
  Coins, Check, Layers
} from 'lucide-react';
import { Product, AccountingDocument } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';
import { sounds } from '../../utils/soundEffects';

interface StockGainLossTabProps {
  products: Product[];
  goldRate18k: number;
  onSaveAccountingDoc: (doc: AccountingDocument) => void;
}

export const StockGainLossTab: React.FC<StockGainLossTabProps> = ({
  products,
  goldRate18k,
  onSaveAccountingDoc,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [baseGoldRate, setBaseGoldRate] = useState<number>(() => {
    // Average book rate estimate: 5% lower or calculated
    return Math.round(goldRate18k * 0.94);
  });
  const [isGeneratedSuccess, setIsGeneratedSuccess] = useState<boolean>(false);

  const availableProducts = products.filter(p => p.status === 'available');
  const totalStockWeight750 = availableProducts.reduce((sum, p) => sum + (p.netGoldWeight * (p.purity / 750)), 0);

  // Values
  const currentMarketValue = totalStockWeight750 * goldRate18k;
  const bookCostValue = totalStockWeight750 * baseGoldRate;
  const valuationDifference = currentMarketValue - bookCostValue;
  const isGain = valuationDifference >= 0;
  const percentageChange = baseGoldRate > 0 ? ((goldRate18k - baseGoldRate) / baseGoldRate) * 100 : 0;

  // Generate Accounting Document
  const handleGenerateRevaluationDoc = () => {
    const now = new Date();
    const absDiff = Math.abs(valuationDifference);

    const newDoc: AccountingDocument = {
      id: `doc-reval-${Date.now()}`,
      documentNumber: `REVAL-${Date.now().toString().slice(-4)}`,
      date: now.toLocaleDateString('fa-IR'),
      description: `سند تعدیل و تجدید ارزیابی موجودی طلای انبار به مظنه روز (${goldRate18k.toLocaleString('fa-IR')} ریال)`,
      entries: [
        {
          id: '1',
          accountCode: '110',
          accountTitle: 'موجودی کالای طلای ساخته شده و خام',
          debtor: isGain ? absDiff : 0,
          creditor: isGain ? 0 : absDiff,
          description: `تعدیل ارزش وزنی موجودی ${totalStockWeight750.toFixed(3)} گرم طلا`,
        },
        {
          id: '2',
          accountCode: isGain ? '510' : '610',
          accountTitle: isGain ? 'درآمد ناشی از تجدید ارزیابی و نوسان مظنه طلا' : 'زیان ناشی از نوسان منفی مظنه طلا',
          debtor: isGain ? 0 : absDiff,
          creditor: isGain ? absDiff : 0,
          description: `ثبت سود/زیان تحقق‌نیافته تغییر نرخ طلا از ${baseGoldRate.toLocaleString('fa-IR')} به ${goldRate18k.toLocaleString('fa-IR')}`,
        },
      ],
      totalDebtor: absDiff,
      totalCreditor: absDiff,
      isBalanced: true,
      createdAt: now.toISOString(),
      creator: 'سیستم هوشمند حسابداری طلا',
    };

    onSaveAccountingDoc(newDoc);
    sounds.playSuccessChime();
    setIsGeneratedSuccess(true);
    setTimeout(() => setIsGeneratedSuccess(false), 4000);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="text-amber-400" size={18} />
              <span>تحلیل تخصصی سود و زیان نوسان مظنه طلا در انبار (تجدید ارزیابی دوره ای)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              تفکیک دقیق «سود عملیاتی ساخت و فروش» از «سود/زیان ناشی از تغییر نرخ طلای خام در گاوصندوق»
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateRevaluationDoc}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-black shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
          >
            {isGeneratedSuccess ? <CheckCircle2 size={16} className="text-emerald-950" /> : <FileText size={16} />}
            <span>{isGeneratedSuccess ? 'سند حسابداری صادر شد ✓' : 'صدور سند رسمی تجدید ارزیابی طلا'}</span>
          </button>
        </div>

        {/* Base Rate Configuration */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-800/80 text-xs">
          <span className="text-slate-300 font-bold">نرخ طلای دفتری مبنا (خرید قبلی):</span>
          <div className="relative">
            <input
              type="number"
              value={baseGoldRate}
              onChange={(e) => setBaseGoldRate(Number(e.target.value))}
              className="bg-slate-950 border border-slate-700 text-amber-300 font-mono font-bold text-xs rounded-lg px-3 py-1.5 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <span className="text-slate-400 font-mono">ریال هر گرم ۱۸ عیار</span>

          <span className="text-slate-600">|</span>
          <span className="text-slate-300 font-bold">نرخ روز بازار:</span>
          <span className="font-mono text-amber-400 font-bold">{goldRate18k.toLocaleString('fa-IR')} ریال</span>
        </div>
      </div>

      {/* KPI Comparison Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Weight and Current Value */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Scale size={15} className="text-amber-400" />
              <span>موجودی فیزیکی طلای انبار:</span>
            </span>
            <span className="text-slate-500">{availableProducts.length} قطعه</span>
          </div>
          <div className="font-mono text-2xl font-black text-slate-100">
            {totalStockWeight750.toFixed(3)} <span className="text-xs font-bold text-amber-400">گرم ۱۸ عیار</span>
          </div>
          <div className="text-xs text-slate-400 font-mono">
            ارزش مظنه امروز: <strong className="text-slate-200">{formatCurrency(currentMarketValue)} {currencySymbol}</strong>
          </div>
        </div>

        {/* Book Value */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Coins size={15} className="text-blue-400" />
              <span>بهای تمام‌شده دفتری انبار:</span>
            </span>
          </div>
          <div className="font-mono text-2xl font-black text-slate-100">
            {formatCurrency(bookCostValue)} <span className="text-xs font-bold text-blue-400">{currencyLabel}</span>
          </div>
          <div className="text-xs text-slate-400 font-mono">
            بر مبنای نرخ خرید قبلی دفتری
          </div>
        </div>

        {/* Valuation Gain / Loss */}
        <div className={`bg-slate-900 border rounded-2xl p-4 space-y-2 shadow-sm ${
          isGain ? 'border-emerald-500/30' : 'border-rose-500/30'
        }`}>
          <div className="flex items-center justify-between text-xs font-bold">
            <span className={`flex items-center gap-1.5 ${isGain ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isGain ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
              <span>{isGain ? 'سود ناشی از افزایش مظنه طلا:' : 'زیان کاهش مظنه طلا:'}</span>
            </span>
            <span className={`font-mono text-xs px-2 py-0.5 rounded-md ${
              isGain ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'
            }`}>
              {percentageChange >= 0 ? `+${percentageChange.toFixed(2)}%` : `${percentageChange.toFixed(2)}%`}
            </span>
          </div>
          <div className={`font-mono text-2xl font-black ${isGain ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isGain ? '+' : '-'}{formatCurrency(Math.abs(valuationDifference))} <span className="text-xs font-bold">{currencyLabel}</span>
          </div>
          <div className="text-xs text-slate-400">
            {isGain ? 'ارزش افزوده دارایی سرمایه‌ای طلا در انبار' : 'کاهش مقطعی ارزش دفتری موجودی طلا'}
          </div>
        </div>
      </div>

      {/* Breakdown Explanation Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h4 className="text-xs font-bold text-amber-400 flex items-center gap-2">
          <Layers size={16} />
          <span>منطق استاندارد تفکیک سود طلافروشی در اسناد حسابداری</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 space-y-1.5">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span>۱. سود عملیاتی طلافروشی (Operational Margin):</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              شامل اجرت ساخت، درصد سود قانونی و مالیات ارزش‌افزوده است که مستقیماً از فروش قطعی فاکتورها حاصل می‌شود و ریسک نوسان طلا بر آن بی‌تاثیر است.
            </p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 space-y-1.5">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span>۲. سود/زیان تجدید ارزیابی طلا (Unrealized Holding Gain):</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              حاصل نگهداری وزن طلای خام ۱۸ عیار در خزانه با بالا و پایین رفتن مظنه است که با صدور سند تجدید ارزیابی در حسابداری ثبت می‌گردد.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
