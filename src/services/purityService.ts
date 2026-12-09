/**
 * سرویس محاسبات عیار، مظنه و تبدیلات تخصصی طلا
 * Purity and Mazaneh Conversion Service
 */

// ثابت‌های طلا
export const STANDARD_PURITY = 750; // عیار ۱۸ استاندارد ایران
export const PURE_PURITY = 999.9;   // عیار ۲۴ شمش
export const MESGHAL_TO_GRAM = 4.6083; // هر مثقال ۴.۶۰۸۳ گرم است
export const OUNCE_TO_GRAM = 31.1034768; // هر اونس تروی ۳۱.۱۰۳۵ گرم

/**
 * تبدیل وزن یک قطعه طلا با هر عیاری به وزن معادل عیار ۱۸ (۷۵۰)
 * فرمول: (وزن * عیار) / ۷۵۰
 */
export function convertTo750Weight(weight: number, purity: number): number {
  if (!weight || weight <= 0) return 0;
  const p = purity || STANDARD_PURITY;
  const equivalent = (weight * p) / STANDARD_PURITY;
  return Number(equivalent.toFixed(4));
}

/**
 * تبدیل مظنه (قیمت یک مثقال طلای ۱۷ عیار یعنی ۷۰۵) به قیمت یک گرم طلای ۱۸ عیار (۷۵۰)
 * فرمول رسمی بازار طلا: مظنه / (۴.۳۳۱۸) یا مظنه / ۴.۶۰۸۳ * (۷۵۰ / ۷۰۵)
 */
export function mazanehTo18kGramPrice(mazanehPrice: number): number {
  if (!mazanehPrice || mazanehPrice <= 0) return 0;
  // ۴.۳۳۱۸ ضریب رسمی تبدیل مظنه به طلای ۱۸ عیار در بازار تهران و اصفهان است
  const gram18k = mazanehPrice / 4.3318;
  return Math.round(gram18k);
}

/**
 * تبدیل قیمت یک گرم طلای ۱۸ عیار به مظنه (یک مثقال طلای ۱۷ عیار)
 */
export function gram18kPriceToMazaneh(gram18kPrice: number): number {
  if (!gram18kPrice || gram18kPrice <= 0) return 0;
  const mazaneh = gram18kPrice * 4.3318;
  return Math.round(mazaneh);
}

/**
 * تبدیل قیمت طلای ۱۸ عیار به ۲۴ عیار (۹۹۹.۹)
 */
export function gram18kPriceTo24kPrice(gram18kPrice: number): number {
  if (!gram18kPrice || gram18kPrice <= 0) return 0;
  const price24k = (gram18kPrice / STANDARD_PURITY) * PURE_PURITY;
  return Math.round(price24k);
}

/**
 * محاسبه حباب سکه بر اساس وزن، عیار سکه (۹۰۰ یا ۲۱.۶ عیار)، قیمت اونس جهانی یا نرخ طلای داخلی
 * وزن سکه تمام بهار آزادی: ۸.۱۳۳ گرم با عیار ۹۰۰
 * وزن نیم سکه: ۴.۰۶۶ گرم
 * وزن ربع سکه: ۲.۰۳۳ گرم
 * وزن سکه گرمی: ۱.۰۱ گرم
 */
export function calculateCoinIntrinsicValue(coinType: 'emami' | 'half' | 'quarter' | 'gram', gram18kPrice: number): {
  intrinsicValue: number;
  goldWeightEquivalent750: number;
} {
  const coinSpecs = {
    emami: { weight: 8.133, purity: 900 },
    half: { weight: 4.066, purity: 900 },
    quarter: { weight: 2.033, purity: 900 },
    gram: { weight: 1.01, purity: 900 },
  };

  const spec = coinSpecs[coinType] || coinSpecs.emami;
  const equivalent750 = convertTo750Weight(spec.weight, spec.purity);
  const intrinsicValue = Math.round(equivalent750 * gram18kPrice);

  return {
    intrinsicValue,
    goldWeightEquivalent750: equivalent750,
  };
}
