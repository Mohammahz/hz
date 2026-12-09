import React, { useState } from 'react';
import { SaleInvoice, AppSettings } from '../types';
import { Printer, X, Shield, Phone, MapPin, Sparkles, CheckCircle2, QrCode } from 'lucide-react';
import { printElementById } from '../utils/printHelper';
import { useCurrency } from '../utils/currencyHelper';
import { numberToPersianWords } from '../utils/numberToPersianWords';

interface InvoicePrintModalProps {
  isOpen?: boolean;
  invoice: SaleInvoice | null;
  settings: AppSettings;
  onClose: () => void;
}

export const InvoicePrintModal: React.FC<InvoicePrintModalProps> = ({
  isOpen,
  invoice,
  settings,
  onClose,
}) => {
  const { formatCurrency, currencyLabel } = useCurrency();
  const [printLayout, setPrintLayout] = useState<'A4' | 'A5' | 'thermal'>('A4');

  if (isOpen === false || !invoice) return null;

  const handlePrint = () => {
    printElementById('printable-invoice-content', {
      pageTitle: `فاکتور رسمی فروش طلا #${invoice.invoiceNumber}`,
      pageSize: printLayout,
    });
  };

  const storePhone = settings.phone || settings.storePhone || '۰۲۱-۵۵۶۲۳۴۹۰';
  const storeAddress = settings.address || settings.storeAddress || 'بازار بزرگ تهران، بازار زرگرها، پلاک ۱۱۰';
  const footerNote = settings.invoiceFooterNote || settings.receiptFooterMessage || 'این فاکتور سند رسمی مالکیت و تایید اصالت و عیار طلای مندرج می‌باشد. کلیه مصنوعات به شرط آزمایش و تایید اتحادیه طلا و جواهر تحویل گردید.';
  const payableInWords = numberToPersianWords(invoice.finalPayable);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 overflow-y-auto print-modal-overlay select-none">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-6 print-modal-card flex flex-col max-h-[92vh]">
        
        {/* Modal Toolbar (Strictly hidden during print) */}
        <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between shrink-0 no-print">
          <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
            <Printer size={18} />
            <span>چاپ فاکتور رسمی طلا و جواهر #{invoice.invoiceNumber}</span>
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
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-black shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
            >
              <Printer size={15} />
              <span>ارسال به چاپگر (Ctrl + P)</span>
            </button>
            
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        {/* Printable Area - Target for printElementById */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-6 bg-slate-950/40">
          <div 
            id="printable-invoice-content"
            className={`p-6 sm:p-8 bg-white text-slate-900 font-sans rounded-2xl shadow-xl border border-slate-300 select-text ${
              printLayout === 'thermal' ? 'max-w-[85mm] mx-auto text-xs p-3' : 'max-w-4xl mx-auto'
            }`} 
            dir="rtl"
          >
            {/* Top Official Guild & Shop Header */}
            <div className="border-b-2 border-slate-900 pb-3 mb-3">
              <div className="flex items-center justify-between">
                {/* Right: Store Badge & Details */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-slate-950 font-black text-2xl border-2 border-slate-900 shadow-sm shrink-0">
                    ح
                  </div>
                  <div>
                    <h1 className="text-xl font-black text-slate-950 tracking-tight flex items-center gap-2">
                      <span>{settings.storeName || 'طلا و جواهر حاجی‌زاده'}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded font-bold">
                        پروانه کسب: ۷۸۴۴۵۱
                      </span>
                    </h1>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                      فروشگاه تخصصی و کارگاه طلا، جواهر، سکه‌های بانکی و شمش استاندارد
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-slate-600 mt-1">
                      <span className="flex items-center gap-1 font-mono"><Phone size={10} /> {storePhone}</span>
                      <span className="flex items-center gap-1"><MapPin size={10} /> {storeAddress}</span>
                    </div>
                  </div>
                </div>

                {/* Left: Invoice Metadata */}
                <div className="text-left font-mono shrink-0">
                  <div className="border-2 border-slate-900 bg-amber-50/80 px-3 py-1 rounded-xl text-right mb-1">
                    <div className="text-[10px] font-bold text-slate-600">فاکتور رسمی فروش:</div>
                    <div className="text-base font-black text-amber-950 tracking-wide">#{invoice.invoiceNumber}</div>
                  </div>
                  <div className="text-[11px] text-slate-700 text-right space-y-0.5">
                    <div><span className="text-slate-500 font-sans">تاریخ: </span><span className="font-bold text-slate-950">{invoice.issueDate}</span></div>
                    <div><span className="text-slate-500 font-sans">ساعت: </span><span className="text-slate-950">{invoice.issueTime}</span></div>
                  </div>
                </div>
              </div>

              {/* Buyer & Seller Info Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 bg-slate-100/90 p-2.5 rounded-xl border border-slate-300 text-xs">
                <div>
                  <span className="text-slate-500">خریدار / مشتری: </span>
                  <span className="font-bold text-slate-950">{invoice.contactName}</span>
                </div>
                <div>
                  <span className="text-slate-500">شماره تماس: </span>
                  <span className="font-bold font-mono text-slate-900">{invoice.contactPhone || 'ثبت نشده'}</span>
                </div>
                <div className="text-left font-mono">
                  <span className="text-slate-500 font-sans">مظنه طلای ۱۸ عیار: </span>
                  <span className="font-black text-amber-950">
                    {formatCurrency(invoice.goldRate18k)} {currencyLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Sold Items Table */}
            <div className="mb-3">
              <div className="text-[11px] font-black text-slate-900 mb-1 flex items-center gap-1.5">
                <Sparkles size={12} className="text-amber-600" />
                <span>اقلام و مصنوعات طلای تحویلی به خریدار:</span>
              </div>
              <table className="w-full text-xs text-right border-collapse border border-slate-400">
                <thead>
                  <tr className="bg-slate-200/90 text-slate-900 border-b border-slate-400 font-black">
                    <th className="p-1.5 border border-slate-400 text-center w-7">#</th>
                    <th className="p-1.5 border border-slate-400">شرح کالا و مشخصات</th>
                    <th className="p-1.5 border border-slate-400 text-center w-12">عیار</th>
                    <th className="p-1.5 border border-slate-400 text-center w-16">وزن کل (g)</th>
                    <th className="p-1.5 border border-slate-400 text-center w-14">نگین (g)</th>
                    <th className="p-1.5 border border-slate-400 text-center w-16">خالص (g)</th>
                    <th className="p-1.5 border border-slate-400 text-center w-20">اجرت ساخت</th>
                    <th className="p-1.5 border border-slate-400 text-center w-16">سود (۷٪)</th>
                    <th className="p-1.5 border border-slate-400 text-center w-16">مالیات (۱۰٪)</th>
                    <th className="p-1.5 border border-slate-400 text-left w-28">مبلغ کل ({currencyLabel})</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, idx) => (
                    <tr key={idx} className={`border-b border-slate-300 ${idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}`}>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-bold text-slate-600">{idx + 1}</td>
                      <td className="p-1.5 border border-slate-300">
                        <div className="font-bold text-slate-950">{item.productName}</div>
                        {item.barcode && <div className="text-[10px] text-slate-500 font-mono">کد بارکد: {item.barcode}</div>}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-bold">{item.purity || '۷۵۰'}</td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-bold">{(item.weight || 0).toFixed(3)}</td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono text-slate-600">{(item.stoneWeight || 0) > 0 ? (item.stoneWeight || 0).toFixed(3) : '-'}</td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono font-black text-amber-950">{(item.netGoldWeight || item.weight || 0).toFixed(3)}</td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono text-slate-800">
                        <div>{formatCurrency(item.makingFeeAmount)}</div>
                        <div className="text-[9px] text-slate-500">({item.makingFeeRate}%)</div>
                      </td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono text-slate-800">{formatCurrency(item.profitAmount)}</td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono text-slate-800">{formatCurrency(item.taxAmount)}</td>
                      <td className="p-1.5 border border-slate-300 text-left font-mono font-black text-slate-950">{formatCurrency(item.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Trade-Ins (طلای تعویضی مستعمل / کهنه) */}
            {invoice.tradeIns && invoice.tradeIns.length > 0 && (
              <div className="mb-3">
                <div className="text-[11px] font-black text-emerald-950 mb-1 flex items-center gap-1.5">
                  <CheckCircle2 size={12} className="text-emerald-700" />
                  <span>طلای کهنه و مستعمل دریافتی از مشتری (کسر از فاکتور):</span>
                </div>
                <table className="w-full text-xs text-right border-collapse border border-emerald-400 bg-emerald-50/20">
                  <thead>
                    <tr className="bg-emerald-100/80 border-b border-emerald-400 text-emerald-950 font-black">
                      <th className="p-1.5 border border-emerald-400 text-center w-7">#</th>
                      <th className="p-1.5 border border-emerald-400">شرح طلای مستعمل</th>
                      <th className="p-1.5 border border-emerald-400 text-center w-14">عیار</th>
                      <th className="p-1.5 border border-emerald-400 text-center w-20">وزن خام (g)</th>
                      <th className="p-1.5 border border-emerald-400 text-center w-24">معادل ۷۵۰ (g)</th>
                      <th className="p-1.5 border border-emerald-400 text-center w-28">نرخ گرم ({currencyLabel})</th>
                      <th className="p-1.5 border border-emerald-400 text-left w-28">ارزش طلا ({currencyLabel})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.tradeIns.map((t, idx) => (
                      <tr key={idx} className="border-b border-emerald-300">
                        <td className="p-1.5 border border-emerald-300 text-center font-mono font-bold text-emerald-900">{idx + 1}</td>
                        <td className="p-1.5 border border-emerald-300 font-medium text-emerald-950">{t.description}</td>
                        <td className="p-1.5 border border-emerald-300 text-center font-mono font-bold">{t.purity}</td>
                        <td className="p-1.5 border border-emerald-300 text-center font-mono font-bold">{(t.weight || 0).toFixed(3)}</td>
                        <td className="p-1.5 border border-emerald-300 text-center font-mono font-black text-emerald-950">{(t.equivalent750Weight || t.weight || 0).toFixed(3)}</td>
                        <td className="p-1.5 border border-emerald-300 text-center font-mono">{formatCurrency(t.ratePerGram750)}</td>
                        <td className="p-1.5 border border-emerald-300 text-left font-mono font-black text-emerald-900">({formatCurrency(t.totalValue)}-)</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Financial Summary & Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-300 mb-3 text-xs avoid-break">
              {/* Payment Methods Breakdown */}
              <div className="space-y-1 text-slate-800">
                <div className="font-black text-slate-950 border-b border-slate-300 pb-1 flex justify-between items-center">
                  <span>روش‌های تسویه و پرداخت:</span>
                  <span className="text-[10px] text-slate-500 font-normal">وضعیت: تسویه معتبر</span>
                </div>
                {invoice.payments.map((p, idx) => (
                  <div key={idx} className="flex justify-between items-center text-[11px] py-0.5 border-b border-slate-200/60">
                    <span className="text-slate-700">
                      {p.type === 'cash' && `• پرداخت نقدی (${p.cashBoxTitle ? `صندوق ${p.cashBoxTitle}` : 'صندوق فروشگاه'})`}
                      {p.type === 'pos' && (
                        p.paymentDestinationType === 'custom_account'
                          ? `• کارتخوان / حساب آزاد (${p.customAccountName || 'شخص'} ${p.customAccountNumber ? `- حساب: ${p.customAccountNumber}` : ''})`
                          : (p.posTerminalTitle ? `• کارت‌خوان ${p.posTerminalTitle}` : `• کارتخوان (${p.bankAccountTitle || 'بانک'})`) + (p.referenceId ? ` - پیگیری: ${p.referenceId}` : '')
                      )}
                      {p.type === 'check' && `• چک صیادی #${p.checkNumber} (سررسید: ${p.checkDueDate})`}
                      {p.type === 'gold_trade_in' && `• تحویل طلای کهنه (${p.goldWeight} گرم)`}
                      {p.type === 'account_credit' && '• کسر از مانده حساب مشتری'}
                    </span>
                    <span className="font-mono font-bold text-slate-950 shrink-0 mr-2">{formatCurrency(p.amount)} {currencyLabel}</span>
                  </div>
                ))}
                {invoice.remainingBalance > 0 && (
                  <div className="pt-1.5 border-t border-slate-300 space-y-0.5">
                    <div className="flex justify-between items-center text-[11px] text-rose-800 font-black">
                      <span>مانده بدهی نسیه فاکتور:</span>
                      <span className="font-mono">{formatCurrency(invoice.remainingBalance)} {currencyLabel}</span>
                    </div>
                    {invoice.debtType === 'gold_weight' && (
                      <div className="flex justify-between items-center text-[10px] text-amber-900 font-bold bg-amber-100/70 px-1.5 py-0.5 rounded">
                        <span>شرط تسویه: تثبیت وزنی طلا</span>
                        <span className="font-mono">{invoice.remainingBalanceGoldWeight || (invoice.goldRate18k > 0 ? (invoice.remainingBalance / invoice.goldRate18k).toFixed(3) : '---')} گرم ۱۸ عیار</span>
                      </div>
                    )}
                    {invoice.debtDueDate && (
                      <div className="flex justify-between items-center text-[10px] text-slate-600">
                        <span>مهلت سررسید تسویه:</span>
                        <span className="font-mono">{invoice.debtDueDate}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Price Totals Calculation */}
              <div className="space-y-1 font-mono text-slate-800 text-left">
                <div className="flex justify-between">
                  <span className="font-sans text-slate-600">ارزش طلای خام (مظنه):</span>
                  <span className="font-bold">{formatCurrency(invoice.totalRawGoldPrice)} {currencyLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-600">اجرت ساخت مصنوعات:</span>
                  <span className="font-bold">{formatCurrency(invoice.totalMakingFee)} {currencyLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-600">سود مصوب فروشنده (۷٪):</span>
                  <span className="font-bold">{formatCurrency(invoice.totalProfit)} {currencyLabel}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span className="font-sans">مالیات ارزش افزوده (۱۰٪ اجرت و سود):</span>
                  <span className="font-bold">{formatCurrency(invoice.totalTax)} {currencyLabel}</span>
                </div>
                {invoice.totalTradeInValue > 0 && (
                  <div className="flex justify-between text-emerald-800 font-bold">
                    <span className="font-sans">کسر طلای کهنه تعویضی:</span>
                    <span>({formatCurrency(invoice.totalTradeInValue)}-) {currencyLabel}</span>
                  </div>
                )}
                {invoice.discount > 0 && (
                  <div className="flex justify-between text-rose-700 font-bold">
                    <span className="font-sans">تخفیف ویژه:</span>
                    <span>({formatCurrency(invoice.discount)}-) {currencyLabel}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-amber-950 pt-1 border-t-2 border-slate-900">
                  <span className="font-sans">مبلغ قابل پرداخت نهایی:</span>
                  <span className="text-base">{formatCurrency(invoice.finalPayable)} {currencyLabel}</span>
                </div>
              </div>
            </div>

            {/* Amount in Persian Words */}
            {payableInWords && (
              <div className="bg-amber-50/90 border border-amber-300 p-2 rounded-xl text-xs text-amber-950 font-bold mb-3 avoid-break flex items-center justify-between">
                <div>
                  <span className="text-slate-600 font-medium">مبلغ قابل پرداخت به حروف: </span>
                  <span className="text-amber-950 font-black">{payableInWords} {currencyLabel}</span>
                </div>
                <div className="text-[10px] text-amber-900/80 font-mono">
                  (محاسبه طبق قانون مالیات ماده ۲۶)
                </div>
              </div>
            )}

            {/* Footer Terms & Triple Signatures */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t-2 border-slate-900 text-center text-xs avoid-break">
              {/* Box 1: Seller */}
              <div className="border border-slate-300 p-2.5 rounded-xl bg-slate-50/50 flex flex-col justify-between h-24">
                <p className="text-[10px] font-bold text-slate-700">مهر و امضای فروشنده (طلافروشی):</p>
                <div className="text-[11px] font-black text-slate-900">متصدی: {invoice.operatorName || 'حاجی‌زاده'}</div>
              </div>

              {/* Box 2: Warranty Badge */}
              <div className="border border-amber-300 p-2.5 rounded-xl bg-amber-50/40 text-[10px] text-slate-600 flex flex-col justify-center leading-relaxed">
                <Shield size={16} className="mx-auto mb-1 text-amber-700" />
                <p className="font-black text-slate-900 mb-0.5">ضمانت اصالت و تایید عیار ۷۵۰</p>
                <p className="text-[9px] text-slate-500 line-clamp-2">{footerNote}</p>
              </div>

              {/* Box 3: Buyer */}
              <div className="border border-slate-300 p-2.5 rounded-xl bg-slate-50/50 flex flex-col justify-between h-24">
                <p className="text-[10px] font-bold text-slate-700">امضا و تایید خریدار (تحویل‌گیرنده):</p>
                <div className="text-[11px] font-black text-slate-900">{invoice.contactName}</div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

