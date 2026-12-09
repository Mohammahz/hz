import React, { useState } from 'react';
import { 
  Building2, ShieldCheck, CheckCircle2, AlertCircle, FileText, 
  Calculator, HelpCircle, ExternalLink, Key, Hash, Send 
} from 'lucide-react';
import { StoreSettings } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';

interface TaxpayerSettingsTabProps {
  settings: StoreSettings;
  taxpayerMemoryId: string;
  setTaxpayerMemoryId: (id: string) => void;
  taxpayerServiceProvider: string;
  setTaxpayerServiceProvider: (provider: string) => void;
  taxExemptBaseGold: boolean;
  setTaxExemptBaseGold: (exempt: boolean) => void;
  nationalTaxId: string;
  setNationalTaxId: (id: string) => void;
  storeEconomicCode: string;
  setStoreEconomicCode: (code: string) => void;
  storePostalCode: string;
  setStorePostalCode: (code: string) => void;
  defaultTaxPercent: number;
  setDefaultTaxPercent: (tax: number) => void;
  defaultProfitPercent: number;
  goldCalculationFormula: 'standard_tax_on_wage_profit' | 'traditional_wholesale';
  setGoldCalculationFormula: (f: 'standard_tax_on_wage_profit' | 'traditional_wholesale') => void;
}

export const TaxpayerSettingsTab: React.FC<TaxpayerSettingsTabProps> = ({
  settings,
  taxpayerMemoryId,
  setTaxpayerMemoryId,
  taxpayerServiceProvider,
  setTaxpayerServiceProvider,
  taxExemptBaseGold,
  setTaxExemptBaseGold,
  nationalTaxId,
  setNationalTaxId,
  storeEconomicCode,
  setStoreEconomicCode,
  storePostalCode,
  setStorePostalCode,
  defaultTaxPercent,
  setDefaultTaxPercent,
  defaultProfitPercent,
  goldCalculationFormula,
  setGoldCalculationFormula
}) => {
  const { formatCurrency, currencySymbol } = useCurrency();

  // Test Calculator State
  const [calcWeight, setCalcWeight] = useState<number>(10.0);
  const [calcGramPrice, setCalcGramPrice] = useState<number>(4850000);
  const [calcWagePercent, setCalcWagePercent] = useState<number>(15);

  // Calculation Breakdown
  const rawGoldAmount = calcWeight * calcGramPrice;
  const wageAmount = (rawGoldAmount * calcWagePercent) / 100;
  const profitAmount = ((rawGoldAmount + wageAmount) * defaultProfitPercent) / 100;
  
  // Under Iran's 1400 Gold VAT Law, base gold is 0% tax, VAT is strictly on (Wage + Profit)
  const taxableBase = taxExemptBaseGold ? (wageAmount + profitAmount) : (rawGoldAmount + wageAmount + profitAmount);
  const vatAmount = (taxableBase * defaultTaxPercent) / 100;
  const finalTotalAmount = rawGoldAmount + wageAmount + profitAmount + vatAmount;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 text-xs select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5 text-slate-100 font-bold text-sm">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Building2 size={18} />
          </div>
          <div>
            <h3>تنظیمات سامانه جامع مودیان و قوانین مالیاتی صنف طلا</h3>
            <p className="text-[11px] text-slate-400 font-normal">
              پیکربندی شناسه یکتای حافظه مالیاتی، معافیت اصل طلا (قانون ۱۴۰۰) و ارسال صورتحساب الکترونیکی
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 rounded-xl text-[11px] font-bold self-start sm:self-auto">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>منطبق با بخشنامه رسمی سازمان امور مالیاتی</span>
        </div>
      </div>

      {/* Legal Banner about Gold VAT Law */}
      <div className="bg-gradient-to-r from-amber-950/30 via-slate-900 to-slate-900 border border-amber-500/30 p-4 rounded-xl space-y-2">
        <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
          <FileText size={16} className="text-amber-400" />
          <h4>قانون دائمی مالیات بر ارزش افزوده صنف طلا و جواهر (مصوب دی‌ماه ۱۴۰۰)</h4>
        </div>
        <p className="text-slate-300 text-[11px] leading-relaxed">
          مطابق بند (ب) ماده (۲۶) قانون مالیات بر ارزش افزوده، <strong>اصل طلا، پلاتین و پلاتین به کار رفته در مصنوعات از پرداخت مالیات بر ارزش افزوده معاف است</strong> و نرخ مالیات بر ارزش افزوده (۱۰٪) صرفاً به مجموع <strong>«اجرت ساخت، حق‌العمل و سود فروشنده»</strong> تعلق می‌گیرد.
        </p>
      </div>

      {/* Taxpayer Config Form */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Memory ID */}
        <div className="space-y-1.5">
          <label className="text-slate-300 font-bold flex items-center gap-1">
            <Key size={13} className="text-amber-400" />
            <span>شناسه یکتای حافظه مالیاتی:</span>
          </label>
          <input
            type="text"
            maxLength={6}
            value={taxpayerMemoryId}
            onChange={(e) => setTaxpayerMemoryId(e.target.value.toUpperCase())}
            placeholder="مثلاً: A189F2"
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-amber-400 font-mono font-bold text-sm tracking-widest uppercase outline-none"
          />
          <span className="text-[10px] text-slate-500 block">
            کد ۶ کاراکتری اخذ شده از کارپوشه سازمان مالیاتی (my.tax.gov.ir)
          </span>
        </div>

        {/* TSP Provider */}
        <div className="space-y-1.5">
          <label className="text-slate-300 font-bold flex items-center gap-1">
            <Building2 size={13} className="text-amber-400" />
            <span>روش اتصال و شرکت معتمد (TSP):</span>
          </label>
          <select
            value={taxpayerServiceProvider}
            onChange={(e) => setTaxpayerServiceProvider(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-slate-200 text-xs font-bold outline-none cursor-pointer"
          >
            <option value="direct">ارسال مستقیم (کلید اختصاصی مودی)</option>
            <option value="motamed_aval">شرکت معتمد اول (داده‌پردازی سداد)</option>
            <option value="dadeh_pardaz">شرکت معتمد داده‌پرداز پایا</option>
            <option value="irankish">شرکت معتمد ایران کیش</option>
          </select>
          <span className="text-[10px] text-slate-500 block">
            انتخاب درگاه ارتباطی جهت استعلام و صدور فاکتور الکترونیک
          </span>
        </div>

        {/* Postal Code */}
        <div className="space-y-1.5">
          <label className="text-slate-300 font-bold flex items-center gap-1">
            <Hash size={13} className="text-amber-400" />
            <span>کد پستی ۱۰ رقمی طلافروشی:</span>
          </label>
          <input
            type="text"
            maxLength={10}
            value={storePostalCode}
            onChange={(e) => setStorePostalCode(e.target.value)}
            placeholder="مثلاً: ۱۱۶۷۸۳۴۵۲۱"
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-slate-200 font-mono text-xs outline-none"
          />
          <span className="text-[10px] text-slate-500 block">
            کد پستی محل استقرار گالری منطبق با سامانه ثبت پروانه کسب
          </span>
        </div>

        {/* National Tax ID */}
        <div className="space-y-1.5">
          <label className="text-slate-300 font-bold block">شماره اقتصادی / کد رهگیری مالیاتی:</label>
          <input
            type="text"
            value={nationalTaxId}
            onChange={(e) => setNationalTaxId(e.target.value)}
            placeholder="۱۰۱۰۳۸۴۷۵۹۲"
            className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-slate-200 font-mono text-xs outline-none"
          />
        </div>

        {/* VAT Rate */}
        <div className="space-y-1.5">
          <label className="text-slate-300 font-bold block">درصد مصوب مالیات ارزش افزوده:</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.5"
              min="0"
              max="20"
              value={defaultTaxPercent}
              onChange={(e) => setDefaultTaxPercent(parseFloat(e.target.value) || 0)}
              className="w-24 bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-amber-400 font-mono font-bold text-center text-sm outline-none"
            />
            <span className="text-slate-400">درصد (قانون جاری: ۱۰٪)</span>
          </div>
        </div>

        {/* Raw Gold Exemption Toggle */}
        <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl flex items-center justify-between">
          <div>
            <div className="font-bold text-slate-200">معافیت اصل طلا از ارزش افزوده:</div>
            <div className="text-[10px] text-slate-400 mt-0.5">محاسبه مالیات صرفاً بر اجرت و سود</div>
          </div>
          <input
            type="checkbox"
            checked={taxExemptBaseGold}
            onChange={(e) => setTaxExemptBaseGold(e.target.checked)}
            className="accent-amber-500 w-5 h-5 rounded cursor-pointer"
          />
        </div>
      </div>

      {/* Live Interactive Tax Calculator */}
      <div className="border-t border-slate-800 pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-200 font-bold text-xs">
            <Calculator size={16} className="text-amber-400" />
            <h4>ماشین حساب تست صحت محاسبه مالیات و فاکتور رسمی طلا</h4>
          </div>
          <span className="text-[11px] text-slate-400">مقادیر را تغییر دهید تا تفکیک مالیاتی را ملاحظه فرمایید</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <div>
            <label className="text-[11px] text-slate-400 mb-1 block">وزن طلا (گرم):</label>
            <input
              type="number"
              step="0.1"
              value={calcWeight}
              onChange={(e) => setCalcWeight(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-amber-400 font-mono font-bold text-xs text-center"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-400 mb-1 block">نرخ ۱ گرم طلای ۱۸ عیار ({currencySymbol}):</label>
            <input
              type="number"
              step="10000"
              value={calcGramPrice}
              onChange={(e) => setCalcGramPrice(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-amber-400 font-mono font-bold text-xs text-center"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-400 mb-1 block">درصد اجرت ساخت (%):</label>
            <input
              type="number"
              step="1"
              value={calcWagePercent}
              onChange={(e) => setCalcWagePercent(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-amber-400 font-mono font-bold text-xs text-center"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-400 mb-1 block">سود فروشگاه (% مصوب):</label>
            <input
              type="text"
              readOnly
              value={`${defaultProfitPercent} درصد`}
              className="w-full bg-slate-900/60 border border-slate-800 rounded-lg p-2 text-slate-400 font-mono text-xs text-center"
            />
          </div>
        </div>

        {/* Detailed Breakdown Card */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl">
            <div className="text-[10px] text-slate-400">اصل طلای خام (معاف)</div>
            <div className="font-mono font-bold text-slate-200 mt-1">{formatCurrency(rawGoldAmount)} {currencySymbol}</div>
          </div>
          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl">
            <div className="text-[10px] text-slate-400">اجرت ساخت ({calcWagePercent}٪)</div>
            <div className="font-mono font-bold text-amber-300 mt-1">{formatCurrency(wageAmount)} {currencySymbol}</div>
          </div>
          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl">
            <div className="text-[10px] text-slate-400">سود مصوب ({defaultProfitPercent}٪)</div>
            <div className="font-mono font-bold text-amber-300 mt-1">{formatCurrency(profitAmount)} {currencySymbol}</div>
          </div>
          <div className="p-2.5 bg-blue-950/40 border border-blue-800/60 rounded-xl">
            <div className="text-[10px] text-blue-300 font-bold">مالیات ۱۰٪ (فقط اجرت+سود)</div>
            <div className="font-mono font-bold text-blue-200 mt-1">{formatCurrency(vatAmount)} {currencySymbol}</div>
          </div>
          <div className="p-2.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl col-span-2 sm:col-span-1">
            <div className="text-[10px] text-emerald-300 font-bold">قیمت کل نهایی</div>
            <div className="font-mono font-black text-emerald-400 mt-1">{formatCurrency(finalTotalAmount)} {currencySymbol}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
