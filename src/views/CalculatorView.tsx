import React, { useState } from 'react';
import { 
  Calculator, ArrowRightLeft, Scale, Coins, 
  Sparkles, RefreshCw, Layers, CheckCircle2 
} from 'lucide-react';
import { 
  convertTo750Weight, mazanehTo18kGramPrice, 
  gram18kPriceToMazaneh, gram18kPriceTo24kPrice, 
  calculateCoinIntrinsicValue 
} from '../services/purityService';
import { calculateGoldItemPrice } from '../services/goldCalculatorService';
import { useCurrency } from '../utils/currencyHelper';

interface CalculatorViewProps {
  goldRate18k: number;
}

export const CalculatorView: React.FC<CalculatorViewProps> = ({ goldRate18k }) => {
  const { currencyLabel, currencySymbol, formatCurrency, formatShort, fromToman, toToman } = useCurrency();

  // Tab within calculator
  const [activeTab, setActiveTab] = useState<'item_price' | 'mazaneh' | 'purity' | 'coin_bubble' | 'exchange'>('item_price');

  // Retail Item Calculator States
  const [calcWeight, setCalcWeight] = useState<number>(5.200);
  const [calcPurity, setCalcPurity] = useState<number>(750);
  const [calcRate, setCalcRate] = useState<number>(goldRate18k);
  const [calcMakingFee, setCalcMakingFee] = useState<number>(14);
  const [calcMakingType, setCalcMakingType] = useState<'percent' | 'fixed_rial'>('percent');
  const [calcProfit, setCalcProfit] = useState<number>(7);
  const [calcTax, setCalcTax] = useState<number>(10);
  const [calcDiscount, setCalcDiscount] = useState<number>(0);

  // Mazaneh Conversion States
  const [inputMazaneh, setInputMazaneh] = useState<number>(() => Math.round((goldRate18k || 19040000) * 4.331802));
  const [input18kGram, setInput18kGram] = useState<number>(goldRate18k || 19040000);

  // Sync with live gold rate if updated
  React.useEffect(() => {
    if (goldRate18k && goldRate18k > 0) {
      setCalcRate(goldRate18k);
      setInput18kGram(goldRate18k);
      setInputMazaneh(Math.round(goldRate18k * 4.331802));
    }
  }, [goldRate18k]);

  // Purity conversion
  const [purityWeight, setPurityWeight] = useState<number>(10.000);
  const [purityFrom, setPurityFrom] = useState<number>(740);

  // Coin Bubble
  const [selectedCoin, setSelectedCoin] = useState<'emami' | 'half' | 'quarter' | 'gram'>('emami');
  const [marketCoinPrice, setMarketCoinPrice] = useState<number>(54200000);

  // Exchange Simulator
  const [newGoldWeight, setNewGoldWeight] = useState<number>(8.500);
  const [newGoldFee, setNewGoldFee] = useState<number>(12);
  const [oldGoldWeight, setOldGoldWeight] = useState<number>(6.200);
  const [oldGoldPurity, setOldGoldPurity] = useState<number>(745);

  // Run calculations
  const retailResult = calculateGoldItemPrice({
    netGoldWeight: calcWeight,
    purity: calcPurity,
    goldRate18k: calcRate,
    makingFee: calcMakingFee,
    makingFeeType: calcMakingType,
    profitPercent: calcProfit,
    taxPercent: calcTax,
    discount: calcDiscount,
  });

  const convertedGramFromMazaneh = mazanehTo18kGramPrice(inputMazaneh);
  const convertedMazanehFromGram = gram18kPriceToMazaneh(input18kGram);
  const converted24k = gram18kPriceTo24kPrice(calcRate);

  const converted750Weight = convertTo750Weight(purityWeight, purityFrom);

  const coinAnalysis = calculateCoinIntrinsicValue(selectedCoin, calcRate);
  const coinBubble = Math.max(0, marketCoinPrice - coinAnalysis.intrinsicValue);
  const coinBubblePercent = marketCoinPrice > 0 ? ((coinBubble / marketCoinPrice) * 100).toFixed(1) : '0';

  // Exchange calculations
  const newGoldCalc = calculateGoldItemPrice({
    netGoldWeight: newGoldWeight,
    purity: 750,
    goldRate18k: calcRate,
    makingFee: newGoldFee,
    makingFeeType: 'percent',
    profitPercent: 7,
    taxPercent: 10,
    discount: 0,
  });
  const oldGold750 = convertTo750Weight(oldGoldWeight, oldGoldPurity);
  const oldGoldValue = Math.round(oldGold750 * calcRate);
  const exchangePayableDifference = Math.max(0, newGoldCalc.finalPrice - oldGoldValue);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 mb-1">
          <Calculator className="text-amber-400" size={20} />
          <span>ماشین‌حساب زرگری</span>
        </h2>

        {/* Sub Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-800 text-xs">
          {[
            { id: 'item_price', label: 'محاسبه قیمت فروش قطعه طلا', icon: Sparkles },
            { id: 'exchange', label: 'مابه‌التفاوت تعویض طلا', icon: ArrowRightLeft },
            { id: 'mazaneh', label: 'تبدیل مظنه ⇄ هر گرم', icon: RefreshCw },
            { id: 'purity', label: 'تبدیل عیار به استاندارد ۷۵۰', icon: Scale },
            { id: 'coin_bubble', label: 'محاسبه ارزش ذاتی و حباب سکه', icon: Coins },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold transition-all ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Item Price Calculator */}
      {activeTab === 'item_price' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Inputs (6 cols) */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              پارامترهای ورودی قطعه طلا
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">وزن خالص طلا (گرم):</label>
                <input
                  type="number"
                  step="0.001"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">عیار قطعه:</label>
                <input
                  type="number"
                  value={calcPurity}
                  onChange={(e) => setCalcPurity(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">نرخ هر گرم ۱۸ عیار ({currencyLabel}):</label>
                <input
                  type="number"
                  value={calcRate}
                  onChange={(e) => setCalcRate(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">اجرت ساخت ({calcMakingType === 'percent' ? 'درصد' : currencyLabel}):</label>
                <div className="flex gap-1">
                  <input
                    type="number"
                    value={calcMakingFee}
                    onChange={(e) => setCalcMakingFee(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                  />
                  <button
                    onClick={() => setCalcMakingType(t => t === 'percent' ? 'fixed_rial' : 'percent')}
                    className="px-2 bg-slate-800 text-slate-300 rounded-xl text-[10px]"
                  >
                    {calcMakingType === 'percent' ? '%' : currencySymbol}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">سود فروشنده (%):</label>
                <input
                  type="number"
                  value={calcProfit}
                  onChange={(e) => setCalcProfit(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">مالیات ارزش افزوده (%):</label>
                <input
                  type="number"
                  value={calcTax}
                  onChange={(e) => setCalcTax(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">تخفیف ({currencyLabel}):</label>
                <input
                  type="number"
                  value={calcDiscount || ''}
                  onChange={(e) => setCalcDiscount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
            </div>
          </div>

          {/* Results Breakdown (6 cols) */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                تفکیک دقیق بهای تمام‌شده و مالیات
              </h3>

              <div className="space-y-2.5 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="font-sans text-slate-400">ارزش طلای خام:</span>
                  <span className="text-slate-200 font-bold">{formatCurrency(retailResult.goldBasePrice)} {currencySymbol}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-400">مبلغ اجرت ساخت:</span>
                  <span className="text-slate-200 font-bold">{formatCurrency(retailResult.makingFeeAmount)} {currencySymbol}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-400">سود فروشنده ({calcProfit}٪):</span>
                  <span className="text-slate-200 font-bold">{formatCurrency(retailResult.profitAmount)} {currencySymbol}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span className="font-sans">مالیات بر ارزش افزوده ({calcTax}٪ اجرت + سود):</span>
                  <span className="text-slate-300">{formatCurrency(retailResult.taxAmount)} {currencySymbol}</span>
                </div>
                {retailResult.discount > 0 && (
                  <div className="flex justify-between text-rose-400">
                    <span className="font-sans">تخفیف:</span>
                    <span>({formatCurrency(retailResult.discount)}-) {currencySymbol}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-amber-300 pt-3 border-t border-slate-800">
                  <span className="font-sans text-amber-400">مبلغ کل پرداختی مشتری:</span>
                  <span className="text-lg">{formatCurrency(retailResult.finalPrice)} {currencyLabel}</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs flex justify-between items-center text-amber-300">
              <span>قیمت تمام‌شده هر گرم برای مشتری:</span>
              <span className="font-mono font-bold text-sm">{formatCurrency(retailResult.pricePerGramFinal)} {currencySymbol}/گرم</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Exchange Simulator */}
      {activeTab === 'exchange' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-amber-400">۱. طلای نو انتخابی</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">وزن نو (گرم):</label>
                <input
                  type="number"
                  step="0.001"
                  value={newGoldWeight}
                  onChange={(e) => setNewGoldWeight(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">اجرت ساخت (%):</label>
                <input
                  type="number"
                  value={newGoldFee}
                  onChange={(e) => setNewGoldFee(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
            </div>

            <h3 className="text-xs font-bold text-emerald-400 pt-3 border-t border-slate-800">۲. طلای کهنه تحویلی مشتری</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">وزن طلای کهنه (گرم):</label>
                <input
                  type="number"
                  step="0.001"
                  value={oldGoldWeight}
                  onChange={(e) => setOldGoldWeight(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">عیار سنجیده شده:</label>
                <input
                  type="number"
                  value={oldGoldPurity}
                  onChange={(e) => setOldGoldPurity(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-300">نتیجه و مابه‌التفاوت تعویض</h3>
            <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono">
              <div className="flex justify-between">
                <span className="font-sans text-slate-400">قیمت فروش طلای نو:</span>
                <span className="text-slate-200 font-bold">{formatCurrency(newGoldCalc.finalPrice)} {currencySymbol}</span>
              </div>
              <div className="flex justify-between text-emerald-400">
                <span className="font-sans">ارزش طلای کهنه ({(oldGold750 || 0).toFixed(3)}g عیار ۷۵۰):</span>
                <span className="font-bold">({formatCurrency(oldGoldValue)}-) {currencySymbol}</span>
              </div>
              <div className="flex justify-between text-amber-300 font-black text-sm pt-3 border-t border-slate-800">
                <span className="font-sans text-amber-400">مابه‌التفاوت نقدی دریافتی از مشتری:</span>
                <span className="text-lg">{formatCurrency(exchangePayableDifference)} {currencyLabel}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Mazaneh Conversion */}
      {activeTab === 'mazaneh' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-amber-400">تبدیل مظنه به هر گرم طلای ۱۸ عیار (۷۵۰)</h3>
            <p className="text-xs text-slate-400">یک مثقال طلای ۱۷ عیار (۷۰۵) معادل ۴.۶۰۸۳ گرم است.</p>
            <input
              type="number"
              value={inputMazaneh}
              onChange={(e) => setInputMazaneh(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 font-mono text-slate-200 text-base"
            />
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs flex justify-between items-center">
              <span className="text-slate-400">قیمت هر گرم ۱۸ عیار:</span>
              <span className="text-lg font-black font-mono text-emerald-400">
                {formatCurrency(convertedGramFromMazaneh)} {currencyLabel}
              </span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-amber-400">تبدیل قیمت هر گرم ۱۸ به مظنه مثقال</h3>
            <p className="text-xs text-slate-400">محاسبه بر پایه ضریب رسمی ۴.۳۳۱۸ بازار تهران</p>
            <input
              type="number"
              value={input18kGram}
              onChange={(e) => setInput18kGram(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 font-mono text-slate-200 text-base"
            />
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs flex justify-between items-center">
              <span className="text-slate-400">مظنه بازار:</span>
              <span className="text-lg font-black font-mono text-amber-300">
                {formatCurrency(convertedMazanehFromGram)} {currencyLabel}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Purity Conversion */}
      {activeTab === 'purity' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-xl mx-auto space-y-4">
          <h3 className="text-xs font-bold text-amber-400">تبدیل عیار متفرقه به وزن استاندارد عیار ۷۵۰</h3>
          <p className="text-xs text-slate-400">فرمول رسمی اتحادیه: (وزن * عیار) / ۷۵۰</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-slate-400 mb-1 block">وزن طلا (گرم):</label>
              <input
                type="number"
                step="0.001"
                value={purityWeight}
                onChange={(e) => setPurityWeight(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 mb-1 block">عیار سنجیده شده (مثلا ۷۴۰):</label>
              <input
                type="number"
                value={purityFrom}
                onChange={(e) => setPurityFrom(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
              />
            </div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs flex justify-between items-center">
            <span className="text-slate-400">وزن معادل طلای ۱۸ عیار (۷۵۰):</span>
            <span className="text-xl font-black font-mono text-amber-400">
              {(converted750Weight || 0).toFixed(4)} گرم
            </span>
          </div>
        </div>
      )}

      {/* 5. Coin Bubble */}
      {activeTab === 'coin_bubble' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 max-w-xl mx-auto space-y-4">
          <h3 className="text-xs font-bold text-amber-400">محاسبه ارزش ذاتی طلا و حباب مسکوکات</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-slate-400 mb-1 block">نوع سکه:</label>
              <select
                value={selectedCoin}
                onChange={(e) => setSelectedCoin(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs"
              >
                <option value="emami">سکه تمام امامی (۸.۱۳۳g - ۹۰۰)</option>
                <option value="half">نیم سکه (۴.۰۶۶g - ۹۰۰)</option>
                <option value="quarter">ربع سکه (۲.۰۳۳g - ۹۰۰)</option>
                <option value="gram">سکه گرمی (۱.۰۱g - ۹۰۰)</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] text-slate-400 mb-1 block">قیمت معاملاتی بازار ({currencyLabel}):</label>
              <input
                type="number"
                value={marketCoinPrice}
                onChange={(e) => setMarketCoinPrice(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
              />
            </div>
          </div>

          <div className="space-y-2 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono">
            <div className="flex justify-between">
              <span className="font-sans text-slate-400">ارزش طلای خام سکه:</span>
              <span className="text-slate-200 font-bold">{formatCurrency(coinAnalysis.intrinsicValue)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between text-rose-400">
              <span className="font-sans">مبلغ حباب قیمتی:</span>
              <span className="font-bold">{formatCurrency(coinBubble)} {currencySymbol}</span>
            </div>
            <div className="flex justify-between text-amber-300 pt-2 border-t border-slate-800">
              <span className="font-sans">درصد حباب از کل قیمت:</span>
              <span className="font-black text-sm">{coinBubblePercent}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
