import React, { useState } from 'react';
import { Printer, X, CreditCard, ShieldCheck, AlertTriangle, Phone, MapPin, Sparkles } from 'lucide-react';
import { DebtItem, AppSettings } from '../types';
import { useCurrency } from '../utils/currencyHelper';
import { printElementById } from '../utils/printHelper';
import { numberToPersianWords } from '../utils/numberToPersianWords';

interface DebtPrintModalProps {
  debt: DebtItem;
  settings?: AppSettings;
  onClose: () => void;
}

export const DebtPrintModal: React.FC<DebtPrintModalProps> = ({
  debt,
  settings,
  onClose,
}) => {
  const [printLayout, setPrintLayout] = useState<'A4' | 'A5'>('A4');
  const { currencyLabel, currencySymbol, formatCurrency } = useCurrency();

  const handlePrint = () => {
    printElementById('printable-debt-receipt', {
      pageTitle: `سند رسمی تعهد پرداخت و نسیه - ${debt.contactName}`,
      pageSize: printLayout,
    });
  };

  const isCustomerDebt = debt.type === 'customer_debt';
  const storePhone = settings?.phone || settings?.storePhone || '۰۲۱-۵۵۶۲۳۴۹۰';
  const storeAddress = settings?.address || settings?.storeAddress || 'تهران، بازار بزرگ، بازار زرگرها، پلاک ۱۱۰';
  const remainingAmount = Math.max(0, debt.amountToman - (debt.settledAmountToman || 0));
  const remainingInWords = numberToPersianWords(remainingAmount);

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto print-modal-overlay select-none">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh] print-modal-card">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 bg-slate-950 border-b border-slate-800 shrink-0 no-print">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <CreditCard size={18} />
            <span>چاپ سند رسمی نسیه، تعهدنامه و مانده‌حساب طلا</span>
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
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
            >
              <Printer size={15} />
              <span>چاپ تعهدنامه (Ctrl+P)</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-950/40">
          <div 
            id="printable-debt-receipt"
            className="bg-white text-slate-900 p-6 sm:p-8 rounded-2xl shadow-xl max-w-3xl mx-auto border border-slate-300 font-sans text-right select-text"
            dir="rtl"
          >
            {/* Top Official Header */}
            <div className="border-b-2 border-slate-900 pb-3 mb-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-slate-950 font-black text-2xl border-2 border-slate-900 shadow-sm shrink-0">
                    ح
                  </div>
                  <div>
                    <h1 className="text-xl font-black text-slate-950 tracking-tight flex items-center gap-2">
                      <span>{settings?.storeName || 'طلا و جواهر حاجی‌زاده'}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded font-bold">
                        پروانه کسب: ۷۸۴۴۵۱
                      </span>
                    </h1>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                      سند رسمی تعهد پرداخت نسیه و مانده‌حساب قطعی طلا و ریال
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-slate-600 mt-1">
                      <span className="flex items-center gap-1 font-mono"><Phone size={10} /> {storePhone}</span>
                      <span className="flex items-center gap-1"><MapPin size={10} /> {storeAddress}</span>
                    </div>
                  </div>
                </div>

                <div className="text-left font-mono shrink-0">
                  <div className="border-2 border-slate-900 bg-amber-50/80 px-3 py-1 rounded-xl text-right mb-1">
                    <div className="text-[10px] font-bold text-slate-600">شماره پرونده / سند:</div>
                    <div className="text-base font-black text-amber-950 tracking-wide">#{debt.debtNumber}</div>
                  </div>
                  <div className="text-[11px] text-slate-700 text-right space-y-0.5">
                    <div><span className="text-slate-500 font-sans">تاریخ ثبت: </span><span className="font-bold text-slate-950">{debt.registrationDate}</span></div>
                    <div><span className="text-slate-500 font-sans">موعد سررسید: </span><span className="font-black text-rose-800">{debt.dueDate}</span></div>
                  </div>
                </div>
              </div>

              {/* Parties Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 bg-slate-100/90 p-2.5 rounded-xl border border-slate-300 text-xs">
                <div>
                  <span className="text-slate-500">طرف‌حساب (مشتری / متعهد پرداخت):</span>
                  <div className="font-bold text-slate-950 text-sm mt-0.5">{debt.contactName}</div>
                  <div className="text-slate-600 font-mono text-[11px] mt-0.5">شماره تماس: {debt.contactPhone || 'ثبت نشده'}</div>
                </div>
                <div className="sm:text-left">
                  <span className="text-slate-500">نوع سند و وضعیت حساب:</span>
                  <div className="font-black text-amber-950 mt-0.5">
                    {isCustomerDebt ? 'مطالبه فروشگاه از مشتری (نسیه فروش طلا)' : 'بدهی فروشگاه به همکار / کارگاه'}
                  </div>
                  <div className="text-slate-600 text-[11px] mt-0.5">
                    مظنه مبنا: <span className="font-mono font-bold">{formatCurrency(debt.goldRateAtRegistration || 0)}</span> {currencyLabel}
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Amounts Table */}
            <div className="mb-3">
              <div className="text-[11px] font-black text-slate-900 mb-1 flex items-center gap-1.5">
                <Sparkles size={12} className="text-amber-600" />
                <span>شرح معامله و مانده مطالبات:</span>
              </div>
              <table className="w-full text-xs text-right border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-200/90 text-slate-900 border-b border-slate-400 font-black">
                    <th className="p-2 border border-slate-400">شرح بدهی و موضوع معامله</th>
                    <th className="p-2 border border-slate-400 text-center w-36">مانده معادل طلا (۷۵۰)</th>
                    <th className="p-2 border border-slate-400 text-left w-32">مبلغ کل ({currencyLabel})</th>
                    <th className="p-2 border border-slate-400 text-left w-28">وصول‌شده</th>
                    <th className="p-2 border border-slate-400 text-left w-36">مانده بدهی قطعی</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white border-b border-slate-300">
                    <td className="p-2.5 border border-slate-300">
                      <div className="font-bold text-slate-950">{debt.description}</div>
                      {debt.collateralDescription && (
                        <div className="text-[10px] text-slate-600 mt-1 font-sans">
                          <strong>وثیقه و تضامین دریافتی:</strong> {debt.collateralDescription}
                        </div>
                      )}
                    </td>
                    <td className="p-2.5 border border-slate-300 text-center font-mono font-black text-amber-950 text-sm">
                      {debt.goldWeight750 > 0 ? `${debt.goldWeight750.toFixed(3)} گرم` : '—'}
                    </td>
                    <td className="p-2.5 border border-slate-300 text-left font-mono font-bold text-slate-800">
                      {formatCurrency(debt.amountToman)}
                    </td>
                    <td className="p-2.5 border border-slate-300 text-left font-mono text-emerald-800 font-bold">
                      {formatCurrency(debt.settledAmountToman || 0)}
                    </td>
                    <td className="p-2.5 border border-slate-300 text-left font-mono font-black text-rose-800 text-base">
                      {formatCurrency(remainingAmount)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Persian Words */}
            {remainingInWords && (
              <div className="bg-amber-50/90 border border-amber-300 p-2.5 rounded-xl text-xs text-amber-950 font-bold mb-3 avoid-break flex items-center justify-between">
                <div>
                  <span className="text-slate-600 font-medium">مبلغ مانده بدهی به حروف: </span>
                  <span className="text-amber-950 font-black">{remainingInWords} {currencyLabel}</span>
                </div>
                <div className="text-[10px] text-amber-900/80 font-mono">
                  (سررسید قطعی: {debt.dueDate})
                </div>
              </div>
            )}

            {/* Legal Promissory Note Text */}
            <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-300 text-[11px] text-slate-700 leading-relaxed mb-4 avoid-break">
              <strong className="text-slate-950">متن تعهدنامه و اقرار مدیون:</strong> اینجانب <strong className="text-slate-950">{debt.contactName}</strong> متعهد و ملتزم می‌گردم مبلغ / وزن طلای فوق‌الذکر را حداکثر تا موعد سررسید <strong className="text-rose-800 font-black">{debt.dueDate}</strong> به صورت نقدی یا تسویه فیزیکی طلا به طلافروشی حاجی‌زاده تادیه نمایم. در صورت استنکاف یا تاخیر در پرداخت، حق هرگونه پیگیری قانونی و محاسبه به نرخ روز مظنه طلا در زمان وصول برای طلبکار محفوظ است.
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-4 text-center text-xs pt-3 border-t-2 border-slate-900 avoid-break">
              <div className="border border-slate-300 p-3 rounded-xl bg-slate-50/50 flex flex-col justify-between h-28">
                <div className="font-bold text-slate-700">مهر و امضای طلافروشی حاجی‌زاده</div>
                <div className="text-[10px] text-slate-500">بستانکار / صادرکننده سند</div>
              </div>
              <div className="border border-slate-300 p-3 rounded-xl bg-slate-50/50 flex flex-col justify-between h-28">
                <div className="font-bold text-slate-700">امضا و اثر انگشت متعهد (بدهکار)</div>
                <div className="text-[10px] text-slate-500">{debt.contactName}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

