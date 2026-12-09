/**
 * موتور جامع محاسبات طلا، اجرت، سود، مالیات و فاکتور
 * Gold Calculation Engine (Compliant with Iranian Gold Tax Regulations)
 */

import { convertTo750Weight } from './purityService';
import { AppSettings } from '../types';

export interface CalculationInput {
  netGoldWeight: number;            // وزن خالص طلا (گرم)
  purity: number;                   // عیار (پیش‌فرض ۷۵۰)
  goldRate18k: number;              // نرخ روز هر گرم طلای ۱۸ عیار (تومان)
  makingFee: number;                // مقدار اجرت (مثلاً ۱۲ برای ۱۲٪ یا ۵۰،۰۰۰ برای ۵۰ هزار تومان)
  makingFeeType: 'percent' | 'fixed_rial'; // نوع اجرت: درصدی یا ثابت ریالی بر هر گرم
  profitPercent: number;            // درصد سود (مثلاً ۷٪)
  taxPercent: number;               // درصد مالیات بر ارزش افزوده (طبق قانون، ۱۰٪ صرفاً روی سود + اجرت)
  discount: number;                 // مبلغ تخفیف (تومان)
}

export interface CalculationResult {
  equivalent750Weight: number;      // وزن معادل عیار ۷۵۰
  goldBasePrice: number;            // بهای طلای خام (وزن ۷۵۰ * نرخ طلا)
  makingFeeAmount: number;          // مبلغ کل اجرت ساخت
  makingFeePerGram: number;         // اجرت به ازای هر گرم
  profitAmount: number;             // مبلغ کل سود فروشنده
  taxAmount: number;                // مالیات بر ارزش افزوده (۱۰٪ اجرت + سود)
  totalBeforeDiscount: number;      // قیمت کل قبل از تخفیف
  discount: number;                 // تخفیف
  finalPrice: number;               // قیمت نهایی قابل پرداخت
  pricePerGramFinal: number;        // قیمت تمام‌شده هر گرم برای خریدار
}

/**
 * محاسبه دقیق قیمت یک قطعه طلا بر اساس فرمول استاندارد اتحادیه طلا و جواهر
 */
export function calculateGoldItemPrice(input: CalculationInput): CalculationResult {
  const {
    netGoldWeight = 0,
    purity = 750,
    goldRate18k = 0,
    makingFee = 0,
    makingFeeType = 'percent',
    profitPercent = 7,
    taxPercent = 10,
    discount = 0,
  } = input;

  if (netGoldWeight <= 0 || goldRate18k <= 0) {
    return {
      equivalent750Weight: 0,
      goldBasePrice: 0,
      makingFeeAmount: 0,
      makingFeePerGram: 0,
      profitAmount: 0,
      taxAmount: 0,
      totalBeforeDiscount: 0,
      discount: 0,
      finalPrice: 0,
      pricePerGramFinal: 0,
    };
  }

  // ۱. محاسبه وزن معادل ۱۸ عیار (۷۵۰)
  const equivalent750Weight = convertTo750Weight(netGoldWeight, purity);

  // ۲. ارزش طلای خام
  const goldBasePrice = equivalent750Weight * goldRate18k;

  // ۳. محاسبه اجرت ساخت
  let makingFeeAmount = 0;
  let makingFeePerGram = 0;
  if (makingFeeType === 'percent') {
    // اجرت درصدی از ارزش طلای خام
    makingFeeAmount = goldBasePrice * (makingFee / 100);
    makingFeePerGram = netGoldWeight > 0 ? makingFeeAmount / netGoldWeight : 0;
  } else {
    // اجرت مبلغ ثابت تومانی به ازای هر گرم
    makingFeeAmount = netGoldWeight * makingFee;
    makingFeePerGram = makingFee;
  }

  // ۴. محاسبه سود فروشنده (معمولاً ۷ درصد از مجموع ارزش طلای خام + اجرت)
  const baseForProfit = goldBasePrice + makingFeeAmount;
  const profitAmount = baseForProfit * (profitPercent / 100);

  // ۵. محاسبه مالیات بر ارزش افزوده (طبق قانون جدید: ۱۰٪ فقط بر مجموع اجرت + سود)
  // اصل طلا از مالیات بر ارزش افزوده معاف است
  const taxBase = makingFeeAmount + profitAmount;
  const taxAmount = taxBase * (taxPercent / 100);

  // ۶. جمع کل
  const totalBeforeDiscount = goldBasePrice + makingFeeAmount + profitAmount + taxAmount;
  const finalPrice = Math.max(0, Math.round(totalBeforeDiscount - discount));
  const pricePerGramFinal = netGoldWeight > 0 ? Math.round(finalPrice / netGoldWeight) : 0;

  return {
    equivalent750Weight,
    goldBasePrice: Math.round(goldBasePrice),
    makingFeeAmount: Math.round(makingFeeAmount),
    makingFeePerGram: Math.round(makingFeePerGram),
    profitAmount: Math.round(profitAmount),
    taxAmount: Math.round(taxAmount),
    totalBeforeDiscount: Math.round(totalBeforeDiscount),
    discount: Math.round(discount),
    finalPrice,
    pricePerGramFinal,
  };
}

/**
 * محاسبه نرخ موثر خرید طلا از مشتری (با اعمال تخفیف/اسپرد تنظیمی زرگر)
 */
export function calculateGoldBuyPrice(
  baseRate18k: number,
  settings?: Partial<AppSettings>
): {
  effectiveBuyRate: number;
  discountAmount: number;
  discountPercent: number;
} {
  if (!baseRate18k || baseRate18k <= 0) {
    return { effectiveBuyRate: 0, discountAmount: 0, discountPercent: 0 };
  }

  const spreadType = settings?.goldBuySpreadType || 'percent';
  const discountPercent = settings?.goldBuyDiscountPercent ?? 1.5;
  const discountFixedToman = settings?.goldBuyDiscountFixedToman ?? 50000;

  let discountAmount = 0;
  if (spreadType === 'percent') {
    discountAmount = Math.round(baseRate18k * (discountPercent / 100));
  } else {
    discountAmount = Math.round(discountFixedToman);
  }

  const effectiveBuyRate = Math.max(0, baseRate18k - discountAmount);
  const actualPercent = baseRate18k > 0 ? Number(((discountAmount / baseRate18k) * 100).toFixed(2)) : 0;

  return {
    effectiveBuyRate,
    discountAmount,
    discountPercent: actualPercent,
  };
}

/**
 * محاسبه نرخ موثر فروش طلا به مشتری (با اعمال مارک‌آپ/اسپرد تنظیمی زرگر)
 */
export function calculateGoldSellPrice(
  baseRate18k: number,
  settings?: Partial<AppSettings>
): {
  effectiveSellRate: number;
  markupAmount: number;
  markupPercent: number;
} {
  if (!baseRate18k || baseRate18k <= 0) {
    return { effectiveSellRate: 0, markupAmount: 0, markupPercent: 0 };
  }

  const spreadType = settings?.goldSellSpreadType || 'percent';
  const markupPercent = settings?.goldSellMarkupPercent ?? 0.8;
  const markupFixedToman = settings?.goldSellMarkupFixedToman ?? 30000;

  let markupAmount = 0;
  if (spreadType === 'percent') {
    markupAmount = Math.round(baseRate18k * (markupPercent / 100));
  } else {
    markupAmount = Math.round(markupFixedToman);
  }

  const effectiveSellRate = baseRate18k + markupAmount;
  const actualPercent = baseRate18k > 0 ? Number(((markupAmount / baseRate18k) * 100).toFixed(2)) : 0;

  return {
    effectiveSellRate,
    markupAmount,
    markupPercent: actualPercent,
  };
}

/**
 * محاسبه خلاصه کامل اسپرد و حاشیه سود خرید و فروش طلا
 */
export function calculateGoldSpreadSummary(
  baseRate18k: number,
  settings?: Partial<AppSettings>
): {
  baseRate18k: number;
  effectiveBuyRate: number;
  effectiveSellRate: number;
  spreadPerGram: number;
  spreadPerMesghal: number;
  buyDiscountAmount: number;
  sellMarkupAmount: number;
  profitMarginPercent: number;
} {
  const buy = calculateGoldBuyPrice(baseRate18k, settings);
  const sell = calculateGoldSellPrice(baseRate18k, settings);
  const spreadPerGram = sell.effectiveSellRate - buy.effectiveBuyRate;
  const spreadPerMesghal = Math.round(spreadPerGram * 4.331802);
  const profitMarginPercent = buy.effectiveBuyRate > 0 
    ? Number(((spreadPerGram / buy.effectiveBuyRate) * 100).toFixed(2))
    : 0;

  return {
    baseRate18k,
    effectiveBuyRate: buy.effectiveBuyRate,
    effectiveSellRate: sell.effectiveSellRate,
    spreadPerGram,
    spreadPerMesghal,
    buyDiscountAmount: buy.discountAmount,
    sellMarkupAmount: sell.markupAmount,
    profitMarginPercent,
  };
}

/**
 * محاسبه ارزش طلای کهنه / مستعمل / آب‌شده برای تعویض یا خرید از مشتری
 */
export function calculateScrapOrTradeInGold(
  weight: number,
  purity: number,
  goldRate18k: number,
  deductionPercent: number = 0, // کسر ذوب یا ناخالصی (در صورت وجود)
  customBuyRate?: number
): {
  equivalent750Weight: number;
  ratePerGram: number;
  totalValue: number;
} {
  const effectiveWeight = weight * (1 - deductionPercent / 100);
  const equivalent750Weight = convertTo750Weight(effectiveWeight, purity);
  const rateToUse = (customBuyRate && customBuyRate > 0) ? customBuyRate : goldRate18k;
  const totalValue = Math.round(equivalent750Weight * rateToUse);

  return {
    equivalent750Weight,
    ratePerGram: rateToUse,
    totalValue,
  };
}
