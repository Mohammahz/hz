import React, { useState } from 'react';
import { 
  Sparkles, TrendingUp, TrendingDown, RefreshCw, 
  HelpCircle, Sliders, DollarSign, Coins, ShieldCheck,
  Scale, Calculator
} from 'lucide-react';
import { FinancialSummary } from '../../utils/financialCalculations';
import { useCurrency } from '../../utils/currencyHelper';

interface MarketStressSimulatorTabProps {
  summary: FinancialSummary;
  goldRate18k: number;
}

export const MarketStressSimulatorTab: React.FC<MarketStressSimulatorTabProps> = ({
  summary,
  goldRate18k,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [rateChangePercent, setRateChangePercent] = useState<number>(10);
  const [customRate, setCustomRate] = useState<number>(Math.round(goldRate18k * 1.10));
  const [monthlyFixedCostToman, setMonthlyFixedCostToman] = useState<number>(35000000); // 35 million default shop overhead (اجاره، پرسنل، قبوض)

  const simulatedRate = customRate > 0 ? customRate : Math.round(goldRate18k * (1 + rateChangePercent / 100));

  // Calculations
  const simulatedInventoryValue = Math.round(summary.totalInventoryGoldWeight750 * simulatedRate);
  const inventoryValueDifference = simulatedInventoryValue - summary.inventoryMarketValue;

  // Loss on fixed rial receivables if gold goes up
  const receivablePurchasingPowerLoss = Math.round(summary.totalReceivablesFromCustomers * ((simulatedRate - goldRate18k) / goldRate18k));

  // Simulated total net equity
  const simulatedNetEquity = summary.totalEquityToman + inventoryValueDifference - (simulatedRate > goldRate18k ? receivablePurchasingPowerLoss : 0);

  // Break-even gold weight needed to sell per month to cover fixed costs
  // Average profit per gram = (Making fee + 7% profit)
  const estimatedProfitPerGram = summary.totalGoldWeightSold > 0
    ? summary.netOperatingProfit / summary.totalGoldWeightSold
    : simulatedRate * 0.17; // ~17% average margin (10% wage + 7% profit)

  const breakEvenGramsNeededMonthly = estimatedProfitPerGram > 0
    ? Number((monthlyFixedCostToman / estimatedProfitPerGram).toFixed(2))
    : 0;

  const handleSliderChange = (percent: number) => {
    setRateChangePercent(percent);
    setCustomRate(Math.round(goldRate18k * (1 + percent / 100)));
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Sparkles size={18} className="text-amber-400" />
            <span>شبیه‌ساز مالی، تست تنش و سناریوهای نوسان مظنه طلا (What-If Simulator)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            بررسی حساسیت سود و ترازنامه مغازه نسبت به جهش یا ریزش قیمت طلا و نقطه سربه‌سر فروش
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">مظنه مبنای فعلی:</span>
          <span className="font-mono font-bold text-amber-400">{formatCurrency(goldRate18k)} {currencyLabel}</span>
        </div>
      </div>

      {/* Simulator Control Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <Sliders size={16} className="text-amber-400" />
              <span>تنظیم سناریوی نوسان قیمت طلای ۱۸ عیار</span>
            </h4>
            <p className="text-[11px] text-slate-400">درصد تغییر نرخ نسبت به قیمت پایه بازار را انتخاب نمایید</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {[-20, -10, -5, 5, 10, 15, 20, 30].map((pct) => (
              <button
                key={pct}
                onClick={() => handleSliderChange(pct)}
                className={`px-2.5 py-1.5 rounded-lg font-mono font-bold transition-all ${
                  rateChangePercent === pct
                    ? pct > 0
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'bg-rose-500 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {pct > 0 ? `+${pct}٪` : `${pct}٪`}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Sliders and Result Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">درصد تغییر سناریو:</span>
                <span className={`font-mono font-bold ${rateChangePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {rateChangePercent > 0 ? `+${rateChangePercent}٪ افزایش` : `${rateChangePercent}٪ کاهش`}
                </span>
              </div>
              <input
                type="range"
                min="-30"
                max="50"
                step="1"
                value={rateChangePercent}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">
                نرخ شبیه‌سازی‌شده هر گرم طلای ۱۸ عیار ({currencyLabel}):
              </label>
              <input
                type="number"
                value={simulatedRate}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setCustomRate(val);
                  if (goldRate18k > 0) {
                    setRateChangePercent(Math.round(((val - goldRate18k) / goldRate18k) * 100));
                  }
                }}
                className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-amber-400 font-mono font-bold text-sm focus:border-amber-500/50 outline-none"
              />
            </div>
          </div>

          {/* Results Box */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 text-xs">
            <div className="flex justify-between items-center text-slate-300">
              <span>تغییر ارزش روز موجودی طلا و جواهرات بخش انبارداری:</span>
              <span className={`font-mono font-bold text-sm ${inventoryValueDifference >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {inventoryValueDifference >= 0 ? '+' : ''}{formatCurrency(inventoryValueDifference)} {currencySymbol}
              </span>
            </div>

            <div className="flex justify-between items-center text-slate-300">
              <span>اثر تورمی روی مطالبات نسیه ریالی:</span>
              <span className="font-mono text-rose-400 font-bold">
                {receivablePurchasingPowerLoss > 0 ? `-${formatCurrency(receivablePurchasingPowerLoss)} ${currencySymbol} کسر قدرت خرید` : 'بدون افت'}
              </span>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-between items-center font-bold">
              <span className="text-slate-200">سرمایه خالص جدید طلافروشی در این سناریو:</span>
              <span className="font-mono text-base text-blue-400 font-black">
                {formatCurrency(simulatedNetEquity)} {currencySymbol}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Break-even Point Analysis (محاسبه نقطه سربه سر ماهانه) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-100 flex items-center gap-2">
            <Calculator size={16} className="text-amber-400" />
            <span>محاسبه نقطه سربه‌سر ماهانه فروشگاه (Break-Even Analysis)</span>
          </h4>
          <span className="text-[11px] text-slate-400">
            حداقل فروش مورد نیاز جهت پوشش کامل هزینه‌های ثابت
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
            <label className="text-slate-400 block">هزینه‌های ثابت ماهانه طلافروشی ({currencyLabel}):</label>
            <input
              type="number"
              value={monthlyFixedCostToman}
              onChange={(e) => setMonthlyFixedCostToman(Number(e.target.value))}
              className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 font-mono font-bold text-xs"
              placeholder="مثلاً ۳۵,۰۰۰,۰۰۰"
            />
            <div className="text-[10px] text-slate-500">اجاره مغازه، حقوق شاگرد، قبوض و بیمه</div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
            <div className="text-slate-400">میانگین حاشیه سود و اجرت به ازای هر گرم:</div>
            <div className="text-lg font-black text-amber-400 font-mono">
              {formatCurrency(Math.round(estimatedProfitPerGram))} <span className="text-xs font-normal text-slate-400">{currencyLabel}/گرم</span>
            </div>
            <div className="text-[10px] text-slate-500">مجموع اجرت ساخت + سود ۷٪</div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-emerald-900/40 bg-gradient-to-b from-emerald-950/20 to-transparent space-y-2">
            <div className="text-emerald-300 font-bold">نقطه سربه‌سر وزنی فروش در ماه:</div>
            <div className="text-xl font-black text-emerald-400 font-mono">
              {breakEvenGramsNeededMonthly} <span className="text-xs font-normal text-emerald-200/80">گرم طلا در ماه</span>
            </div>
            <div className="text-[10px] text-slate-400">
              حدود {(breakEvenGramsNeededMonthly / 26).toFixed(1)} گرم فروش روزانه برای پوشش کامل مخارج
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
