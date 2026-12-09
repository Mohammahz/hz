import React, { useState } from 'react';
import { Printer, X, ShieldCheck, CheckCircle2, QrCode, Phone, MapPin, Sparkles } from 'lucide-react';
import { PurchaseInvoice, AppSettings } from '../types';
import { useCurrency } from '../utils/currencyHelper';
import { printElementById } from '../utils/printHelper';
import { numberToPersianWords } from '../utils/numberToPersianWords';

interface PurchaseInvoicePrintModalProps {
  invoice: PurchaseInvoice;
  settings?: AppSettings;
  onClose: () => void;
}

export const PurchaseInvoicePrintModal: React.FC<PurchaseInvoicePrintModalProps> = ({
  invoice,
  settings,
  onClose,
}) => {
  const [printLayout, setPrintLayout] = useState<'A4' | 'A5' | 'thermal'>('A4');
  const { currencyLabel, currencySymbol, formatCurrency } = useCurrency();

  const handlePrint = () => {
    printElementById('printable-purchase-invoice', {
      pageTitle: `فاکتور رسمی خرید طلا و مسکوکات #${invoice.invoiceNumber}`,
      pageSize: printLayout,
    });
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'melted': return 'طلای آب‌شده';
      case 'manufactured': return 'طلای ساخته‌شده';
      case 'scrap': return 'طلای دست‌دوم / متفرقه';
      case 'currency': return 'ارز';
      case 'gemstone': return 'سنگ و جواهر';
      case 'bullion': return 'شمش طلا';
      case 'coin': return 'سکه و مسکوکات';
      case 'silver': return 'نقره';
      default: return 'طلا و مسکوکات';
    }
  };

  const storePhone = settings?.phone || settings?.storePhone || '۰۲۱-۵۵۶۲۳۴۹۰';
  const storeAddress = settings?.address || settings?.storeAddress || 'بازار بزرگ تهران، بازار زرگرها، پلاک ۱۱۰';
  const amountInWords = numberToPersianWords(invoice.totalAmount || 0);

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto print-modal-overlay select-none">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh] print-modal-card">
        {/* Modal Header Toolbar */}
        <div className="flex items-center justify-between p-4 bg-slate-950 border-b border-slate-800 shrink-0 no-print">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Printer size={18} />
            <span>چاپ فاکتور رسمی خرید طلا و مسکوکات #{invoice.invoiceNumber}</span>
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
              <button
                type="button"
                onClick={() => setPrintLayout('thermal')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${printLayout === 'thermal' ? 'bg-amber-500 text-slate-950 font-bold shadow-sm' : 'hover:text-white'}`}
              >
                فیش حرارتی (80mm)
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
            >
              <Printer size={15} />
              <span>چاپ سند خرید (Ctrl+P)</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Content Container */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-950/40">
          <div 
            id="printable-purchase-invoice"
            className={`bg-white text-slate-900 p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-300 font-sans text-right select-text ${
              printLayout === 'thermal' ? 'max-w-[85mm] mx-auto text-xs p-3' : 'max-w-4xl mx-auto'
            }`}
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
                      سند و فاکتور رسمی خرید و تحویل طلا، مسکوکات، آب‌شده و ارز
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-slate-600 mt-1">
                      <span className="flex items-center gap-1 font-mono"><Phone size={10} /> {storePhone}</span>
                      <span className="flex items-center gap-1"><MapPin size={10} /> {storeAddress}</span>
                    </div>
                  </div>
                </div>

                <div className="text-left font-mono shrink-0">
                  <div className="border-2 border-slate-900 bg-amber-50/80 px-3 py-1 rounded-xl text-right mb-1">
                    <div className="text-[10px] font-bold text-slate-600">سند رسمی خرید:</div>
                    <div className="text-base font-black text-amber-950 tracking-wide">#{invoice.invoiceNumber}</div>
                  </div>
                  <div className="text-[11px] text-slate-700 text-right space-y-0.5">
                    <div><span className="text-slate-500 font-sans">تاریخ: </span><span className="font-bold text-slate-950">{invoice.issueDate}</span></div>
                    <div><span className="text-slate-500 font-sans">ساعت: </span><span className="text-slate-950">{invoice.issueTime}</span></div>
                  </div>
                </div>
              </div>

              {/* Seller Information Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 bg-slate-100/90 p-2.5 rounded-xl border border-slate-300 text-xs">
                <div>
                  <span className="text-slate-500">فروشنده / تحویل‌دهنده:</span>
                  <span className="font-bold text-slate-950 mr-1.5">{invoice.supplierName}</span>
                </div>
                <div>
                  <span className="text-slate-500">شماره تماس:</span>
                  <span className="font-mono font-bold text-slate-900 mr-1.5">{invoice.supplierPhone || 'ثبت نشده'}</span>
                </div>
                <div className="text-left font-mono">
                  <span className="text-slate-500 font-sans">مظنه طلای ۱۸ عیار:</span>
                  <span className="font-black text-amber-950 mr-1.5">{formatCurrency(invoice.goldRate18k || 0)} {currencyLabel}</span>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-3">
              <div className="text-[11px] font-black text-slate-900 mb-1 flex items-center gap-1.5">
                <Sparkles size={12} className="text-amber-600" />
                <span>مشخصات و اقلام خریداری شده از فروشنده:</span>
              </div>
              <table className="w-full text-xs text-right border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-200/90 text-slate-900 border-b border-slate-400 font-black">
                    <th className="p-1.5 border border-slate-400 text-center w-7">#</th>
                    <th className="p-1.5 border border-slate-400 w-24">دسته‌بندی</th>
                    <th className="p-1.5 border border-slate-400">شرح و مشخصات کالا</th>
                    <th className="p-1.5 border border-slate-400 text-center w-24">کد انگ / سریال</th>
                    <th className="p-1.5 border border-slate-400 text-center w-20">وزن فیزیکی</th>
                    <th className="p-1.5 border border-slate-400 text-center w-14">عیار</th>
                    <th className="p-1.5 border border-slate-400 text-center w-20">معادل ۷۵۰</th>
                    <th className="p-1.5 border border-slate-400 text-left w-24">نرخ گرم ({currencyLabel})</th>
                    <th className="p-1.5 border border-slate-400 text-left w-28">ارزش کل ({currencyLabel})</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, idx) => (
                    <tr key={idx} className={`border-b border-slate-300 ${idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}`}>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-bold text-slate-600">{idx + 1}</td>
                      <td className="p-1.5 border border-slate-300 font-bold text-amber-950">
                        {getCategoryLabel(item.category)}
                      </td>
                      <td className="p-1.5 border border-slate-300">
                        <div className="font-bold text-slate-950">{item.title}</div>
                        {item.stoneType && <div className="text-[10px] text-slate-500 font-mono">سنگ: {item.stoneType} ({item.caratWeight} قیراط)</div>}
                        {item.currencyType && <div className="text-[10px] text-slate-500 font-mono">نوع ارز: {item.currencyType} (نرخ: {formatCurrency(item.exchangeRate || 0)} {currencySymbol})</div>}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-bold text-slate-700">
                        {item.assayCode || item.serialNumber || item.certificateNumber || '—'}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-bold">
                        {item.weight > 0 ? `${item.weight.toFixed(3)} g` : item.quantity ? `${item.quantity} عدد` : '—'}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-bold">
                        {item.purity || '۷۵۰'}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-black text-amber-950">
                        {item.equivalent750Weight ? `${item.equivalent750Weight.toFixed(3)} g` : '—'}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-left font-mono">
                        {item.unitPricePerGram ? formatCurrency(item.unitPricePerGram) : '—'}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-left font-mono font-black text-slate-950">
                        {formatCurrency(item.totalAmount || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3 avoid-break">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-300 text-xs space-y-1.5 text-slate-800">
                <div className="font-black text-slate-950 border-b border-slate-300 pb-1">روش‌های پرداخت و تسویه وجه:</div>
                {invoice.payments && invoice.payments.length > 0 ? (
                  invoice.payments.map((p, i) => (
                    <div key={i} className="flex justify-between items-center text-slate-700 py-0.5 border-b border-slate-200/60">
                      <span>
                        {p.type === 'cash' ? `• نقدی (${p.cashBoxTitle || 'صندوق مغازه'})` : 
                         p.type === 'pos' ? (
                           p.paymentDestinationType === 'custom_account'
                             ? `• واریز به حساب آزاد (${p.customAccountName || ''} ${p.customAccountNumber ? `- ${p.customAccountNumber}` : ''})`
                             : `• واریز بانکی (${p.bankAccountTitle || p.posTerminalTitle || 'حساب'})`
                         ) : 
                         p.type === 'check' ? `• چک صیادی #${p.checkNumber || ''} (سررسید: ${p.checkDueDate || ''})` : 
                         '• پرداخت'}:
                      </span>
                      <span className="font-mono font-bold text-slate-950 mr-1">{formatCurrency(p.amount)} {currencyLabel}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex justify-between text-slate-700">
                    <span>پرداخت نقدی / حواله بانکی:</span>
                    <span className="font-mono font-bold text-slate-950">{formatCurrency(invoice.paidAmount)} {currencyLabel}</span>
                  </div>
                )}
                {invoice.remainingAmount > 0 && (
                  <div className="flex justify-between text-rose-800 font-black border-t border-slate-300 pt-1">
                    <span>مانده طلب فروشنده (بستانکاری):</span>
                    <span className="font-mono">{formatCurrency(invoice.remainingAmount)} {currencyLabel}</span>
                  </div>
                )}
              </div>

              <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-300 text-xs space-y-1.5 font-mono">
                <div className="flex justify-between text-slate-800">
                  <span className="font-sans text-slate-600">مجموع وزن فیزیکی اقلام:</span>
                  <span className="font-bold">{invoice.totalWeight?.toFixed(3)} گرم</span>
                </div>
                <div className="flex justify-between text-slate-800">
                  <span className="font-sans text-slate-600">مجموع معادل طلای ۷۵۰:</span>
                  <span className="font-bold text-amber-950">{invoice.totalEquivalent750?.toFixed(3)} گرم</span>
                </div>
                <div className="flex justify-between text-sm font-black text-amber-950 border-t-2 border-slate-900 pt-1">
                  <span className="font-sans">مبلغ کل خرید و تسویه:</span>
                  <span className="text-base">{formatCurrency(invoice.totalAmount || 0)} {currencyLabel}</span>
                </div>
              </div>
            </div>

            {/* Persian Words */}
            {amountInWords && (
              <div className="bg-amber-50/90 border border-amber-300 p-2 rounded-xl text-xs text-amber-950 font-bold mb-3 avoid-break flex items-center justify-between">
                <div>
                  <span className="text-slate-600 font-medium">مبلغ کل فاکتور به حروف: </span>
                  <span className="text-amber-950 font-black">{amountInWords} {currencyLabel}</span>
                </div>
                <div className="text-[10px] text-amber-900/80 font-mono">
                  (سند معتبر حسابداری خرید طلا)
                </div>
              </div>
            )}

            {/* Legal Warranty Clause */}
            <div className="text-[10px] text-slate-600 border border-slate-300 bg-slate-50/70 p-2.5 rounded-xl mb-3 leading-relaxed avoid-break">
              <strong className="text-slate-900">اقرارنامه و تعهدنامه مالکیت قانونی:</strong> فروشنده اقرار و تایید می‌نماید که کلیه اقلام فوق‌الذکر در مالکیت مشروع و بلامعارض وی بوده و فاقد هرگونه منع قانونی، بازداشتی یا سرقتی است و با اراده و رضایت کامل به بهای توافقی به فروشگاه واگذار گردید.
              {invoice.notes && <div className="mt-1 text-slate-800"><strong>توضیحات تکمیلی:</strong> {invoice.notes}</div>}
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-2 gap-4 text-center text-xs pt-3 border-t-2 border-slate-900 avoid-break">
              <div className="border border-slate-300 p-2.5 rounded-xl bg-slate-50/50 flex flex-col justify-between h-24">
                <p className="text-[10px] font-bold text-slate-700">مهر و امضای طلافروشی حاجی‌زاده:</p>
                <div className="text-[11px] font-black text-slate-900">متصدی: {invoice.operatorName || 'حاجی‌زاده'}</div>
              </div>
              <div className="border border-slate-300 p-2.5 rounded-xl bg-slate-50/50 flex flex-col justify-between h-24">
                <p className="text-[10px] font-bold text-slate-700">امضا و اثر انگشت فروشنده / تحویل‌دهنده:</p>
                <div className="text-[11px] font-black text-slate-900">{invoice.supplierName}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

