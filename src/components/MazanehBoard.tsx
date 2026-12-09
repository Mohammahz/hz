import React, { useState } from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, Scale, ArrowUpRight, ArrowDownRight, 
  Coins, RefreshCw, BarChart2, Sparkles, Check, Copy, Share2, Calculator, 
  Layers, Info, ShieldAlert, ArrowRightLeft, SlidersHorizontal, Eye, Settings,
  ArrowDownCircle
} from 'lucide-react';
import { GoldRate, AppSettings } from '../types';
import { useCurrency } from '../utils/currencyHelper';

interface MazanehBoardProps {
  rates: GoldRate[];
  propGoldRate18k?: number;
  isFetchingRates?: boolean;
  onRefreshRates?: () => void;
  onUpdateRate?: (assetType: string, newPrice: number) => void;
  selectedAssetForChart: string;
  onSelectAssetForChart: (assetType: string) => void;
  isDayTheme?: boolean;
  settings?: AppSettings;
  onUpdateSettings?: (settings: AppSettings) => void;
}

export const MazanehBoard: React.FC<MazanehBoardProps> = ({
  rates,
  propGoldRate18k,
  isFetchingRates = false,
  onRefreshRates,
  onUpdateRate,
  selectedAssetForChart,
  onSelectAssetForChart,
  isDayTheme = false,
  settings,
  onUpdateSettings,
}) => {
  const { currencyLabel, currencySymbol, fromToman, toToman, formatCurrency } = useCurrency();
  const [boardView, setBoardView] = useState<'cards' | 'table' | 'bubble' | 'calc'>('cards');
  const [editingAsset, setEditingAsset] = useState<string | null>(null);
  const [manualPriceInput, setManualPriceInput] = useState<{ [key: string]: string }>({});
  const [copiedBroadcast, setCopiedBroadcast] = useState(false);
  const [copyRateId, setCopyRateId] = useState<string | null>(null);
  const [showQuickSpreadModal, setShowQuickSpreadModal] = useState<boolean>(false);

  // Quick Spread States for Local Adjustment
  const [quickBuyType, setQuickBuyType] = useState<'percent' | 'fixed_toman'>(settings?.goldBuySpreadType || 'percent');
  const [quickBuyPercent, setQuickBuyPercent] = useState<number>(settings?.goldBuyDiscountPercent ?? 1.5);
  const [quickBuyFixed, setQuickBuyFixed] = useState<number>(settings?.goldBuyDiscountFixedToman ?? 50000);
  const [quickSellType, setQuickSellType] = useState<'percent' | 'fixed_toman'>(settings?.goldSellSpreadType || 'percent');
  const [quickSellPercent, setQuickSellPercent] = useState<number>(settings?.goldSellMarkupPercent ?? 0.8);
  const [quickSellFixed, setQuickSellFixed] = useState<number>(settings?.goldSellMarkupFixedToman ?? 30000);

  // Quick Mazaneh Live Converter State
  const [calcMode, setCalcMode] = useState<'mazaneh_to_18k' | '18k_to_mazaneh' | 'carat_converter' | 'ounce_formula'>('mazaneh_to_18k');
  const [calcInputMazaneh, setCalcInputMazaneh] = useState<string>('');
  const [calcInput18k, setCalcInput18k] = useState<string>('');
  const [calcWeight, setCalcWeight] = useState<string>('10');
  const [calcSourceCarat, setCalcSourceCarat] = useState<string>('705');
  const [calcTargetCarat, setCalcTargetCarat] = useState<string>('750');
  const [calcOunceUSD, setCalcOunceUSD] = useState<string>('2715');
  const [calcDollarIRR, setCalcDollarIRR] = useState<string>('93500');

  // Rates lookup
  const gold18kPrice = propGoldRate18k || rates.find(r => r.assetType === 'gold_18k')?.price || 19040000;
  const mazanehPrice = rates.find(r => r.assetType === 'mazaneh')?.price || Math.round(gold18kPrice * 4.3318);
  const gold24kPrice = rates.find(r => r.assetType === 'gold_24k')?.price || Math.round(gold18kPrice * (24 / 18));
  const emamiPrice = rates.find(r => r.assetType === 'coin_emami')?.price || 51800000;
  const baharPrice = rates.find(r => r.assetType === 'coin_bahar')?.price || 46200000;
  const halfCoinPrice = rates.find(r => r.assetType === 'coin_half')?.price || 26800000;
  const quarterCoinPrice = rates.find(r => r.assetType === 'coin_quarter')?.price || 16500000;
  const gramCoinPrice = rates.find(r => r.assetType === 'coin_gram')?.price || 8500000;
  const usdPrice = rates.find(r => r.assetType === 'usd_irr')?.price || 93500;
  const ouncePrice = rates.find(r => r.assetType === 'ounce_usd')?.price || 2715;

  // Helper for computing buy discount and sell markup for any asset based on current settings
  const getBuyAndSellEstimates = (rate: GoldRate) => {
    const isUSD = rate.assetType === 'ounce_usd';
    if (isUSD) {
      return { buy: rate.price, sell: rate.price, discountAmount: 0, markupAmount: 0, isCalculated: false };
    }

    const isGold = rate.assetType === 'gold_18k' || rate.assetType === 'mazaneh' || rate.assetType === 'gold_24k';
    const isCoin = rate.assetType.startsWith('coin_');

    let discountAmount = 0;
    let markupAmount = 0;

    if (isGold) {
      const buyType = settings?.goldBuySpreadType || 'percent';
      const buyPercent = settings?.goldBuyDiscountPercent ?? 1.5;
      const buyFixed = settings?.goldBuyDiscountFixedToman ?? 50000;

      const sellType = settings?.goldSellSpreadType || 'percent';
      const sellPercent = settings?.goldSellMarkupPercent ?? 0.8;
      const sellFixed = settings?.goldSellMarkupFixedToman ?? 30000;

      if (rate.assetType === 'gold_18k') {
        discountAmount = buyType === 'percent' ? Math.round(rate.price * (buyPercent / 100)) : buyFixed;
        markupAmount = sellType === 'percent' ? Math.round(rate.price * (sellPercent / 100)) : sellFixed;
      } else if (rate.assetType === 'mazaneh') {
        discountAmount = buyType === 'percent' ? Math.round(rate.price * (buyPercent / 100)) : Math.round(buyFixed * 4.331802);
        markupAmount = sellType === 'percent' ? Math.round(rate.price * (sellPercent / 100)) : Math.round(sellFixed * 4.331802);
      } else if (rate.assetType === 'gold_24k') {
        discountAmount = buyType === 'percent' ? Math.round(rate.price * (buyPercent / 100)) : Math.round(buyFixed * (24 / 18));
        markupAmount = sellType === 'percent' ? Math.round(rate.price * (sellPercent / 100)) : Math.round(sellFixed * (24 / 18));
      }
    } else if (isCoin) {
      discountAmount = settings?.coinBuyDiscountFixedToman ?? 200000;
      markupAmount = settings?.coinSellMarkupFixedToman ?? 150000;
    } else {
      discountAmount = Math.round(rate.price * 0.005);
      markupAmount = Math.round(rate.price * 0.005);
    }

    const buy = Math.max(0, rate.price - discountAmount);
    const sell = rate.price + markupAmount;

    return { buy, sell, discountAmount, markupAmount, isCalculated: true };
  };

  const handleSaveQuickSpread = () => {
    if (settings && onUpdateSettings) {
      const updated: AppSettings = {
        ...settings,
        goldBuySpreadType: quickBuyType,
        goldBuyDiscountPercent: quickBuyPercent,
        goldBuyDiscountFixedToman: quickBuyFixed,
        goldSellSpreadType: quickSellType,
        goldSellMarkupPercent: quickSellPercent,
        goldSellMarkupFixedToman: quickSellFixed,
      };
      onUpdateSettings(updated);
    }
    setShowQuickSpreadModal(false);
  };

  // ==========================================
  // COIN BUBBLE (حباب سکه) CALCULATIONS
  // Standard weights & 900 purity (21.6 carat = 900/750 = 1.2 equivalent of 18k)
  // Gold Value = Weight * (900/750) * Gold18kPricePerGram
  // ==========================================
  const coinsBubbleData = [
    {
      id: 'coin_emami',
      title: 'سکه تمام طرح جدید (امامی)',
      weight: 8.133,
      purity: 900,
      marketPrice: emamiPrice,
      rawGoldValue: Math.round(8.133 * (900 / 750) * gold18kPrice),
      changePercent: rates.find(r => r.assetType === 'coin_emami')?.changePercent || 0.15,
    },
    {
      id: 'coin_bahar',
      title: 'سکه تمام طرح قدیم (بهار آزادی)',
      weight: 8.133,
      purity: 900,
      marketPrice: baharPrice,
      rawGoldValue: Math.round(8.133 * (900 / 750) * gold18kPrice),
      changePercent: rates.find(r => r.assetType === 'coin_bahar')?.changePercent || 0,
    },
    {
      id: 'coin_half',
      title: 'نیم سکه بهار آزادی',
      weight: 4.066,
      purity: 900,
      marketPrice: halfCoinPrice,
      rawGoldValue: Math.round(4.066 * (900 / 750) * gold18kPrice),
      changePercent: rates.find(r => r.assetType === 'coin_half')?.changePercent || 0.2,
    },
    {
      id: 'coin_quarter',
      title: 'ربع سکه بهار آزادی',
      weight: 2.033,
      purity: 900,
      marketPrice: quarterCoinPrice,
      rawGoldValue: Math.round(2.033 * (900 / 750) * gold18kPrice),
      changePercent: rates.find(r => r.assetType === 'coin_quarter')?.changePercent || 0.5,
    },
    {
      id: 'coin_gram',
      title: 'سکه یک گرمی بانک مرکزی',
      weight: 1.016,
      purity: 900,
      marketPrice: gramCoinPrice,
      rawGoldValue: Math.round(1.016 * (900 / 750) * gold18kPrice),
      changePercent: rates.find(r => r.assetType === 'coin_gram')?.changePercent || 0.1,
    },
  ].map(coin => {
    const bubbleAmount = coin.marketPrice - coin.rawGoldValue;
    const bubblePercent = coin.marketPrice > 0 ? Number(((bubbleAmount / coin.marketPrice) * 100).toFixed(1)) : 0;
    return {
      ...coin,
      bubbleAmount,
      bubblePercent,
      riskLevel: bubblePercent > 28 ? 'high' : bubblePercent > 16 ? 'medium' : 'low',
    };
  });

  const handleManualPriceSave = (assetType: string) => {
    const rawVal = manualPriceInput[assetType];
    if (!rawVal) return;
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    const englishStr = String(rawVal).replace(/[۰-۹]/g, (w) => String(persianDigits.indexOf(w))).replace(/,/g, '').trim();
    const val = Number(englishStr);
    if (val && val > 0 && onUpdateRate) {
      const isUSD = assetType === 'ounce_usd';
      const valToSave = isUSD ? val : toToman(val);
      onUpdateRate(assetType, valToSave);
      setManualPriceInput(prev => ({ ...prev, [assetType]: '' }));
      setEditingAsset(null);
    }
  };

  const handleCopySingleRate = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopyRateId(id);
    setTimeout(() => setCopyRateId(null), 2000);
  };

  // Generate Telegram / WhatsApp formatted message
  const handleCopyBroadcastText = () => {
    const today = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full' }).format(new Date());
    const time = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });

    const g18Obj = rates.find(r => r.assetType === 'gold_18k') || { assetType: 'gold_18k', price: gold18kPrice, title: 'طلای ۱۸ عیار', changePercent: 0, changeAmount: 0, lastUpdated: '', source: '' };
    const mazObj = rates.find(r => r.assetType === 'mazaneh') || { assetType: 'mazaneh', price: mazanehPrice, title: 'مظنه آبشده', changePercent: 0, changeAmount: 0, lastUpdated: '', source: '' };
    const emamiObj = rates.find(r => r.assetType === 'coin_emami') || { assetType: 'coin_emami', price: emamiPrice, title: 'سکه تمام طرح جدید', changePercent: 0, changeAmount: 0, lastUpdated: '', source: '' };

    const g18Est = getBuyAndSellEstimates(g18Obj);
    const mazEst = getBuyAndSellEstimates(mazObj);
    const emamiEst = getBuyAndSellEstimates(emamiObj);

    const text = `📊 *تابلوی مظنه و نرخ لحظه‌ای طلا و سکه*
📅 تاریخ: ${today} - ساعت: ${time}

🪙 *مظنه آبشده (مثقال):* ${fromToman(mazanehPrice).toLocaleString('fa-IR')} ${currencyLabel}
   🔻 خرید از مشتری: ${fromToman(mazEst.buy).toLocaleString('fa-IR')} | 🔺 فروش: ${fromToman(mazEst.sell).toLocaleString('fa-IR')}

✨ *طلای ۱۸ عیار (گرم):* ${fromToman(gold18kPrice).toLocaleString('fa-IR')} ${currencyLabel}
   🔻 خرید از مشتری: ${fromToman(g18Est.buy).toLocaleString('fa-IR')} | 🔺 فروش: ${fromToman(g18Est.sell).toLocaleString('fa-IR')}

👑 *طلای ۲۴ عیار (گرم):* ${fromToman(gold24kPrice).toLocaleString('fa-IR')} ${currencyLabel}

🥇 *سکه تمام طرح جدید (امامی):* ${fromToman(emamiPrice).toLocaleString('fa-IR')} ${currencyLabel}
   🔻 خرید: ${fromToman(emamiEst.buy).toLocaleString('fa-IR')} | 🔺 فروش: ${fromToman(emamiEst.sell).toLocaleString('fa-IR')}
🥈 *سکه تمام بهار آزادی:* ${fromToman(baharPrice).toLocaleString('fa-IR')} ${currencyLabel}
🪙 *نیم سکه بهار آزادی:* ${fromToman(halfCoinPrice).toLocaleString('fa-IR')} ${currencyLabel}
💰 *ربع سکه بهار آزادی:* ${fromToman(quarterCoinPrice).toLocaleString('fa-IR')} ${currencyLabel}
🔹 *سکه یک گرمی:* ${fromToman(gramCoinPrice).toLocaleString('fa-IR')} ${currencyLabel}

💵 *دلار بازار آزاد:* ${fromToman(usdPrice).toLocaleString('fa-IR')} ${currencyLabel}
🌍 *انس جهانی طلا:* $${ouncePrice.toLocaleString('fa-IR')}

⚖️ *${settings?.storeName || 'سیستم مدیریت و حسابداری زرگری'}*`;

    navigator.clipboard.writeText(text);
    setCopiedBroadcast(true);
    setTimeout(() => setCopiedBroadcast(false), 3000);
  };

  // Formula Calculations for Live Converter
  const computed18kFromMazaneh = Number(calcInputMazaneh) ? Math.round(Number(calcInputMazaneh) / 4.331802) : 0;
  const computedMazanehFrom18k = Number(calcInput18k) ? Math.round(Number(calcInput18k) * 4.331802) : 0;
  
  const w = Number(calcWeight) || 0;
  const sC = Number(calcSourceCarat) || 705;
  const tC = Number(calcTargetCarat) || 750;
  const convertedCaratWeight = tC > 0 ? Number(((w * sC) / tC).toFixed(3)) : 0;

  const oUSD = Number(calcOunceUSD) || 0;
  const dIRR = Number(calcDollarIRR) || 0;
  const computedMazanehFromOunce = (oUSD > 0 && dIRR > 0) ? Math.round((oUSD * dIRR * 4.331802) / 31.1034768) : 0;
  const computed18kFromOunce = computedMazanehFromOunce > 0 ? Math.round(computedMazanehFromOunce / 4.331802) : 0;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-lg relative overflow-hidden">
      {/* Glow background accent */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-md shadow-amber-500/20">
              <Coins size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                تابلوی تخصصی مظنه و مسکوکات طلا
                <span className="flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  همگام با TGJU
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                مظنه آبشده، طلای ۱۸ و ۲۴ عیار، تحلیل لحظه‌ای حباب مسکوکات و فرمول‌های تبدیل زرگری
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls & Tab Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View Switcher Tabs */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setBoardView('cards')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                boardView === 'cards'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers size={14} />
              <span>کارت‌های مظنه</span>
            </button>
            <button
              onClick={() => setBoardView('table')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                boardView === 'table'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SlidersHorizontal size={14} />
              <span>تابلوی متمرکز</span>
            </button>
            <button
              onClick={() => setBoardView('bubble')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                boardView === 'bubble'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles size={14} />
              <span>حباب مسکوکات</span>
            </button>
            <button
              onClick={() => {
                setCalcMode('mazaneh_to_18k');
                setBoardView('calc');
              }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                boardView === 'calc'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Calculator size={14} />
              <span>فرمول زرگری</span>
            </button>
          </div>

          {/* Copy Broadcast Button for Telegram / Social Media */}
          <button
            onClick={handleCopyBroadcastText}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-all active:scale-95 cursor-pointer"
            title="کپی متن مرتب مظنه امروز جهت ارسال به تلگرام، واتساپ یا مشتریان"
          >
            {copiedBroadcast ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} className="text-amber-400" />}
            <span>{copiedBroadcast ? 'متن مظنه کپی شد ✓' : 'کپی متن مظنه (تلگرام)'}</span>
          </button>

          {/* Quick Margin & Spread Settings Button */}
          {onUpdateSettings && (
            <button
              onClick={() => setShowQuickSpreadModal(!showQuickSpreadModal)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all active:scale-95 cursor-pointer ${
                showQuickSpreadModal 
                  ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold' 
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-500/30'
              }`}
              title="تنظیم سریع درصد ارزان‌تر خریدن و گران‌تر فروختن طلا"
            >
              <ArrowRightLeft size={14} />
              <span>تنظیم اسپرد خرید/فروش</span>
            </button>
          )}

          {/* Refresh Rates */}
          {onRefreshRates && (
            <button
              onClick={onRefreshRates}
              disabled={isFetchingRates}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl text-xs font-medium border border-amber-500/30 transition-all disabled:opacity-50 active:scale-95 cursor-pointer"
              title="دریافت زنده مظنه و نرخ‌ها از اتحادیه طلا"
            >
              <RefreshCw size={14} className={isFetchingRates ? 'animate-spin text-amber-400' : ''} />
            </button>
          )}
        </div>
      </div>

      {/* ========================================== */}
      {/* QUICK SPREAD & MARGIN ADJUSTMENT PANEL */}
      {/* ========================================== */}
      {showQuickSpreadModal && (
        <div className="mt-4 bg-slate-950 border border-amber-500/40 rounded-2xl p-4 sm:p-5 shadow-2xl text-xs space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ArrowRightLeft size={16} className="text-amber-400" />
              <h3 className="font-bold text-slate-100 text-xs sm:text-sm">
                تنظیم سریع حاشیه سود و اسپرد خرید / فروش طلا
              </h3>
            </div>
            <button
              onClick={() => setShowQuickSpreadModal(false)}
              className="text-slate-400 hover:text-slate-200 text-xs px-2 py-1 bg-slate-900 rounded-lg"
            >
              بستن ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Quick Buy Discount */}
            <div className="bg-slate-900/90 border border-rose-500/30 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-rose-400 font-bold text-xs">
                <span className="flex items-center gap-1.5">
                  <ArrowDownCircle size={14} />
                  ارزان‌تر خریدن طلا از مشتری (تخفیف خرید)
                </span>
                <span className="font-mono text-rose-300">
                  {quickBuyType === 'percent' ? `${quickBuyPercent}%` : `${quickBuyFixed.toLocaleString('fa-IR')} تومان`}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setQuickBuyType('percent')}
                  className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-bold ${
                    quickBuyType === 'percent' ? 'bg-rose-950 text-rose-300 border border-rose-500' : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  درصدی (%)
                </button>
                <button
                  type="button"
                  onClick={() => setQuickBuyType('fixed_toman')}
                  className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-bold ${
                    quickBuyType === 'fixed_toman' ? 'bg-rose-950 text-rose-300 border border-rose-500' : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  تومان بر گرم
                </button>
              </div>
              {quickBuyType === 'percent' ? (
                <div className="space-y-1">
                  <input
                    type="range"
                    min="0"
                    max="6"
                    step="0.1"
                    value={quickBuyPercent}
                    onChange={(e) => setQuickBuyPercent(Number(e.target.value))}
                    className="w-full accent-rose-500 h-1.5 bg-slate-950 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>۰٪</span>
                    <span>۱.۵٪ (استاندارد)</span>
                    <span>۶٪</span>
                  </div>
                </div>
              ) : (
                <input
                  type="number"
                  step="5000"
                  value={quickBuyFixed}
                  onChange={(e) => setQuickBuyFixed(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-slate-100 text-xs"
                  placeholder="۵۰,۰۰۰"
                />
              )}
            </div>

            {/* Quick Sell Markup */}
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-emerald-400 font-bold text-xs">
                <span className="flex items-center gap-1.5">
                  <TrendingUp size={14} />
                  گران‌تر فروختن طلا به مشتری (مارک‌آپ فروش)
                </span>
                <span className="font-mono text-emerald-300">
                  {quickSellType === 'percent' ? `${quickSellPercent}%` : `${quickSellFixed.toLocaleString('fa-IR')} تومان`}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setQuickSellType('percent')}
                  className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-bold ${
                    quickSellType === 'percent' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500' : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  درصدی (%)
                </button>
                <button
                  type="button"
                  onClick={() => setQuickSellType('fixed_toman')}
                  className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-bold ${
                    quickSellType === 'fixed_toman' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500' : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  تومان بر گرم
                </button>
              </div>
              {quickSellType === 'percent' ? (
                <div className="space-y-1">
                  <input
                    type="range"
                    min="0"
                    max="6"
                    step="0.1"
                    value={quickSellPercent}
                    onChange={(e) => setQuickSellPercent(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-1.5 bg-slate-950 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>۰٪</span>
                    <span>۰.۸٪ (استاندارد)</span>
                    <span>۶٪</span>
                  </div>
                </div>
              ) : (
                <input
                  type="number"
                  step="5000"
                  value={quickSellFixed}
                  onChange={(e) => setQuickSellFixed(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-slate-100 text-xs"
                  placeholder="۳۰,۰۰۰"
                />
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-slate-400">
              تغییرات فوق بلافاصله در تابلوی مظنه و فاکتورها اعمال می‌گردد.
            </span>
            <button
              type="button"
              onClick={handleSaveQuickSpread}
              className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-md transition-all active:scale-95 cursor-pointer"
            >
              ذخیره و اعمال در تابلوی مظنه
            </button>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 1. CARDS GRID VIEW */}
      {/* ========================================== */}
      {boardView === 'cards' && (
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rates.map((rate) => {
            const isPositive = rate.changePercent >= 0;
            const isSelected = selectedAssetForChart === rate.assetType;
            const isEditing = editingAsset === rate.assetType;
            const isUSD = rate.assetType === 'ounce_usd';

            // Goldsmith Buy & Sell Estimates based on configured spread
            const { buy: buyEstimate, sell: sellEstimate, discountAmount, markupAmount, isCalculated } = getBuyAndSellEstimates(rate);

            return (
              <div 
                key={rate.assetType}
                onClick={() => onSelectAssetForChart(rate.assetType)}
                className={`bg-slate-950/80 border rounded-2xl p-4 transition-all shadow-sm relative overflow-hidden cursor-pointer group ${
                  isSelected 
                    ? (isDayTheme ? 'border-blue-900 ring-2 ring-blue-900/30 bg-slate-900' : 'border-amber-500 ring-2 ring-amber-500/30 bg-slate-900')
                    : 'border-slate-800/90 hover:border-amber-500/50 hover:bg-slate-900/90'
                }`}
              >
                {/* Top Badge & Change */}
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span className="font-bold text-slate-100 flex items-center gap-1.5">
                    {rate.title}
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                    )}
                  </span>
                  <span className={`flex items-center gap-0.5 text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg ${
                    isPositive ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' : 'text-rose-400 bg-rose-500/10 border border-rose-500/20'
                  }`}>
                    {isPositive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                    {Math.abs(rate.changePercent)}%
                  </span>
                </div>

                {/* Primary Price */}
                <div className="my-2">
                  <div className="text-2xl font-black text-amber-300 font-mono tracking-tight flex items-baseline justify-between">
                    <span>
                      {(isUSD ? rate.price : fromToman(rate.price)).toLocaleString('fa-IR')}
                    </span>
                    <span className="text-xs text-slate-400 font-sans font-normal">
                      {isUSD ? '$' : currencyLabel}
                    </span>
                  </div>
                  {rate.changeAmount !== 0 && (
                    <div className="text-[11px] font-mono mt-1 text-slate-400 flex items-center justify-between">
                      <span className="text-slate-500">تغییر نسبت به دیروز:</span>
                      <span className={isPositive ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {isPositive ? '+' : ''}{(isUSD ? rate.changeAmount : fromToman(rate.changeAmount)).toLocaleString('fa-IR')} {isUSD ? '$' : currencySymbol}
                      </span>
                    </div>
                  )}
                </div>

                {/* Buy & Sell Estimated Spread for Jeweler */}
                {!isUSD && isCalculated && (
                  <div className="grid grid-cols-2 gap-1.5 bg-slate-900/90 p-2 rounded-xl border border-slate-800 text-[10px] font-mono mt-2.5">
                    <div className="text-right">
                      <div className="flex items-center justify-between">
                        <span className="text-rose-400/90 font-sans">خرید از مشتری:</span>
                        {discountAmount > 0 && (
                          <span className="text-[9px] text-rose-400">-{fromToman(discountAmount).toLocaleString('fa-IR')}</span>
                        )}
                      </div>
                      <span className="text-slate-200 font-bold block mt-0.5">{fromToman(buyEstimate).toLocaleString('fa-IR')}</span>
                    </div>
                    <div className="text-left border-r border-slate-800 pr-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-emerald-400/90 font-sans">فروش پایه:</span>
                        {markupAmount > 0 && (
                          <span className="text-[9px] text-emerald-400">+{fromToman(markupAmount).toLocaleString('fa-IR')}</span>
                        )}
                      </div>
                      <span className="text-amber-200 font-bold block mt-0.5">{fromToman(sellEstimate).toLocaleString('fa-IR')}</span>
                    </div>
                  </div>
                )}

                {/* Bottom Footer & Manual Adjust */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-800/80">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopySingleRate(rate.assetType, `${rate.title}: ${(isUSD ? rate.price : fromToman(rate.price)).toLocaleString('fa-IR')} ${isUSD ? '$' : currencyLabel}`);
                    }}
                    className="hover:text-slate-300 flex items-center gap-1 transition-colors"
                  >
                    {copyRateId === rate.assetType ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    <span>{copyRateId === rate.assetType ? 'کپی شد' : 'کپی'}</span>
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingAsset(isEditing ? null : rate.assetType);
                    }}
                    className="text-amber-400/90 hover:text-amber-300 font-medium hover:underline text-[11px]"
                  >
                    {isEditing ? 'بستن' : 'تغییر دستی'}
                  </button>
                </div>

                {/* Inline Manual Adjust Form */}
                {isEditing && (
                  <div 
                    onClick={(e) => e.stopPropagation()} 
                    className="mt-2.5 pt-2.5 border-t border-slate-800 flex gap-1 items-center"
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder={`قیمت دستی (${currencyLabel})...`}
                      value={manualPriceInput[rate.assetType] || ''}
                      onChange={(e) => setManualPriceInput({ ...manualPriceInput, [rate.assetType]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleManualPriceSave(rate.assetType);
                        }
                      }}
                      className="w-full bg-slate-950 border border-amber-500/50 rounded-lg px-2 py-1 text-xs font-mono text-slate-100 focus:outline-none focus:border-amber-400"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleManualPriceSave(rate.assetType)}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shrink-0"
                    >
                      <Check size={12} />
                      <span>ثبت</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================== */}
      {/* 2. CONSOLIDATED TABLE / TICKER VIEW */}
      {/* ========================================== */}
      {boardView === 'table' && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-semibold">
                <th className="py-3 px-4 rounded-r-xl">عنوان دارایی / مظنه</th>
                <th className="py-3 px-4">مظنه مرجع</th>
                <th className="py-3 px-4 text-rose-400">نرخ خرید شما (ارزان‌تر)</th>
                <th className="py-3 px-4 text-emerald-400">نرخ فروش شما (گران‌تر)</th>
                <th className="py-3 px-4">تغییر روز</th>
                <th className="py-3 px-4">درصد نوسان</th>
                <th className="py-3 px-4">منبع قیمت</th>
                <th className="py-3 px-4 text-center rounded-l-xl">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {rates.map((rate) => {
                const isPositive = rate.changePercent >= 0;
                const isUSD = rate.assetType === 'ounce_usd';
                const isSelected = selectedAssetForChart === rate.assetType;
                const { buy: buyEst, sell: sellEst, isCalculated } = getBuyAndSellEstimates(rate);

                return (
                  <tr 
                    key={rate.assetType}
                    onClick={() => onSelectAssetForChart(rate.assetType)}
                    className={`hover:bg-slate-800/40 transition-colors cursor-pointer ${
                      isSelected ? 'bg-amber-500/5 font-bold' : ''
                    }`}
                  >
                    <td className="py-3 px-4 text-slate-200 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      <span>{rate.title}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-amber-300 text-sm">
                      {(isUSD ? rate.price : fromToman(rate.price)).toLocaleString('fa-IR')}
                      <span className="text-[10px] text-slate-400 font-sans font-normal mr-1">
                        {isUSD ? '$' : currencyLabel}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-rose-300 font-bold">
                      {isUSD ? '-' : `${fromToman(buyEst).toLocaleString('fa-IR')} ${currencySymbol}`}
                    </td>
                    <td className="py-3 px-4 font-mono text-emerald-300 font-bold">
                      {isUSD ? '-' : `${fromToman(sellEst).toLocaleString('fa-IR')} ${currencySymbol}`}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <span className={isPositive ? 'text-emerald-400' : 'text-rose-400'}>
                        {isPositive ? '+' : ''}{(isUSD ? rate.changeAmount : fromToman(rate.changeAmount)).toLocaleString('fa-IR')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md font-mono text-[11px] font-bold ${
                        isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {Math.abs(rate.changePercent)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      {rate.source}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopySingleRate(rate.assetType, `${rate.title}: ${(isUSD ? rate.price : fromToman(rate.price)).toLocaleString('fa-IR')} ${isUSD ? '$' : currencyLabel}`);
                        }}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] inline-flex items-center gap-1 transition-all"
                      >
                        {copyRateId === rate.assetType ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                        <span>کپی</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ========================================== */}
      {/* 3. COIN BUBBLE & INTRINSIC GOLD VALUE VIEW */}
      {/* ========================================== */}
      {boardView === 'bubble' && (
        <div className="mt-5 space-y-4">
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3.5 flex items-start gap-3 text-xs text-amber-200">
            <Info size={18} className="shrink-0 mt-0.5 text-amber-400" />
            <div className="leading-relaxed">
              <strong>فرمول حباب سکه:</strong> ارزش واقعی طلای هر قطعه سکه بر مبنای وزن استاندارد و عیار ۹۰۰ (معادل ۲۱.۶ عیار یا ضریب ۱.۲ طلای ۱۸ عیار) محاسبه می‌شود. تفاضل قیمت بازار و ارزش ذاتی طلا، <strong>حباب سکه</strong> است.
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-semibold">
                  <th className="py-3 px-4 rounded-r-xl">نوع مسکوک</th>
                  <th className="py-3 px-4">وزن استاندارد</th>
                  <th className="py-3 px-4">قیمت بازار</th>
                  <th className="py-3 px-4">ارزش ذاتی طلای خالص</th>
                  <th className="py-3 px-4">حباب ریالی</th>
                  <th className="py-3 px-4">درصد حباب</th>
                  <th className="py-3 px-4 text-center rounded-l-xl">ریسک خرید</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {coinsBubbleData.map((coin) => (
                  <tr key={coin.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 text-slate-200 font-bold flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      <span>{coin.title}</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">
                      {coin.weight} گرم (عیار ۹۰۰)
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-amber-300">
                      {fromToman(coin.marketPrice).toLocaleString('fa-IR')} {currencyLabel}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">
                      {fromToman(coin.rawGoldValue).toLocaleString('fa-IR')} {currencyLabel}
                    </td>
                    <td className="py-3 px-4 font-mono text-rose-300 font-bold">
                      {fromToman(coin.bubbleAmount).toLocaleString('fa-IR')} {currencyLabel}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold">
                      <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        {coin.bubblePercent}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        coin.riskLevel === 'high' 
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : coin.riskLevel === 'medium'
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}>
                        {coin.riskLevel === 'high' ? 'حباب بالا (پرریسک)' : coin.riskLevel === 'medium' ? 'ریسک متوسط' : 'حباب منطقی'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 4. GOLDSMITH MAZANEH & FORMULA CALCULATOR */}
      {/* ========================================== */}
      {boardView === 'calc' && (
        <div className="mt-5 space-y-4">
          {/* Sub-Tabs for Calculation Types */}
          <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
            <button
              onClick={() => setCalcMode('mazaneh_to_18k')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                calcMode === 'mazaneh_to_18k' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              ۱. تبدیل مظنه (مثقال ۱۷) به گرم ۱۸ عیار
            </button>
            <button
              onClick={() => setCalcMode('18k_to_mazaneh')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                calcMode === '18k_to_mazaneh' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              ۲. تبدیل قیمت گرم ۱۸ عیار به مظنه مثقال
            </button>
            <button
              onClick={() => setCalcMode('carat_converter')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                calcMode === 'carat_converter' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              ۳. تبدیل عیارهای مختلف طلا به ۷۵۰ (معادل‌سنج)
            </button>
            <button
              onClick={() => setCalcMode('ounce_formula')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                calcMode === 'ounce_formula' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              ۴. محاسبه مظنه از انس جهانی ($) و دلار
            </button>
          </div>

          {/* Mode 1: Mazaneh to 18k */}
          {calcMode === 'mazaneh_to_18k' && (
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5 font-semibold">
                  مظنه مثقال آبشده (تومان):
                </label>
                <input
                  type="number"
                  placeholder={`مثلاً ${mazanehPrice}...`}
                  value={calcInputMazaneh}
                  onChange={(e) => setCalcInputMazaneh(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  فرمول: مظنه تقسیم بر ۴.۳۳۱۸۰۲ (یک مثقال = ۴.۶۰۸ گرم عیار ۷۰۵ معادل ۴.۳۳۱۸ گرم ۷۵۰)
                </span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl text-center">
                <span className="text-xs text-slate-400 block">قیمت هر گرم طلای ۱۸ عیار (۷۵۰):</span>
                <div className="text-2xl font-black text-amber-300 font-mono my-1">
                  {computed18kFromMazaneh > 0 ? fromToman(computed18kFromMazaneh).toLocaleString('fa-IR') : '۰'}
                  <span className="text-xs font-sans text-slate-400 mr-1.5 font-normal">{currencyLabel}</span>
                </div>
              </div>
            </div>
          )}

          {/* Mode 2: 18k to Mazaneh */}
          {calcMode === '18k_to_mazaneh' && (
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5 font-semibold">
                  قیمت هر گرم طلای ۱۸ عیار (تومان):
                </label>
                <input
                  type="number"
                  placeholder={`مثلاً ${gold18kPrice}...`}
                  value={calcInput18k}
                  onChange={(e) => setCalcInput18k(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  فرمول: قیمت گرم ۱۸ عیار ضرب در ۴.۳۳۱۸۰۲
                </span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl text-center">
                <span className="text-xs text-slate-400 block">مظنه معادل هر مثقال آبشده:</span>
                <div className="text-2xl font-black text-amber-300 font-mono my-1">
                  {computedMazanehFrom18k > 0 ? fromToman(computedMazanehFrom18k).toLocaleString('fa-IR') : '۰'}
                  <span className="text-xs font-sans text-slate-400 mr-1.5 font-normal">{currencyLabel}</span>
                </div>
              </div>
            </div>
          )}

          {/* Mode 3: Carat Equivalent */}
          {calcMode === 'carat_converter' && (
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">وزن اولیه (گرم):</label>
                  <input
                    type="number"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">عیار مبدا (مثلاً ۷۰۵ یا ۷۴۰):</label>
                  <input
                    type="number"
                    value={calcSourceCarat}
                    onChange={(e) => setCalcSourceCarat(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">عیار مقصد (پیش‌فرض ۷۵۰):</label>
                  <input
                    type="number"
                    value={calcTargetCarat}
                    onChange={(e) => setCalcTargetCarat(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-100"
                  />
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl text-center">
                <span className="text-xs text-slate-400 block">وزن خالص معادل در عیار {calcTargetCarat}:</span>
                <div className="text-2xl font-black text-amber-300 font-mono my-1">
                  {convertedCaratWeight.toLocaleString('fa-IR')}
                  <span className="text-xs font-sans text-slate-400 mr-1.5 font-normal">گرم</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  فرمول عیار زرگری: (وزن × عیار مبدا) ÷ عیار مقصد
                </span>
              </div>
            </div>
          )}

          {/* Mode 4: Ounce to Mazaneh */}
          {calcMode === 'ounce_formula' && (
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">انس جهانی طلا ($):</label>
                  <input
                    type="number"
                    value={calcOunceUSD}
                    onChange={(e) => setCalcOunceUSD(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-semibold">قیمت هر دلار (تومان):</label>
                  <input
                    type="number"
                    value={calcDollarIRR}
                    onChange={(e) => setCalcDollarIRR(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-100"
                  />
                </div>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl text-center space-y-2">
                <div>
                  <span className="text-xs text-slate-400 block">مظنه مثقال بر مبنای انس و دلار:</span>
                  <div className="text-xl font-black text-amber-300 font-mono">
                    {computedMazanehFromOunce > 0 ? fromToman(computedMazanehFromOunce).toLocaleString('fa-IR') : '۰'}
                    <span className="text-xs font-sans text-slate-400 mr-1 font-normal">{currencyLabel}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-800">
                  <span className="text-xs text-slate-400 block">قیمت هر گرم طلای ۱۸ عیار:</span>
                  <div className="text-lg font-bold text-slate-200 font-mono">
                    {computed18kFromOunce > 0 ? fromToman(computed18kFromOunce).toLocaleString('fa-IR') : '۰'}
                    <span className="text-xs font-sans text-slate-400 mr-1 font-normal">{currencyLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
