import React, { useRef } from 'react';
import { 
  X, Printer, Download, QrCode, ShieldCheck, 
  Calendar, Phone, User, Scale, Gem, Sparkles, FileText, CheckCircle2
} from 'lucide-react';
import { WorkshopOrder } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';

interface OrderReceiptModalProps {
  order: WorkshopOrder;
  onClose: () => void;
  goldRate18k: number;
  storeName?: string;
  storePhone?: string;
  storeAddress?: string;
}

export const OrderReceiptModal: React.FC<OrderReceiptModalProps> = ({
  order,
  onClose,
  goldRate18k,
  storeName = 'گالری طلای زرین و جواهری خسروی',
  storePhone = '۰۲۱-۵۵۶۶۷۷۸۸',
  storeAddress = 'بازار بزرگ طلافروشان، پاساژ زرگران، پلاک ۴۴',
}) => {
  const { formatCurrency, currencyLabel, currencySymbol, fromToman } = useCurrency();
  const printRef = useRef<HTMLDivElement>(null);

  const isCustomerOrder = order.clientType === 'customer' || !!order.customerName;

  const handlePrint = () => {
    window.print();
  };

  const depositCash = order.customerDepositCash || 0;
  const depositGoldWeight = order.customerDepositGoldWeight || 0;
  const depositGoldValue = depositGoldWeight * goldRate18k;
  const totalDepositEstimated = depositCash + depositGoldValue;

  const estimatedFinalPrice = order.estimatedFinalWeight 
    ? (order.estimatedFinalWeight * goldRate18k) + (order.totalWage || (order.estimatedFinalWeight * (order.wagePerGram || 300000)))
    : 0;

  const remainingBalanceEst = Math.max(0, estimatedFinalPrice - totalDepositEstimated);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 my-auto print:border-none print:shadow-none print:w-full print:max-w-none print:rounded-none">
        
        {/* Top Header Actions (hidden on print) */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="text-amber-400" size={20} />
            <span className="text-sm font-bold text-slate-100">
              {isCustomerOrder ? 'قبض رسمی رسید سفارش ساخت مشتری' : 'حواله ارسال طلا به کارگاه'}
            </span>
            <span className="text-xs font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded-md">
              #{order.orderNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer"
            >
              <Printer size={15} />
              <span>چاپ قبض (Print)</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div ref={printRef} className="p-6 bg-slate-900 text-slate-100 space-y-5 print:bg-white print:text-slate-950 print:p-8">
          
          {/* Store Header */}
          <div className="flex items-start justify-between border-b-2 border-amber-500 pb-4">
            <div>
              <h2 className="text-lg font-black text-amber-400 print:text-slate-900 tracking-tight">
                {storeName}
              </h2>
              <p className="text-xs text-slate-400 print:text-slate-600 mt-0.5">
                تخصصی‌ترین مرکز طراحی، ساخت، مخراجی و سفارشات طلا و جواهر
              </p>
              <p className="text-[11px] text-slate-500 print:text-slate-500 mt-1">
                نشانی: {storeAddress} | تلفن: {storePhone}
              </p>
            </div>

            <div className="text-left font-mono space-y-1">
              <div className="text-xs font-bold text-amber-400 print:text-slate-900">
                {isCustomerOrder ? 'قبض تحویل سفارش مشتری' : 'حواله کارگاهی طلا'}
              </div>
              <div className="text-[11px] text-slate-400 print:text-slate-700">
                شماره: <strong className="text-slate-200 print:text-black">{order.orderNumber}</strong>
              </div>
              <div className="text-[11px] text-slate-400 print:text-slate-700">
                تاریخ صدور: {order.orderDate}
              </div>
              <div className="text-[11px] text-amber-300 print:text-amber-700 font-bold">
                موعد تحویل: {order.expectedDeliveryDate}
              </div>
            </div>
          </div>

          {/* Customer / Workshop Info Bar */}
          <div className="grid grid-cols-2 gap-3 bg-slate-950 print:bg-slate-100 p-3.5 rounded-2xl border border-slate-800 print:border-slate-300 text-xs">
            {isCustomerOrder ? (
              <>
                <div className="space-y-1">
                  <div className="text-slate-400 print:text-slate-600">نام و مشخصات مشتری:</div>
                  <div className="font-bold text-sm text-slate-100 print:text-slate-950 flex items-center gap-1.5">
                    <User size={14} className="text-amber-400 print:text-slate-700" />
                    <span>{order.customerName || 'مشتری حضوری'}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-slate-400 print:text-slate-600">شماره تماس:</div>
                  <div className="font-mono text-sm text-slate-200 print:text-slate-900 flex items-center gap-1.5">
                    <Phone size={14} className="text-emerald-400 print:text-slate-700" />
                    <span>{order.customerPhone || 'ثبت نشده'}</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <div className="text-slate-400 print:text-slate-600">نام کارگاه / استادکار:</div>
                  <div className="font-bold text-sm text-slate-100 print:text-slate-950">
                    {order.workshopName}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-slate-400 print:text-slate-600">نوع عملیات:</div>
                  <div className="font-bold text-slate-200 print:text-slate-900">
                    {order.orderType === 'setting' ? 'مخراجی و سوار کردن سنگ' :
                     order.orderType === 'repair_plating' ? 'تعمیرات و آبکاری' : 'ساخت و ریخته‌گری طلا'}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Order Specifications Table */}
          <div className="border border-slate-800 print:border-slate-300 rounded-2xl overflow-hidden text-xs">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-950 print:bg-slate-200 text-slate-400 print:text-slate-800 border-b border-slate-800 print:border-slate-300 font-bold">
                  <th className="p-3">شرح سفارش / مدل</th>
                  <th className="p-3">عیار طلا</th>
                  <th className="p-3 text-center">وزن تقریبی / ارسالی</th>
                  <th className="p-3 text-center">سنگ و نگین</th>
                  <th className="p-3 text-left">اجرت هر گرم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 print:divide-slate-200">
                <tr>
                  <td className="p-3 font-bold text-slate-100 print:text-slate-950">
                    <div>{order.title}</div>
                    {order.ringSize && (
                      <span className="text-[11px] text-amber-400 print:text-amber-800 font-normal">
                        ({order.ringSize})
                      </span>
                    )}
                  </td>
                  <td className="p-3 font-mono">
                    {order.initialGoldPurity || 750} عیار (۱۸k)
                  </td>
                  <td className="p-3 text-center font-mono font-bold text-amber-300 print:text-slate-900">
                    {(order.estimatedFinalWeight || order.initialRawGoldWeight || 0).toFixed(3)} گرم
                  </td>
                  <td className="p-3 text-center text-[11px]">
                    {order.sentStoneWeight ? (
                      <span className="text-blue-400 print:text-blue-700 font-mono">
                        {order.sentStoneWeight}g ({order.sentStoneCount || 0} عدد)
                      </span>
                    ) : 'بدون سنگ'}
                  </td>
                  <td className="p-3 text-left font-mono font-bold text-slate-200 print:text-slate-900">
                    {formatCurrency(order.wagePerGram)} {currencySymbol}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Customer Financial Advances / Scrap Gold */}
          {isCustomerOrder && (
            <div className="bg-slate-950/70 print:bg-slate-50 p-4 rounded-2xl border border-slate-800 print:border-slate-300 space-y-2 text-xs">
              <div className="font-bold text-slate-200 print:text-slate-900 flex items-center justify-between border-b border-slate-800 print:border-slate-200 pb-2">
                <span>صورت حساب بیعانه و پیش‌پرداخت سفارش:</span>
                <span className="text-[11px] font-mono text-slate-400 print:text-slate-600">
                  مظنه روز مبنا: {fromToman(goldRate18k).toLocaleString('fa-IR')} {currencyLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 font-mono">
                <div className="bg-slate-900 print:bg-white p-2.5 rounded-xl border border-slate-800 print:border-slate-200">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-sans">بیعانه نقدی دریافتی:</span>
                  <span className="text-emerald-400 print:text-emerald-700 font-bold text-sm">
                    {formatCurrency(depositCash)} {currencySymbol}
                  </span>
                </div>

                <div className="bg-slate-900 print:bg-white p-2.5 rounded-xl border border-slate-800 print:border-slate-200">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-sans">طلای کهنه دریافتی (بیعانه):</span>
                  <span className="text-amber-400 print:text-amber-700 font-bold text-sm">
                    {depositGoldWeight.toFixed(3)} گرم
                  </span>
                </div>

                <div className="bg-slate-900 print:bg-white p-2.5 rounded-xl border border-slate-800 print:border-slate-200">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-sans">مجموع ارزش بیعانه:</span>
                  <span className="text-blue-400 print:text-blue-700 font-bold text-sm">
                    {formatCurrency(totalDepositEstimated)} {currencySymbol}
                  </span>
                </div>

                <div className="bg-slate-900 print:bg-white p-2.5 rounded-xl border border-slate-800 print:border-slate-200">
                  <span className="text-[10px] text-slate-400 print:text-slate-600 block font-sans">مانده تقریبی تسویه:</span>
                  <span className="text-slate-300 print:text-slate-900 font-bold text-sm">
                    {formatCurrency(remainingBalanceEst)} {currencySymbol}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Notes & Terms */}
          <div className="text-[11px] text-slate-400 print:text-slate-600 space-y-1 leading-relaxed bg-slate-950/40 print:bg-slate-100 p-3 rounded-xl border border-slate-800/80 print:border-slate-200">
            <p className="font-bold text-slate-300 print:text-slate-800">توضیحات و دستور ساخت:</p>
            <p>{order.notes || 'سفارش مطابق طرح و ابعاد توافق‌شده با بالاترین دقت طلاسازی و تضمین عیار ۱۸ (۷۵۰) ساخته خواهد شد.'}</p>
            <p className="text-[10px] text-slate-500 pt-1 border-t border-slate-800/60 print:border-slate-300">
              * تسویه نهایی بر مبنای وزن دقیق طلای آماده‌شده در زمان تحویل و با کسر کلیه بیعانه‌های نقدی و طلای کهنه محاسبه خواهد شد.
            </p>
          </div>

          {/* Barcode & Signatures */}
          <div className="pt-4 border-t border-slate-800 print:border-slate-300 flex items-end justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-xl border border-slate-200">
                <QrCode size={48} className="text-slate-900" />
              </div>
              <div className="text-[10px] font-mono text-slate-400 print:text-slate-600 space-y-0.5">
                <div>کد رهگیری: {order.barcode || `ORD-${order.orderNumber}`}</div>
                <div>سامانه هوشمند زرگری و طلاسازی</div>
              </div>
            </div>

            <div className="flex gap-8 text-center text-xs">
              <div className="space-y-8">
                <span className="text-slate-400 print:text-slate-600">امضای خریدار / سفارش‌دهنده</span>
                <div className="w-28 border-b border-dashed border-slate-700 print:border-slate-400"></div>
              </div>
              <div className="space-y-8">
                <span className="text-slate-400 print:text-slate-600">مهر و امضای زرگری</span>
                <div className="w-28 border-b border-dashed border-slate-700 print:border-slate-400"></div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
