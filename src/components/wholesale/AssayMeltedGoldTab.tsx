import React, { useState } from 'react';
import { 
  Flame, Plus, Search, QrCode, Printer, 
  CheckCircle2, AlertTriangle, ShieldCheck, 
  MapPin, Scale, Tag, X, Check, ArrowUpRight, Box
} from 'lucide-react';
import { AssayGoldBar } from '../../types';
import { useCurrency } from '../../utils/currencyHelper';
import { sounds } from '../../utils/soundEffects';

interface AssayMeltedGoldTabProps {
  goldRate18k: number;
}

const INITIAL_ASSAY_BARS: AssayGoldBar[] = [
  {
    id: 'bar-1',
    barcode: 'MELT-84920',
    assayCode: '84920',
    laboratoryName: 'ری‌گیری تابان تهران',
    testedPurity: 742,
    rawWeight: 45.820,
    equivalent750Weight: 45.331,
    packetNumber: 'PKT-102',
    supplierName: 'بنکداری شمس',
    purchaseDate: '۱۴۰۳/۰۶/۰۵',
    purchaseRate18k: 18900000,
    costToman: 856755900,
    location: 'safe_box',
    status: 'available',
    notes: 'طلای آب‌شده کارگاهی تمیز با انگ رسمی تابان',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'bar-2',
    barcode: 'MELT-31209',
    assayCode: '31209',
    laboratoryName: 'ری‌گیری زرشناس بازار',
    testedPurity: 755,
    rawWeight: 112.450,
    equivalent750Weight: 113.200,
    packetNumber: 'PKT-109',
    supplierName: 'بنکداری زرین یزد',
    purchaseDate: '۱۴۰۳/۰۶/۰۸',
    purchaseRate18k: 19020000,
    costToman: 2153064000,
    location: 'safe_box',
    status: 'available',
    notes: 'شمش دسته‌اول آماده تحویل به کارگاه مخراجی',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'bar-3',
    barcode: 'MELT-90412',
    assayCode: '90412',
    laboratoryName: 'ری‌گیری اتحادیه اصفهان',
    testedPurity: 750,
    rawWeight: 28.150,
    equivalent750Weight: 28.150,
    packetNumber: 'PKT-115',
    supplierName: 'طلای کهنه ویترین',
    purchaseDate: '۱۴۰۳/۰۶/۰۹',
    purchaseRate18k: 19040000,
    costToman: 535976000,
    location: 'showcase',
    status: 'available',
    notes: 'آب‌شده حاصل از ذوب النگو و خرده طلای کهنه',
    createdAt: new Date().toISOString(),
  },
];

export const AssayMeltedGoldTab: React.FC<AssayMeltedGoldTabProps> = ({ goldRate18k }) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();
  const [bars, setBars] = useState<AssayGoldBar[]>(() => {
    const saved = localStorage.getItem('zar_assay_bars');
    return saved ? JSON.parse(saved) : INITIAL_ASSAY_BARS;
  });

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedBarForPrint, setSelectedBarForPrint] = useState<AssayGoldBar | null>(null);

  // Form states for new melted gold entry
  const [assayCode, setAssayCode] = useState<string>('');
  const [labName, setLabName] = useState<string>('ری‌گیری تابان تهران');
  const [testedPurity, setTestedPurity] = useState<number>(750);
  const [rawWeight, setRawWeight] = useState<number>(0);
  const [packetNumber, setPacketNumber] = useState<string>('');
  const [supplierName, setSupplierName] = useState<string>('');
  const [location, setLocation] = useState<'safe_box' | 'showcase' | 'in_workshop'>('safe_box');
  const [notes, setNotes] = useState<string>('');

  const saveBarsToStorage = (updated: AssayGoldBar[]) => {
    setBars(updated);
    localStorage.setItem('zar_assay_bars', JSON.stringify(updated));
  };

  const handleCreateBar = (e: React.FormEvent) => {
    e.preventDefault();
    if (rawWeight <= 0 || !assayCode.trim()) return;

    const equiv750 = Number(((rawWeight * testedPurity) / 750).toFixed(3));
    const now = new Date();
    const newBar: AssayGoldBar = {
      id: `bar-${Date.now()}`,
      barcode: `MELT-${assayCode.trim()}`,
      assayCode: assayCode.trim(),
      laboratoryName: labName.trim(),
      testedPurity,
      rawWeight,
      equivalent750Weight: equiv750,
      packetNumber: packetNumber.trim() || `PKT-${Date.now().toString().slice(-3)}`,
      supplierName: supplierName.trim() || 'خرید نقدی / ذوب کارگاهی',
      purchaseDate: now.toLocaleDateString('fa-IR'),
      purchaseRate18k: goldRate18k,
      costToman: Math.round(equiv750 * goldRate18k),
      location,
      status: 'available',
      notes: notes.trim(),
      createdAt: now.toISOString(),
    };

    const updated = [newBar, ...bars];
    saveBarsToStorage(updated);
    sounds.playSuccessChime();
    setIsModalOpen(false);

    // Reset Form
    setAssayCode('');
    setTestedPurity(750);
    setRawWeight(0);
    setPacketNumber('');
    setSupplierName('');
    setNotes('');
  };

  const filteredBars = bars.filter(b => 
    b.assayCode.includes(searchQuery) || 
    b.laboratoryName.includes(searchQuery) || 
    (b.supplierName && b.supplierName.includes(searchQuery)) ||
    b.barcode.includes(searchQuery)
  );

  const totalRawWeight = bars.filter(b => b.status === 'available').reduce((s, b) => s + b.rawWeight, 0);
  const totalEquiv750 = bars.filter(b => b.status === 'available').reduce((s, b) => s + b.equivalent750Weight, 0);
  const totalValue = totalEquiv750 * goldRate18k;

  return (
    <div className="space-y-5">
      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-xs text-amber-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Flame size={15} />
              <span>موجودی کل طلای آب‌شده انگ‌دار:</span>
            </span>
            <span className="text-[10px] bg-amber-500/10 px-2 py-0.5 rounded text-amber-300">معادل ۷۵۰</span>
          </div>
          <div className="font-mono text-2xl font-black text-slate-100">
            {totalEquiv750.toFixed(3)} <span className="text-xs font-bold text-amber-400">گرم</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            وزن ناخالص ترازو: {totalRawWeight.toFixed(3)} گرم
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-xs text-emerald-400 font-bold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={15} />
              <span>ارزش روز موجودی آب‌شده‌ها:</span>
            </span>
          </div>
          <div className="font-mono text-2xl font-black text-slate-100">
            {formatCurrency(totalValue)} <span className="text-xs font-bold text-emerald-400">{currencyLabel}</span>
          </div>
          <div className="text-[11px] text-slate-400">
            مبنای مظنه طلای ۱۸ عیار امروز
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-xs text-blue-400 font-bold">
            <span className="flex items-center gap-1.5">
              <Tag size={15} />
              <span>تعداد قطعات شمش و آب‌شده در خزانه:</span>
            </span>
          </div>
          <div className="font-mono text-2xl font-black text-slate-100">
            {bars.filter(b => b.status === 'available').length} <span className="text-xs font-bold text-blue-400">قطعه انگ‌دار</span>
          </div>
          <div className="text-[11px] text-slate-400">
            دارای شناسنامه و کد رهگیری آزمایشگاه
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="relative flex-1">
          <Search size={15} className="absolute right-3 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="جستجو در شماره انگ، نام آزمایشگاه ری‌گیری یا بارکد..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl pr-9 pl-3 py-2.5 focus:outline-none focus:border-amber-500"
          />
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
        >
          <Plus size={16} />
          <span>ثبت طلای آب‌شده و انگ ری‌گیری جدید</span>
        </button>
      </div>

      {/* Melted Gold Bars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBars.map((bar) => (
          <div 
            key={bar.id}
            className="bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-4 shadow-sm space-y-3 transition-all relative overflow-hidden"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">
                  انگ ری‌گیری: #{bar.assayCode}
                </span>
                <h3 className="text-xs font-black text-slate-100 mt-1">{bar.laboratoryName}</h3>
                <span className="text-[11px] text-slate-400 font-mono">پاکت: {bar.packetNumber}</span>
              </div>
              <div className="text-left font-mono">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                  عیار: {bar.testedPurity}
                </span>
              </div>
            </div>

            {/* Weights Breakdown */}
            <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/80 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">وزن سنگ ترازو:</span>
                <span className="text-slate-200 font-bold">{bar.rawWeight.toFixed(3)} گرم</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-sans">معادل استاندارد ۷۵۰:</span>
                <span className="text-amber-400 font-black">{bar.equivalent750Weight.toFixed(3)} گرم</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-800">
                <span className="text-slate-400 font-sans">ارزش روز:</span>
                <span className="text-emerald-400 font-black">{formatCurrency(bar.equivalent750Weight * goldRate18k)} {currencySymbol}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span className="flex items-center gap-1">
                <MapPin size={12} className="text-amber-500" />
                <span>{bar.location === 'safe_box' ? 'گاوصندوق اصلی' : 'ویترین فروشگاه'}</span>
              </span>
              <span className="font-mono">{bar.purchaseDate}</span>
            </div>

            {/* Print Tag Action */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-mono">{bar.barcode}</span>
              <button
                type="button"
                onClick={() => setSelectedBarForPrint(bar)}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Printer size={13} />
                <span>چاپ فیش ری‌گیری</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal to Register New Melted Gold Bar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-amber-500/30 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="text-sm font-bold text-amber-400 flex items-center gap-2">
                <Flame size={18} />
                <span>ثبت قطعه طلای آب‌شده و نتیجه ری‌گیری</span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateBar} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">شماره انگ آزمایشگاه:</label>
                  <input
                    type="text"
                    placeholder="مثلاً 54891..."
                    value={assayCode}
                    onChange={(e) => setAssayCode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-xl px-3 py-2 font-mono text-sm font-bold focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">عیار سنجیده شده:</label>
                  <input
                    type="number"
                    placeholder="مثلاً ۷۴۲ یا ۷۵۰..."
                    value={testedPurity}
                    onChange={(e) => setTestedPurity(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 text-amber-300 rounded-xl px-3 py-2 font-mono text-sm font-bold focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">نام ری‌گیری / آزمایشگاه عیارسنجی:</label>
                <input
                  type="text"
                  placeholder="مثلاً ری‌گیری تابان، زرشناس، اتحادیه..."
                  value={labName}
                  onChange={(e) => setLabName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-xl px-3 py-2 focus:border-amber-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">وزن سنگ ترازو (گرم):</label>
                  <input
                    type="number"
                    step="0.001"
                    placeholder="مثلاً ۳۲.۱۵۰..."
                    value={rawWeight || ''}
                    onChange={(e) => setRawWeight(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-xl px-3 py-2 font-mono text-sm font-bold focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">شماره پاکت / بسته:</label>
                  <input
                    type="text"
                    placeholder="PKT-..."
                    value={packetNumber}
                    onChange={(e) => setPacketNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-xl px-3 py-2 font-mono focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Automatic Calculation Banner */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-sans">معادل عیار ۱۸ (۷۵۰):</span>
                  <span className="text-amber-400 font-bold">{((rawWeight * testedPurity) / 750).toFixed(3)} گرم</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-sans">ارزش برآوردی به نرخ روز:</span>
                  <span className="text-emerald-400 font-bold">{formatCurrency(((rawWeight * testedPurity) / 750) * goldRate18k)} {currencySymbol}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">محل نگهداری:</label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-xl px-3 py-2 focus:border-amber-500"
                  >
                    <option value="safe_box">گاوصندوق اصلی</option>
                    <option value="showcase">ویترین</option>
                    <option value="in_workshop">کارگاه طلاسازی</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">تامین‌کننده / منبع:</label>
                  <input
                    type="text"
                    placeholder="بنکدار یا ذوب کارگاه..."
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-xl px-3 py-2 focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl font-bold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  <Check size={16} />
                  <span>ثبت شمش و صدور شناسنامه</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Assay Tag Card Preview */}
      {selectedBarForPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-amber-500/30 w-full max-w-sm rounded-2xl shadow-2xl p-5 space-y-4 text-center">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-amber-400">شناسنامه و فیش طلای آب‌شده</span>
              <button onClick={() => setSelectedBarForPrint(null)} className="text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>

            <div className="p-4 bg-white text-slate-950 rounded-xl shadow space-y-2 text-right font-sans">
              <div className="text-center font-black text-sm border-b pb-1">شناسنامه عیار و انگ ری‌گیری</div>
              <div className="flex justify-between text-xs font-mono">
                <span>شماره انگ:</span>
                <span className="font-bold text-base">#{selectedBarForPrint.assayCode}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>نام ری‌گیری:</span>
                <span className="font-bold">{selectedBarForPrint.laboratoryName}</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span>عیار سنجیده شده:</span>
                <span className="font-black text-amber-700">{selectedBarForPrint.testedPurity}</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span>وزن ناخالص:</span>
                <span className="font-bold">{selectedBarForPrint.rawWeight.toFixed(3)} گرم</span>
              </div>
              <div className="flex justify-between text-xs font-mono border-t pt-1">
                <span>معادل ۱۸ عیار (۷۵۰):</span>
                <span className="font-black text-sm">{selectedBarForPrint.equivalent750Weight.toFixed(3)} گرم</span>
              </div>
            </div>

            <button
              onClick={() => {
                window.print();
                setSelectedBarForPrint(null);
              }}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5"
            >
              <Printer size={15} />
              <span>ارسال به چاپگر لیبل</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
