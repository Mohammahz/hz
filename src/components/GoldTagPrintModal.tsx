import React, { useState } from 'react';
import { Printer, X, Tag, Sparkles, Sliders } from 'lucide-react';
import { Product, StoreSettings } from '../types';
import { printElementById } from '../utils/printHelper';
import { useCurrency } from '../utils/currencyHelper';

interface GoldTagPrintModalProps {
  isOpen: boolean;
  product: Product | null;
  settings: StoreSettings;
  onClose: () => void;
}

export const GoldTagPrintModal: React.FC<GoldTagPrintModalProps> = ({
  isOpen,
  product,
  settings,
  onClose,
}) => {
  const { formatCurrency, currencySymbol } = useCurrency();
  const [tagSize, setTagSize] = useState<'40x25' | '50x25' | '30x15'>('40x25');
  const [showPriceOnTag, setShowPriceOnTag] = useState<boolean>(false);

  if (!isOpen || !product) return null;

  const handlePrint = () => {
    printElementById('printable-gold-tag-content', {
      pageTitle: `اتیکت بارکد طلا - ${product.name}`,
      isThermalTag: true,
      tagSize,
    });
  };

  const storeName = settings.storeName || 'طلا و جواهر حاجی‌زاده';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 print-modal-overlay select-none">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 print-modal-card">
        
        {/* Header - Hidden in Print */}
        <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between no-print">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Tag size={18} />
            <span>چاپ اتیکت و بارکد حرارتی طلا (Jewelry Tag)</span>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Controls Bar */}
        <div className="bg-slate-900/90 px-5 py-2.5 border-b border-slate-800 flex items-center justify-between no-print text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Sliders size={14} className="text-amber-400" />
            <span>سایز برچسب:</span>
            <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setTagSize('40x25')}
                className={`px-2 py-0.5 rounded text-[11px] ${tagSize === '40x25' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'}`}
              >
                ۴۰×۲۵ میلی‌متر
              </button>
              <button
                type="button"
                onClick={() => setTagSize('50x25')}
                className={`px-2 py-0.5 rounded text-[11px] ${tagSize === '50x25' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'}`}
              >
                ۵۰×۲۵ میلی‌متر
              </button>
              <button
                type="button"
                onClick={() => setTagSize('30x15')}
                className={`px-2 py-0.5 rounded text-[11px] ${tagSize === '30x15' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'}`}
              >
                ۳۰×۱۵ میلی‌متر
              </button>
            </div>
          </div>

          <label className="flex items-center gap-1.5 cursor-pointer text-slate-400 text-[11px]">
            <input
              type="checkbox"
              checked={showPriceOnTag}
              onChange={(e) => setShowPriceOnTag(e.target.checked)}
              className="w-3.5 h-3.5 rounded bg-slate-950 border-slate-700 text-amber-500 focus:ring-0"
            />
            <span>نمایش نرخ اجرت</span>
          </label>
        </div>

        {/* Content Preview */}
        <div className="p-6 space-y-5">
          {/* Label Preview Container */}
          <div className="flex flex-col items-center justify-center">
            <div className="text-xs text-slate-400 mb-3 no-print flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-400" />
              <span>پیش‌نمایش چاپگر لیبل‌زن حرارتی زرگری:</span>
            </div>

            {/* The Actual Printable Tag Box */}
            <div 
              id="printable-gold-tag-content"
              className={`bg-white text-black p-3 rounded-lg border-2 border-dashed border-amber-500/80 shadow-lg font-sans text-xs flex flex-col justify-between select-text ${
                tagSize === '50x25' ? 'w-80' : tagSize === '30x15' ? 'w-64 text-[10px]' : 'w-72'
              }`}
              dir="rtl"
            >
              {/* Store Title & Karat / Badge */}
              <div className="flex justify-between items-center border-b border-black pb-1 mb-1 font-bold">
                <span className="text-[12px] font-black text-black">{storeName}</span>
                {product.category === 'currency' ? (
                  <span className="font-mono text-[11px] bg-black text-white px-1.5 py-0.2 rounded font-bold">
                    {product.currencyType || 'USD'}
                  </span>
                ) : product.category === 'gemstone' ? (
                  <span className="font-mono text-[11px] bg-black text-white px-1.5 py-0.2 rounded font-bold">
                    گوهر طبیعی
                  </span>
                ) : (
                  <span className="font-mono text-[11px] bg-black text-white px-1.5 py-0.2 rounded font-bold">
                    عيار: {product.purity || (product.category === 'silver' ? '۹۲۵' : '۷۵۰')}
                  </span>
                )}
              </div>

              {/* Product Title */}
              <div className="text-[12px] font-bold text-center mb-1 text-black truncate">
                {product.name}
              </div>

              {/* Weights & Specs - Adaptive */}
              <div className="grid grid-cols-2 gap-1 text-[11px] font-mono border-y border-black py-1 my-0.5">
                {product.category === 'currency' ? (
                  <>
                    <div className="col-span-2 flex justify-between">
                      <span className="font-sans font-medium text-black">تعداد / موجودی: </span>
                      <span className="font-bold text-black font-mono text-xs">{(product.quantity || 0).toLocaleString()} {product.unit || 'واحد'}</span>
                    </div>
                    {product.exchangeRate && (
                      <div className="col-span-2 flex justify-between">
                        <span className="font-sans text-black">نرخ تسعیر: </span>
                        <span className="text-black font-mono">{formatCurrency(product.exchangeRate)} {currencySymbol}</span>
                      </div>
                    )}
                  </>
                ) : product.category === 'gemstone' ? (
                  <>
                    <div>
                      <span className="font-sans font-medium text-black">وزن گوهر: </span>
                      <span className="font-bold text-black font-mono">{product.stoneDetails?.caratWeight || 0} ct</span>
                    </div>
                    <div>
                      <span className="font-sans font-medium text-black">رنگ / پاکی: </span>
                      <span className="font-bold text-black">{product.stoneDetails?.stoneColor || '-'}/{product.stoneDetails?.clarity || '-'}</span>
                    </div>
                    {product.stoneDetails?.certificateNumber && (
                      <div className="col-span-2">
                        <span className="font-sans text-black">شناسنامه: </span>
                        <span className="text-black font-mono">{product.stoneDetails.certificateNumber}</span>
                      </div>
                    )}
                  </>
                ) : product.category === 'melted_gold' ? (
                  <>
                    <div>
                      <span className="font-sans font-medium text-black">وزن کل: </span>
                      <span className="font-bold text-black">{(product.weight || 0).toFixed(3)}g</span>
                    </div>
                    <div>
                      <span className="font-sans font-medium text-black">معادل ۷۵۰: </span>
                      <span className="font-bold text-black">{(product.netGoldWeight || product.weight || 0).toFixed(3)}g</span>
                    </div>
                    {product.assayCode && (
                      <div className="col-span-2">
                        <span className="font-sans text-black">کد انگ: </span>
                        <span className="text-black font-bold font-mono">{product.assayCode}</span>
                        {product.laboratoryName && <span className="text-[10px] text-black mr-1">({product.laboratoryName})</span>}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div>
                      <span className="font-sans font-medium text-black">وزن کل: </span>
                      <span className="font-bold text-black">{(product.weight || 0).toFixed(3)}g</span>
                    </div>
                    <div>
                      <span className="font-sans font-medium text-black">خالص: </span>
                      <span className="font-bold text-black">{(product.netGoldWeight || product.weight || 0).toFixed(3)}g</span>
                    </div>
                    {(product.stoneWeight || 0) > 0 && (
                      <div>
                        <span className="font-sans text-black">نگین: </span>
                        <span className="text-black">{(product.stoneWeight || 0).toFixed(3)}g</span>
                      </div>
                    )}
                    {showPriceOnTag && (
                      <div>
                        <span className="font-sans text-black">اجرت: </span>
                        <span className="text-black">{product.makingFeeType === 'percent' ? `${product.makingFee}%` : `${formatCurrency(product.makingFee || 0)} ${currencySymbol}`}</span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Barcode Strip */}
              <div className="mt-1 flex flex-col items-center justify-center text-center">
                {/* SVG High-Contrast Black Barcode */}
                <div className="w-full flex items-center justify-center py-0.5">
                  <svg className="w-48 h-7" viewBox="0 0 160 26" preserveAspectRatio="none">
                    <rect x="0" y="0" width="160" height="26" fill="#ffffff" />
                    {[
                      2, 4, 7, 10, 13, 15, 19, 22, 25, 29, 32, 35, 39, 42, 46, 50, 54, 57, 61, 64,
                      68, 71, 75, 79, 83, 86, 90, 93, 97, 100, 104, 107, 111, 115, 118, 122, 126, 130, 134, 138, 142, 147, 152
                    ].map((x, i) => (
                      <rect
                        key={i}
                        x={x}
                        y="1"
                        width={i % 3 === 0 ? 2.2 : i % 2 === 0 ? 1.4 : 0.9}
                        height="24"
                        fill="#000000"
                      />
                    ))}
                  </svg>
                </div>
                <div className="font-mono text-[10px] tracking-widest text-black font-black">
                  {product.barcode} {product.sku ? `| ${product.sku}` : ''}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1 no-print">
            <div className="font-bold text-slate-300">سازگاری پرینترهای لیبل‌زن زرگری:</div>
            <p>
              سازگار با کلیه پرینترهای حرارتی رول زرگری (Bixolon، TSC، Zebra، Gainscha، Xprinter).
            </p>
          </div>
        </div>

        {/* Footer Actions - Hidden in Print */}
        <div className="bg-slate-950 px-5 py-3.5 border-t border-slate-800 flex items-center justify-between no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl transition-all cursor-pointer"
          >
            انصراف
          </button>
          
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-6 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
          >
            <Printer size={16} />
            <span>چاپ اتیکت زرگری (Ctrl+P)</span>
          </button>
        </div>

      </div>
    </div>
  );
};
