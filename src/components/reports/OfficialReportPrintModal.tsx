import React, { useState } from 'react';
import { X, Printer, ShieldCheck, Building2, Calendar, FileText, Phone, MapPin, Sparkles } from 'lucide-react';
import { FinancialSummary } from '../../utils/financialCalculations';
import { StoreSettings } from '../../types';
import { getTodayJalali } from '../../utils/jalaliDate';
import { useCurrency } from '../../utils/currencyHelper';
import { printElementById } from '../../utils/printHelper';
import { numberToPersianWords } from '../../utils/numberToPersianWords';

interface OfficialReportPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  summary: FinancialSummary;
  settings?: StoreSettings;
  goldRate18k: number;
}

export const OfficialReportPrintModal: React.FC<OfficialReportPrintModalProps> = ({
  isOpen,
  onClose,
  summary,
  settings,
  goldRate18k,
}) => {
  const [printLayout, setPrintLayout] = useState<'A4' | 'A5'>('A4');
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  if (!isOpen) return null;

  const todayObj = getTodayJalali();
  const todayDate = typeof todayObj === 'string' ? todayObj : (todayObj?.str || `${todayObj.jy}/${todayObj.jm}/${todayObj.jd}`);
  const safeGoldRate = goldRate18k > 0 ? goldRate18k : 3500000;
  const equityInWords = numberToPersianWords(summary.totalEquityToman || 0);

  const handlePrint = () => {
    printElementById('printable-official-financial-report', {
      pageTitle: 'صورت مالی رسمی و ترازنامه زرگری',
      pageSize: printLayout,
    });
  };

  const storePhone = settings?.phone || settings?.storePhone || '۰۲۱-۵۵۶۲۳۴۹۰';
  const storeAddress = settings?.address || settings?.storeAddress || 'تهران، بازار بزرگ، بازار زرگرها، پلاک ۱۱۰';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print-modal-overlay select-none" dir="rtl">
      <div className="bg-slate-900 text-slate-100 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden border border-slate-700 my-6 flex flex-col max-h-[92vh] print-modal-card">
        {/* Action Header (Hidden on Print) */}
        <div className="p-4 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800 no-print shrink-0">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <FileText size={18} />
            <span>پیش‌نمایش چاپ رسمی صورت مالی و ترازنامه طلا و ریال</span>
          </div>
          <div className="flex items-center gap-3">
            {/* Format Selector */}
            <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl p-0.5 text-xs text-slate-300">
              <button
                type="button"
                onClick={() => setPrintLayout('A4')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${printLayout === 'A4' ? 'bg-amber-500 text-slate-950 font-bold shadow-sm' : 'hover:text-white'}`}
              >
                برگه A4
              </button>
              <button
                type="button"
                onClick={() => setPrintLayout('A5')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${printLayout === 'A5' ? 'bg-amber-500 text-slate-950 font-bold shadow-sm' : 'hover:text-white'}`}
              >
                برگه A5
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
            >
              <Printer size={15} />
              <span>ارسال به چاپگر (Ctrl+P)</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Official Document Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-950/40">
          <div 
            id="printable-official-financial-report"
            className="p-6 sm:p-8 space-y-4 text-slate-900 bg-white font-sans rounded-2xl shadow-xl border border-slate-300 select-text max-w-4xl mx-auto"
          >
            {/* Header */}
            <div className="border-b-2 border-slate-900 pb-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-slate-950 font-black text-2xl border-2 border-slate-900 shadow-sm shrink-0">
                    ح
                  </div>
                  <div>
                    <h1 className="text-xl font-black text-slate-950 tracking-tight flex items-center gap-2">
                      <span>{settings?.storeName || 'طلا و جواهر حاجی‌زاده'}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded font-bold">
                        شناسه صنفی: ۷۸۴۴۵۱
                      </span>
                    </h1>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                      صورت مالی رسمی، ترازنامه ترکیبی طلا و ریال و گزارش تفصیلی دوره
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-slate-600 mt-1">
                      <span className="flex items-center gap-1 font-mono"><Phone size={10} /> {storePhone}</span>
                      <span className="flex items-center gap-1"><MapPin size={10} /> {storeAddress}</span>
                    </div>
                  </div>
                </div>

                <div className="text-left text-xs text-slate-800 space-y-1 font-mono bg-amber-50/80 p-2.5 rounded-xl border-2 border-slate-900 shrink-0">
                  <div className="text-right"><span className="text-slate-600 font-sans">تاریخ گزارش: </span><span className="font-bold">{todayDate}</span></div>
                  <div className="text-right"><span className="text-slate-600 font-sans">مظنه مبنا (۱۸): </span><span className="font-black text-amber-950">{formatCurrency(safeGoldRate)} {currencyLabel}</span></div>
                  <div className="text-right"><span className="text-slate-600 font-sans">وضعیت: </span><span className="font-bold text-emerald-800">تایید نهایی و تراز شده</span></div>
                </div>
              </div>
            </div>

            {/* Section 1: Executive KPI Summary */}
            <div className="grid grid-cols-3 gap-3 text-center avoid-break">
              <div className="p-3 bg-slate-100/80 rounded-xl border border-slate-300">
                <div className="text-[11px] text-slate-600 mb-1 font-medium">جمع کل دارایی‌ها (ریال / طلا)</div>
                <div className="text-sm sm:text-base font-black font-mono text-slate-950">
                  {formatCurrency(summary.totalCurrentAssets)} {currencyLabel}
                </div>
                <div className="text-[10px] text-amber-950 font-black font-mono mt-0.5">
                  {(summary.totalCurrentAssets / safeGoldRate).toFixed(2)} گرم طلای ۷۵۰
                </div>
              </div>

              <div className="p-3 bg-rose-50/70 rounded-xl border border-rose-300">
                <div className="text-[11px] text-rose-800 mb-1 font-medium">جمع کل بدهی‌ها و تعهدات</div>
                <div className="text-sm sm:text-base font-black font-mono text-rose-800">
                  {formatCurrency(summary.totalCurrentLiabilities)} {currencyLabel}
                </div>
                <div className="text-[10px] text-rose-800 font-black font-mono mt-0.5">
                  {(summary.totalCurrentLiabilities / safeGoldRate).toFixed(2)} گرم طلای ۷۵۰
                </div>
              </div>

              <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-300">
                <div className="text-[11px] text-emerald-900 mb-1 font-medium">خالص سرمایه ویژه (Equity)</div>
                <div className="text-sm sm:text-base font-black font-mono text-emerald-900">
                  {formatCurrency(summary.totalEquityToman)} {currencyLabel}
                </div>
                <div className="text-[10px] text-emerald-900 font-black font-mono mt-0.5">
                  {(summary.totalEquityToman / safeGoldRate).toFixed(2)} گرم طلای خالص
                </div>
              </div>
            </div>

            {/* Section 2: Detailed Dual Balance Sheet Table */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-black text-slate-900 flex items-center gap-1.5">
                <Sparkles size={12} className="text-amber-600" />
                <span>جدول تفصیلی ترازنامه و تفکیک سرفصل‌های حسابداری طلا و ریال:</span>
              </div>

              <table className="w-full text-right text-xs border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-200/90 text-slate-900 font-black border-b border-slate-400">
                    <th className="p-2 border border-slate-400">سرفصل حسابداری</th>
                    <th className="p-2 border border-slate-400 text-center w-28">ماهیت</th>
                    <th className="p-2 border border-slate-400 text-center w-36">وزن طلا (گرم ۷۵۰)</th>
                    <th className="p-2 border border-slate-400 text-left w-44">مبلغ ارزش روز ({currencyLabel})</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white border-b border-slate-300">
                    <td className="p-2 border border-slate-300 font-bold text-slate-900">طلای ساخته‌شده ویترین و انبار فروشگاه</td>
                    <td className="p-2 border border-slate-300 text-center text-slate-600">دارایی جاری</td>
                    <td className="p-2 border border-slate-300 text-center font-mono font-bold text-amber-950">{summary.manufacturedGoldWeight.toFixed(2)}</td>
                    <td className="p-2 border border-slate-300 text-left font-mono font-bold text-slate-900">{formatCurrency(Math.round(summary.manufacturedGoldWeight * safeGoldRate))}</td>
                  </tr>
                  <tr className="bg-slate-50/70 border-b border-slate-300">
                    <td className="p-2 border border-slate-300 font-bold text-slate-900">طلای آب‌شده، شمش‌ها و مسکوکات خزانه</td>
                    <td className="p-2 border border-slate-300 text-center text-slate-600">دارایی جاری</td>
                    <td className="p-2 border border-slate-300 text-center font-mono font-bold text-amber-950">{summary.meltedGoldWeight.toFixed(2)}</td>
                    <td className="p-2 border border-slate-300 text-left font-mono font-bold text-slate-900">{formatCurrency(Math.round(summary.meltedGoldWeight * safeGoldRate))}</td>
                  </tr>
                  <tr className="bg-white border-b border-slate-300">
                    <td className="p-2 border border-slate-300 font-bold text-slate-900">موجودی حساب‌های بانکی و پوزها</td>
                    <td className="p-2 border border-slate-300 text-center text-slate-600">دارایی نقد</td>
                    <td className="p-2 border border-slate-300 text-center font-mono text-slate-400">—</td>
                    <td className="p-2 border border-slate-300 text-left font-mono font-bold text-slate-900">{formatCurrency(summary.totalBankBalance)}</td>
                  </tr>
                  <tr className="bg-slate-50/70 border-b border-slate-300">
                    <td className="p-2 border border-slate-300 font-bold text-slate-900">صندوق دخل نقدی مغازه</td>
                    <td className="p-2 border border-slate-300 text-center text-slate-600">دارایی نقد</td>
                    <td className="p-2 border border-slate-300 text-center font-mono text-slate-400">—</td>
                    <td className="p-2 border border-slate-300 text-left font-mono font-bold text-slate-900">{formatCurrency(summary.totalCashBalance)}</td>
                  </tr>
                  <tr className="bg-white border-b border-slate-300">
                    <td className="p-2 border border-slate-300 font-bold text-slate-900">مطالبات نسیه مشتریان و اسناد دریافتنی</td>
                    <td className="p-2 border border-slate-300 text-center text-slate-600">مطالبات</td>
                    <td className="p-2 border border-slate-300 text-center font-mono font-bold text-amber-950">{summary.totalCustomerGoldReceivable750.toFixed(2)}</td>
                    <td className="p-2 border border-slate-300 text-left font-mono font-bold text-slate-900">{formatCurrency(summary.totalReceivablesFromCustomers + summary.totalUndepositedChecks)}</td>
                  </tr>
                  <tr className="bg-rose-50/50 border-b border-slate-300">
                    <td className="p-2 border border-slate-300 font-bold text-rose-900">بدهی‌ها به بنکداران، همکاران و چک‌های پرداختی</td>
                    <td className="p-2 border border-slate-300 text-center text-rose-800">بدهی جاری</td>
                    <td className="p-2 border border-slate-300 text-center font-mono font-black text-rose-800">{summary.totalPartnerGoldPayable750.toFixed(2)}</td>
                    <td className="p-2 border border-slate-300 text-left font-mono font-black text-rose-900">({formatCurrency(summary.totalCurrentLiabilities)})</td>
                  </tr>
                </tbody>
                <tfoot className="bg-amber-50/90 font-bold border-t-2 border-slate-900 text-xs">
                  <tr>
                    <td colSpan={3} className="p-2.5 border border-slate-400 text-slate-950 font-black">
                      خالص ارزش ویژه و حقوق صاحبان سرمایه (حقوق مالکانه):
                    </td>
                    <td className="p-2.5 border border-slate-400 text-left font-mono font-black text-emerald-900 text-sm">
                      {formatCurrency(summary.totalEquityToman)} {currencyLabel}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Persian Words */}
            {equityInWords && (
              <div className="bg-amber-50/90 border border-amber-300 p-2.5 rounded-xl text-xs text-amber-950 font-bold avoid-break flex items-center justify-between">
                <div>
                  <span className="text-slate-600 font-medium">سرمایه ویژه خالص به حروف: </span>
                  <span className="text-amber-950 font-black">{equityInWords} {currencyLabel}</span>
                </div>
                <div className="text-[10px] text-amber-900/80 font-mono">
                  (ترازنامه رسمی پایان دوره)
                </div>
              </div>
            )}

            {/* Section 3: Signatures and Stamping */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t-2 border-slate-900 text-xs text-center avoid-break">
              <div className="border border-slate-300 p-3 rounded-xl bg-slate-50/50 flex flex-col justify-between h-28">
                <div className="font-bold text-slate-800">حسابدار ارشد و کارشناس مالی</div>
                <div className="text-[11px] text-slate-500 font-medium">امضا و تایید تراز مالی</div>
              </div>

              <div className="border border-slate-300 p-3 rounded-xl bg-slate-50/50 flex flex-col justify-between h-28">
                <div className="font-bold text-slate-800">مدیر فروش و خزانه‌داری</div>
                <div className="text-[11px] text-slate-500 font-medium">مهر صندوق زرگری</div>
              </div>

              <div className="border border-slate-300 p-3 rounded-xl bg-slate-50/50 flex flex-col justify-between h-28">
                <div className="font-bold text-slate-800">صاحب امتیاز واحد صنفی</div>
                <div className="text-[11px] text-slate-700 font-bold">علی حاجی‌زاده</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

