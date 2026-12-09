import React from 'react';
import { 
  Sparkles, ShieldCheck, AlertTriangle, TrendingUp, 
  Lightbulb, ArrowUpRight, ArrowDownRight, Scale, 
  DollarSign, Coins, Landmark, AlertCircle, CheckCircle2,
  PieChart, Activity, Zap
} from 'lucide-react';
import { FinancialSummary } from '../../utils/financialCalculations';
import { useCurrency } from '../../utils/currencyHelper';

interface AccountantBriefingTabProps {
  summary: FinancialSummary;
  goldRate18k: number;
  onNavigateTab: (tabKey: any) => void;
}

export const AccountantBriefingTab: React.FC<AccountantBriefingTabProps> = ({
  summary,
  goldRate18k,
  onNavigateTab,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 70) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  };

  return (
    <div className="space-y-6">
      {/* Executive Welcome & Health Score Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-950 border border-amber-500/30 rounded-3xl p-6 sm:p-7 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
              <Sparkles size={14} className="animate-pulse" />
              <span>نطق و تحلیل تفسیری حسابدار ارشد زرگری</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-slate-100 leading-snug">
              گزارش جامع سلامت مالی، نقدینگی و تراز دارایی‌های طلافروشی
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              جناب آقای حاجی‌زاده؛ بر اساس واکاوی اسناد خرید و فروش، موجودی بخش انبارداری ({summary.totalInventoryGoldWeight750.toFixed(2)} گرم طلا)، تراز دخل و بانک، و وضعیت پرونده‌های نسیه، وضعیت عملیاتی مجموعه در شرایط <span className="text-emerald-400 font-bold">{summary.healthGrade}</span> ارزیابی می‌گردد.
            </p>
          </div>

          {/* Health Score Gauge */}
          <div className="w-full sm:w-auto flex items-center justify-center">
            <div className={`p-5 rounded-2xl border flex items-center gap-4 ${getScoreColor(summary.healthScore)}`}>
              <div className="relative flex items-center justify-center">
                <div className="w-16 h-16 rounded-full border-4 border-current flex items-center justify-center">
                  <span className="text-2xl font-black font-mono">{summary.healthScore}</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] text-slate-400 font-semibold">شاخص سلامت مالی</div>
                <div className="text-sm font-black text-slate-100">{summary.healthGrade}</div>
                <div className="text-[10px] text-slate-400">ریسک کلی: بسیار پایین</div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Quick Key Ratios */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/70 border border-slate-800/80 p-3.5 rounded-xl">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
              <Scale size={13} className="text-amber-400" />
              <span>نسبت جاری دارایی</span>
            </div>
            <div className="text-base font-black text-slate-100 font-mono">
              {summary.currentRatio} <span className="text-[10px] text-emerald-400 font-normal">برابر بدهی</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">پوشش کامل تعهدات</div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 p-3.5 rounded-xl">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
              <TrendingUp size={13} className="text-emerald-400" />
              <span>حاشیه سود عملیاتی</span>
            </div>
            <div className="text-base font-black text-emerald-400 font-mono">
              {summary.averageProfitMargin.toFixed(1)}٪
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">سود ۷٪ + اجرت فروش</div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 p-3.5 rounded-xl">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
              <Coins size={13} className="text-amber-400" />
              <span>خالص طلای بخش انبارداری</span>
            </div>
            <div className="text-base font-black text-amber-400 font-mono">
              {summary.totalInventoryGoldWeight750.toFixed(2)} <span className="text-[10px] font-normal text-slate-400">گرم</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">معادل ۷۵۰ استاندارد</div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 p-3.5 rounded-xl">
            <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
              <Landmark size={13} className="text-blue-400" />
              <span>خالص نقدینگی در دسترس</span>
            </div>
            <div className="text-base font-black text-blue-400 font-mono">
              {formatCurrency(summary.totalLiquidCash)} <span className="text-[10px] font-normal text-slate-400">{currencySymbol}</span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">موجودی بانک و صندوق</div>
          </div>
        </div>
      </div>

      {/* Critical Alerts & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Financial Alerts from the Auditor */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <AlertCircle size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-100">هشدارها و نکات نظارتی حسابدار</h4>
                <p className="text-[11px] text-slate-400">بررسی نقاط ریسک و مغایرت‌های مالی فعال</p>
              </div>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-mono">
              {summary.financialAlerts.length} مورد فعال
            </span>
          </div>

          <div className="space-y-3">
            {summary.financialAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border transition-all ${
                  alert.type === 'critical'
                    ? 'bg-rose-950/20 border-rose-900/50 text-rose-200'
                    : alert.type === 'warning'
                    ? 'bg-amber-950/20 border-amber-900/50 text-amber-200'
                    : 'bg-emerald-950/20 border-emerald-900/50 text-emerald-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  {alert.type === 'critical' && <AlertTriangle size={18} className="text-rose-400 shrink-0 mt-0.5" />}
                  {alert.type === 'warning' && <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />}
                  {alert.type === 'success' && <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />}

                  <div className="space-y-1.5 flex-1 text-xs">
                    <div className="font-bold text-slate-100 text-sm flex items-center justify-between">
                      <span>{alert.title}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed text-[11px]">{alert.message}</p>
                    <div className="pt-2 mt-2 border-t border-slate-800/80 flex items-center gap-1.5 text-[11px] text-amber-300/90 font-medium">
                      <Lightbulb size={13} className="text-amber-400 shrink-0" />
                      <span>توصیه حسابدار: {alert.actionRecommendation}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Strategic Treasury & Gold Management Tips */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Zap size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-100">راهکارهای افزایش بازدهی و حفظ سرمایه</h4>
              <p className="text-[11px] text-slate-400">اصول کلیدی حسابداری طلا در شرایط تورمی</p>
            </div>
          </div>

          <div className="space-y-3">
            {summary.strategicTips.map((tip, idx) => (
              <div key={idx} className="p-3.5 bg-slate-950/80 border border-slate-800/80 rounded-xl text-xs space-y-1">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-[11px]">
                  <span className="w-4 h-4 rounded-full bg-amber-500/20 flex items-center justify-center text-[10px] font-mono">
                    {idx + 1}
                  </span>
                  <span>اصل {idx + 1} حسابداری زرگری</span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed pr-6">{tip}</p>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigateTab('balance_sheet')}
              className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl border border-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>مشاهده ترازنامه جامع طلا و ریال</span>
              <ArrowLeft size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Gold Inflow vs Outflow Flowchart Summary */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Activity size={17} className="text-amber-400" />
          <span>جریان گردش وزنی طلا (Net Gold Flow)</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-slate-950 rounded-xl border border-emerald-900/40 space-y-2">
            <div className="flex items-center justify-between text-emerald-400 font-bold">
              <span className="flex items-center gap-1.5">
                <ArrowDownRight size={16} />
                <span>ورودی طلا به گاوصندوق / انبار</span>
              </span>
              <span className="font-mono text-sm">{summary.totalPurchasedWeight750.toFixed(2)} گرم</span>
            </div>
            <div className="text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>طلای متفرقه و کهنه خریداری شده:</span>
                <span className="font-mono text-slate-200">{summary.totalScrapPurchasedWeight.toFixed(2)} گرم</span>
              </div>
              <div className="flex justify-between">
                <span>مجموع مبالغ پرداخت‌شده برای خرید:</span>
                <span className="font-mono text-slate-200">{formatCurrency(summary.totalPurchasesAmount)} {currencySymbol}</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-amber-900/40 space-y-2">
            <div className="flex items-center justify-between text-amber-400 font-bold">
              <span className="flex items-center gap-1.5">
                <ArrowUpRight size={16} />
                <span>خروجی طلا از فروش فاکتورها</span>
              </span>
              <span className="font-mono text-sm">{summary.totalGoldWeightSold.toFixed(2)} گرم</span>
            </div>
            <div className="text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>ارزش ریالی طلای خام فروخته شده:</span>
                <span className="font-mono text-slate-200">{formatCurrency(summary.totalRawGoldSalesValue)} {currencySymbol}</span>
              </div>
              <div className="flex justify-between">
                <span>ارزش طلای تعویضی دریافتی از مشتریان:</span>
                <span className="font-mono text-slate-200">{formatCurrency(summary.totalTradeInGoldValue)} {currencySymbol}</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-blue-900/40 space-y-2">
            <div className="flex items-center justify-between text-blue-400 font-bold">
              <span className="flex items-center gap-1.5">
                <Scale size={16} />
                <span>تراز خالص وزنی طلا</span>
              </span>
              <span className="font-mono text-sm">
                {(summary.totalPurchasedWeight750 - summary.totalGoldWeightSold >= 0 ? '+' : '')}
                {(summary.totalPurchasedWeight750 - summary.totalGoldWeightSold).toFixed(2)} گرم
              </span>
            </div>
            <div className="text-[11px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>وضعیت سبد وزنی:</span>
                <span className="text-emerald-400 font-bold">حفظ کامل وزن سرمایه</span>
              </div>
              <div className="flex justify-between">
                <span>ارزش روز سود خالص حاصله:</span>
                <span className="font-mono text-emerald-400 font-bold">{formatCurrency(summary.netOperatingProfit)} {currencySymbol}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={() => onNavigateTab('gold_weight_flow')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-amber-400 hover:text-amber-300 text-xs font-bold transition-all cursor-pointer"
          >
            <span>مشاهده دفتر ریز گردش وزنی و کاردکس طلا</span>
            <ArrowLeft size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

function ArrowLeft(props: any) {
  return (
    <svg width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="19" y1="12" x2="5" y2="12"></line>
      <polyline points="12 19 5 12 12 5"></polyline>
    </svg>
  );
}
