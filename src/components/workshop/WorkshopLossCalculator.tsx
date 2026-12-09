import React, { useState } from 'react';
import { 
  Calculator, Scale, Gem, Sparkles, AlertCircle, 
  CheckCircle2, ArrowRightLeft, Info, HelpCircle
} from 'lucide-react';
import { convertTo750Weight } from '../../services/purityService';
import { useCurrency } from '../../utils/currencyHelper';

interface WorkshopLossCalculatorProps {
  goldRate18k: number;
}

export const WorkshopLossCalculator: React.FC<WorkshopLossCalculatorProps> = ({
  goldRate18k,
}) => {
  const { formatCurrency, currencyLabel, currencySymbol, fromToman } = useCurrency();

  // Inputs
  const [rawWeight, setRawWeight] = useState<number>(50.000);
  const [rawPurity, setRawPurity] = useState<number>(750);
  const [manufacturingType, setManufacturingType] = useState<string>('casting');
  const [customLossPercent, setCustomLossPercent] = useState<number>(1.8);
  const [caratStoneWeight, setCaratStoneWeight] = useState<number>(0);
  const [actualFinishedWeight, setActualFinishedWeight] = useState<number>(48.950);
  const [wageRate, setWageRate] = useState<number>(320000);

  // Standard loss presets
  const lossPresets: Record<string, { label: string; loss: number; desc: string }> = {
    casting: { label: 'ریخته‌گری و قالب‌گیری موم', loss: 1.8, desc: 'کسر استاندارد ۱.۵ الی ۲ درصد' },
    handcrafted: { label: 'طلاسازی دست‌ساز و اره‌کاری', loss: 2.5, desc: 'کسر استاندارد ۲ الی ۳ درصد' },
    bangle_machine: { label: 'النگوسازی ماشینی و تراش CNC', loss: 1.2, desc: 'کسر استاندارد ۱ الی ۱.۵ درصد' },
    setting_mounting: { label: 'مخراجی و چنگ‌کوبی نگین', loss: 0.8, desc: 'کسر استاندارد ۰.۵ الی ۱ درصد' },
    custom: { label: 'درصد سفارشی / توافق با استادکار', loss: customLossPercent, desc: 'تنظیم دستی درصد کسر' },
  };

  const activeLossPercent = manufacturingType === 'custom' 
    ? customLossPercent 
    : (lossPresets[manufacturingType]?.loss || 1.8);

  // Calculations
  const eq750Raw = convertTo750Weight(rawWeight, rawPurity);
  const stoneWeightInGrams = Number((caratStoneWeight * 0.2).toFixed(3)); // 1 Carat = 0.2 Gram
  
  // Standard expected loss weight
  const expectedLossGrams = Number((eq750Raw * (activeLossPercent / 100)).toFixed(3));
  const expectedFinishedGold = Number((eq750Raw - expectedLossGrams).toFixed(3));
  const expectedGrossFinished = Number((expectedFinishedGold + stoneWeightInGrams).toFixed(3));

  // Actual evaluation (if user entered actual finished weight)
  const actualNetGold = Math.max(0, actualFinishedWeight - stoneWeightInGrams);
  const actualLossGrams = Number((eq750Raw - actualNetGold).toFixed(3));
  const actualLossPercent = eq750Raw > 0 ? Number(((actualLossGrams / eq750Raw) * 100).toFixed(2)) : 0;
  const lossDiscrepancy = Number((actualLossGrams - expectedLossGrams).toFixed(3));

  const totalWageAmount = Math.round(actualNetGold > 0 ? actualNetGold * wageRate : expectedFinishedGold * wageRate);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Calculator className="text-amber-400" size={20} />
            <span>ماشین‌حساب تخصصی کسر ساخت و خاک‌کشی کارگاه</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            تبدیل عیار به ۷۵۰، محاسبه کسر مجاز ساخت بر اساس استاندارد اتحادیه و سنجش انحراف کسر واقعی
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-slate-300">
            نرخ ۱۸k: {fromToman(goldRate18k).toLocaleString('fa-IR')} {currencyLabel}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Inputs (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3.5 text-xs">
            <span className="font-bold text-slate-200 block text-xs border-b border-slate-800 pb-2">
              ۱. مشخصات طلای خام تحویلی به کارگاه:
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 mb-1 block">وزن طلای خام ارسالی (گرم):</label>
                <input
                  type="number"
                  step="0.001"
                  value={rawWeight || ''}
                  onChange={(e) => setRawWeight(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 mb-1 block">عیار طلای ارسالی (مثلاً ۷۵۰، ۷۰۵، ۹۹۵):</label>
                <input
                  type="number"
                  value={rawPurity || ''}
                  onChange={(e) => setRawPurity(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono font-bold"
                />
              </div>
            </div>

            <div className="p-2.5 bg-slate-900/60 rounded-xl border border-slate-800 flex justify-between font-mono text-xs">
              <span className="font-sans text-slate-400">معادل طلای استاندارد ۷۵۰:</span>
              <span className="text-amber-400 font-bold">{eq750Raw.toFixed(3)} گرم</span>
            </div>
          </div>

          {/* Manufacturing Method & Loss Preset */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 text-xs">
            <span className="font-bold text-slate-200 block text-xs border-b border-slate-800 pb-2">
              ۲. شیوه ساخت و درصد مجاز کسر طلا:
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {Object.entries(lossPresets).map(([key, preset]) => (
                <div
                  key={key}
                  onClick={() => setManufacturingType(key)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    manufacturingType === key
                      ? 'bg-amber-500/10 border-amber-500/50 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>{preset.label}</span>
                    <span className="font-mono text-xs">{preset.loss}%</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">{preset.desc}</div>
                </div>
              ))}
            </div>

            {manufacturingType === 'custom' && (
              <div className="pt-2">
                <label className="text-slate-400 mb-1 block">درصد کسر توافقی:</label>
                <input
                  type="number"
                  step="0.1"
                  value={customLossPercent}
                  onChange={(e) => setCustomLossPercent(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
                />
              </div>
            )}
          </div>

          {/* Stones & Actual Result */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3.5 text-xs">
            <span className="font-bold text-slate-200 block text-xs border-b border-slate-800 pb-2">
              ۳. مشخصات نگین و نتیجه تحویل واقعی:
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-400 mb-1 block">وزن سنگ‌ها (قیراط Ct):</label>
                <input
                  type="number"
                  step="0.01"
                  value={caratStoneWeight || ''}
                  onChange={(e) => setCaratStoneWeight(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block font-mono">
                  = {stoneWeightInGrams} گرم
                </span>
              </div>

              <div>
                <label className="text-slate-400 mb-1 block">وزن کل ساخته شده (گرم):</label>
                <input
                  type="number"
                  step="0.001"
                  value={actualFinishedWeight || ''}
                  onChange={(e) => setActualFinishedWeight(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-emerald-400 font-mono font-bold"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  خالص طلا: {actualNetGold.toFixed(3)}g
                </span>
              </div>

              <div>
                <label className="text-slate-400 mb-1 block">اجرت هر گرم ({currencyLabel}):</label>
                <input
                  type="number"
                  value={wageRate || ''}
                  onChange={(e) => setWageRate(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Output: Analysis & Summary (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          {/* Main Results Card */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
            <span className="font-bold text-sm text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <Scale size={18} className="text-amber-400" />
              <span>نتیجه آنالیز و کسری ساخت:</span>
            </span>

            {/* Expected vs Actual */}
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between">
                <span className="font-sans text-slate-400">کسر مجاز استاندارد ({activeLossPercent}%):</span>
                <span className="text-slate-200 font-bold">{expectedLossGrams.toFixed(3)} گرم</span>
              </div>

              <div className="flex justify-between">
                <span className="font-sans text-slate-400">وزن طلای مورد انتظار:</span>
                <span className="text-amber-300 font-bold">{expectedFinishedGold.toFixed(3)} گرم</span>
              </div>

              <div className="flex justify-between border-t border-slate-800/80 pt-2">
                <span className="font-sans text-slate-400">کسر واقعی رخ‌داده:</span>
                <span className="text-rose-400 font-bold">
                  {actualLossGrams.toFixed(3)} گرم ({actualLossPercent}%)
                </span>
              </div>

              {/* Loss Discrepancy Alert */}
              <div className={`p-3 rounded-xl border flex items-start gap-2 ${
                lossDiscrepancy <= 0.05
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}>
                {lossDiscrepancy <= 0.05 ? (
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="font-sans text-xs">
                  {lossDiscrepancy <= 0.05 ? (
                    <span>کسر ساخت در محدوده کاملاً مجاز و استاندارد قرار دارد (بدون کسری مازاد).</span>
                  ) : (
                    <span>
                      انحراف کسر ساخت: <strong className="font-mono">{lossDiscrepancy.toFixed(3)} گرم</strong> مازاد بر درصد مجاز است. (ارزش ریالی مازاد: {formatCurrency(lossDiscrepancy * goldRate18k)} {currencySymbol})
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Total Wage Calculation */}
            <div className="pt-3 border-t border-slate-800 space-y-1.5">
              <span className="text-slate-400 text-xs block">جمع کل اجرت ساخت کارگاه:</span>
              <div className="text-2xl font-black text-amber-300 font-mono">
                {formatCurrency(totalWageAmount)} <span className="text-xs font-sans text-slate-400 font-normal">{currencyLabel}</span>
              </div>
            </div>
          </div>

          {/* Educational Note */}
          <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80 text-[11px] text-slate-400 space-y-1.5">
            <div className="font-bold text-slate-300 flex items-center gap-1.5">
              <Info size={14} className="text-amber-400" />
              <span>نکته زرگری در مورد خاک‌کشی و آبکاری:</span>
            </div>
            <p className="leading-relaxed">
              در ریخته‌گری موم و اره‌کاری طلا، مقداری از گرد طلا در فیلترها و مایع شستشو رسوب می‌کند. در پایان دوره‌های ماهانه یا فصلی، با خاک‌کشی کارگاه (Recovery) بخشی از این کسر بازیابی می‌گردد.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
