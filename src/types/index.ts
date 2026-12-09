export type AppView = 
  | 'dashboard' 
  | 'sales' 
  | 'invoices' 
  | 'purchases' 
  | 'inventory' 
  | 'contacts' 
  | 'debts'
  | 'accounts'
  | 'treasury' 
  | 'accounting' 
  | 'workshop' 
  | 'calculator' 
  | 'reports' 
  | 'settings'
  | 'profile'
  | 'developer_info';

export * from './trayAudit';

export type GoldAssetType = 
  | 'gold_18k'     // طلای ۱۸ عیار (۷۵۰)
  | 'gold_24k'     // طلای ۲۴ عیار (۹۹۹.۹)
  | 'mazaneh'      // مظنه / مثقال طلا
  | 'ounce_usd'    // انس جهانی طلا (دلار)
  | 'coin_emami'   // سکه تمام طرح جدید (امامی)
  | 'coin_bahar'   // سکه تمام بهار آزادی
  | 'coin_half'    // نیم سکه
  | 'coin_quarter' // ربع سکه
  | 'coin_gram'    // سکه گرمی
  | 'usd_irr';     // دلار آزاد

export interface GoldRate {
  assetType: GoldAssetType;
  title: string;
  price: number;              // قیمت به تومان یا دلار برای انس
  changePercent: number;      // درصد تغییر نسبت به روز قبل
  changeAmount: number;
  lastUpdated: string;
  source: string;
  history?: { time: string; price: number }[];
}

export type ProductCategory = 
  | 'ring'        // انگشتر
  | 'necklace'    // گردنبند
  | 'bracelet'    // دستبند
  | 'earring'     // گوشواره
  | 'bangle'      // النگو
  | 'pendant'     // مدال / آویز
  | 'set'         // سرویس / نیم‌ست
  | 'melted_gold' // طلای آب‌شده
  | 'bullion'     // شمش طلا
  | 'coin'        // مسکوکات
  | 'jewelry'     // جواهرات سنگ‌دار
  | 'currency'    // ارز و اسکناس خارجی
  | 'gemstone'    // گوهر و سنگ‌های قیمتی
  | 'silver'      // نقره‌جات و شمش نقره
  | 'jewelry_service' // خدمات طلا و ساخت
  | 'miscellaneous'; // سایر / متفرقه

export type GoldProductType = 
  | 'manufactured'  // طلای ساخته‌شده نو
  | 'scrap'         // طلای دست‌دوم / کهنه
  | 'melted'        // طلای آب‌شده
  | 'bullion'       // شمش
  | 'coin'          // سکه
  | 'jewelry'       // جواهر
  | 'currency'      // ارز
  | 'gemstone'      // سنگ و گوهر
  | 'silver';       // نقره

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: ProductCategory;
  goldType: GoldProductType;
  weight: number;             // وزن کل به گرم (برای طلا و فلزات)
  stoneWeight: number;        // وزن سنگ/نگین به گرم (کسر از وزن برای محاسبه طلا)
  netGoldWeight: number;      // وزن خالص طلا
  purity?: number;            // عیار (پیش‌فرض ۷۵۰ برای طلا، ۹۲۵/۹۹۹ برای نقره)
  equivalent750Weight?: number;// وزن معادل عیار ۷۵۰
  
  // Specific for non-weight items (Currency, Coins, Gemstones)
  quantity?: number;          // تعداد (مثلاً اسکناس ۵۰۰۰ دلار، یا ۱۰ قطعه سکه، یا ۴ قطعه برلیان)
  unit?: string;              // واحد شمارش: 'گرم', 'دلار', 'یورو', 'درهم', 'قطعه', 'قیراط', 'بسته'
  currencyType?: string;      // USD, EUR, AED, GBP, TRY, ...
  exchangeRate?: number;      // نرخ تسعیر هر واحد ارز به تومان
  
  // Specific for Gemstones
  stoneDetails?: {
    stoneType: string;
    caratWeight: number;
    stoneColor?: string;
    clarity?: string;
    cut?: string;
    certificateNumber?: string;
  };

  // Specific for Melted Gold / Assay
  assayCode?: string;         // کد انگ آزمایشگاه
  laboratoryName?: string;    // نام آزمایشگاه ری‌گیری

  // Specific for Bullion
  brand?: string;             // برند شمش (پارس، زربین، پمپ، والکامبی...)
  serialNumber?: string;      // شماره سریال شمش / پلمپ

  // Specific for Coins
  coinType?: string;          // تمام بهار آزادی، تمام امامی، نیم سکه، ربع سکه، یک گرمی
  coinYear?: string;          // سال ضرب (۱۳۸۶ یا سایر)

  makingFee: number;          // اجرت ساخت
  makingFeeType: 'percent' | 'fixed_rial'; // نوع اجرت: درصدی یا تومانی بر هر گرم
  profitPercent: number;      // درصد سود (معمولاً ۷٪)
  taxPercent: number;         // درصد مالیات (معمولاً ۱۰٪ بر سود و اجرت)
  purchasePrice: number;      // قیمت تمام‌شده / خرید (تومان)
  salePrice: number;          // قیمت برآورد شده فروش
  status: 'available' | 'sold' | 'reserved' | 'in_workshop';
  location: string;           // ویترین، گاوصندوق، قفسه
  trayId?: string;            // شناسه سینی ویترین (در صورت استقرار در سینی)
  trayCode?: string;          // کد سینی ویترین (مثلاً TRAY-01)
  imageUrl?: string;          // تصویر اختیاری کالا
  supplierId?: string;
  supplierName?: string;
  purchaseInvoiceId?: string;
  notes?: string;             // یادداشت و توضیحات تکمیلی کالا
  createdAt: string;
  updatedAt: string;
}

export type ContactType = 'customer' | 'partner' | 'supplier' | 'workshop' | 'wholesaler' | 'staff';
export type ContactCreditStatus = 'gold_verified' | 'trusted' | 'normal' | 'caution' | 'blocked';

export interface Contact {
  id: string;
  code: string;
  name: string;
  phone: string;
  nationalCode?: string;
  economicCode?: string;
  companyName?: string;
  type: ContactType;
  roleTitle?: string;
  rialBalance: number;        // مانده ریالی (تومان) - مثبت: طلبکار (طلب از ما)، منفی: بدهکار (بدهی به ما)
  goldBalance750: number;     // مانده طلایی بر حسب گرم عیار ۷۵۰ (مثبت: طلبکار طلا، منفی: بدهکار طلا)
  creditLimitRial?: number;   // سقف اعتبار ریالی به تومان
  creditLimitGold750?: number;// سقف اعتبار وزنی طلا بر حسب گرم ۱۸ عیار
  paymentDeadlineDays?: number; // مهلت تسویه بدهی به روز
  creditStatus?: ContactCreditStatus; // وضعیت و رتبه اعتباری
  cardOrIbanNumber?: string;  // شماره کارت یا شبا بانکی
  bankName?: string;          // نام بانک
  city?: string;
  address?: string;
  birthDate?: string;         // تاریخ تولد شمسی جهت باشگاه مشتریان و تخفیف
  tags?: string[];            // برچسب‌ها (خوش‌حساب، بنکدار یزد، چک صیادی...)
  totalPurchases: number;     // مجموع خریدهای مشتری (تومان)
  totalSales: number;         // مجموع فروش‌ها به فروشگاه (تومان)
  totalGoldVolumeGrams?: number; // کل گردش وزنی معامله شده (گرم)
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export type ColleagueLedgerActionType = 
  | 'bag_delivery'           // تحویل بار جدید از کیف (ورود مصنوعات ساخته به طلافروشی + ثبت اجرت)
  | 'melted_gold_transfer'   // تحویل طلای آبشده به کیفی/همکار (پاس کردن طلا با انگ و آزمایشگاه)
  | 'scrap_gold_transfer'    // تحویل طلای کهنه و متفرقه با کسر عیار و ذوب
  | 'bullion_transfer'       // تحویل شمش / مسکوکات ۲۴ عیار
  | 'gold_fixing'            // مظنه کردن طلا (تبدیل مانده طلا به ریال یا بالعکس)
  | 'wage_settlement'        // تسویه ریالی اجرت (نقدی / واریز بانکی / کارت به کارت)
  | 'check_settlement'       // پرداخت چک صیادی بابت اجرت
  | 'initial_balance'        // مانده اول دوره
  | 'manual_adjustment';     // تعدیل دستی

export interface ColleagueLedgerTransaction {
  id: string;
  docNumber: string;         // مثلاً DL-101 یا ۷۵۰-۱۰۰۱
  date: string;              // تاریخ شمسی
  time?: string;             // ساعت ثبت
  contactId: string;
  contactName: string;
  contactType: ContactType;
  actionType: ColleagueLedgerActionType;
  description: string;

  // Gold Weight Section (عیار ۷۵۰)
  rawWeight: number;             // وزن ناخالص روی ترازو به گرم
  purity: number;                // عیار سنجیده شده (مثلاً ۷۵۰، ۷۴۰، ۹۹۵)
  meltDeductionPercent?: number; // درصد کسر ذوب (در متفرقه)
  equivalent750Weight: number;   // وزن دقیق معادل عیار ۷۵۰
  goldDebtor750: number;         // بدهکار طلایی ۷۵۰ (خروج طلا از فروشگاه / تسویه با کیفی)
  goldCreditor750: number;       // بستانکار طلایی ۷۵۰ (ورود طلا از کیفی به فروشگاه / افزایش طلب کیفی)
  goldBalanceAfter750: number;   // مانده لحظه‌ای طلایی پس از این سند

  // Rial Section (تومان)
  wageRate?: number;             // نرخ اجرت (تومانی در هر گرم یا درصد)
  wageType?: 'fixed_rial' | 'percent';
  wageTotalAmount?: number;      // کل اجرت محاسبه شده
  rialDebtor: number;            // بدهکار ریالی (پرداخت وجه به کیفی / کاهش بدهی ریالی ما)
  rialCreditor: number;          // بستانکار ریالی (ایجاد تعهد ریالی اجرت به کیفی)
  rialBalanceAfter: number;      // مانده لحظه‌ای ریالی پس از این سند

  // Technical Gold Market Specs
  assayCode?: string;            // شماره انگ آبشده
  laboratoryName?: string;       // نام آزمایشگاه ری‌گیری (زریاب، تهران، یزد، رازی...)
  goldRateApplied?: number;      // نرخ طلای ۱۸ عیار مبنای مظنه‌کردن یا تسویه
  paymentMethod?: 'bank_transfer' | 'cash' | 'check' | 'gold_bar' | 'none';
  bankAccountId?: string;
  cashboxId?: string;
  trackingNumber?: string;       // شماره پیگیری بانکی یا ارجاع
  itemsSummary?: string;         // شرح اقلام کیف (النگو، زنجیر، گوشواره...)
  operatorName?: string;
  notes?: string;
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  barcode: string;
  category: ProductCategory;
  weight: number;             // وزن کل (گرم)
  stoneWeight: number;        // وزن نگین
  netGoldWeight: number;      // وزن طلای خالص
  purity: number;             // عیار کالا
  equivalent750Weight: number;// وزن معادل عیار ۷۵۰
  goldBasePrice: number;      // بهای طلای خام این قلم (تومان)
  makingFeeAmount: number;    // بهای اجرت ساخت
  profitAmount: number;       // بهای سود فروشنده
  taxAmount: number;          // مالیات بر ارزش افزوده (بر اجرت و سود)
  totalPrice: number;         // قیمت نهایی این قلم
  makingFeeRate: number;
  makingFeeType: 'percent' | 'fixed_rial';
}

export interface TradeInItem {
  id: string;
  description: string;        // مثلاً انگشتر شکسته، طلای متفرقه، آب‌شده
  category?: 'scrap' | 'melted' | 'coin' | 'bullion'; // نوع طلای دریافتی
  assayCode?: string;         // کد آزمایشگاه و انگ آبشده در صورت وجود
  weight: number;             // وزن کل (گرم)
  purity: number;             // عیار سنجیده شده (مثلاً ۷۴۰، ۷۵۰)
  equivalent750Weight: number;// وزن تبدیل شده به ۷۵۰
  ratePerGram750: number;     // نرخ طلای ۱۸ عیار توافق شده
  totalValue: number;         // ارزش ریالی طلای تعویضی
  meltDeductionPercent?: number; // درصد کسر ذوب
}

export interface PaymentEntry {
  id: string;
  type: 'cash' | 'pos' | 'check' | 'gold_trade_in' | 'account_credit' | 'gold_melted_bar';
  method?: string;
  amount: number;             // مبلغ به تومان
  goldWeight?: number;        // وزن در صورت تسویه طلایی (گرم ۷۵۰)
  goldRateUsed?: number;      // نرخ طلای مبنا در لحظه تسویه
  cashBoxId?: string;         // شناسه صندوق دریافت نقدی
  cashBoxTitle?: string;      // نام/عنوان صندوق نقدی
  bankAccountId?: string;     // شناسه حساب بانکی
  bankAccountTitle?: string;  // عنوان یا نام بانک
  posTerminalId?: string;     // شناسه دستگاه کارت‌خوان
  posTerminalTitle?: string;  // عنوان دستگاه پوز
  paymentDestinationType?: 'pos_terminal' | 'bank_account' | 'custom_account' | 'cashbox' | 'direct_bank'; // تمایز کارتخوان، حساب بانکی، حساب آزاد یا صندوق
  customAccountName?: string; // نام صاحب حساب آزاد
  customAccountPhone?: string;// شماره تلفن صاحب حساب آزاد
  customAccountNumber?: string; // شماره حساب یا شماره کارت / شبا آزاد
  checkNumber?: string;
  checkDueDate?: string;
  checkBank?: string;
  referenceId?: string;
  paidAt?: string;            // تاریخ و ساعت ثبت پرداخت
  notes?: string;
}

export interface SaleInvoice {
  id: string;
  invoiceNumber: string;
  contactId: string;
  contactName: string;
  contactPhone: string;
  issueDate: string;          // تاریخ شمسی
  issueTime: string;
  goldRate18k: number;        // نرخ هر گرم طلای ۱۸ عیار در لحظه فاکتور
  items: SaleItem[];
  tradeIns: TradeInItem[];    // طلای تعویضی دریافتی
  payments: PaymentEntry[];
  totalRawGoldPrice: number;  // جمع بهای طلای خام
  totalMakingFee: number;     // جمع اجرت
  totalProfit: number;        // جمع سود
  totalTax: number;           // جمع مالیات بر ارزش افزوده
  totalItemsPrice: number;    // جمع ناخالص کالاها
  totalTradeInValue: number;  // جمع ارزش طلای تعویضی
  discount: number;           // تخفیف
  finalPayable: number;       // مبلغ قابل پرداخت = ناخالص - تعویضی - تخفیف
  paidAmount: number;         // مبلغ پرداخت شده
  remainingBalance: number;   // مانده بدهی / بستانکاری به تومان
  remainingBalanceGoldWeight?: number; // معادل وزنی بدهی به گرم طلای ۱۸ عیار
  debtType?: 'rial' | 'gold_weight';   // نوع ثبت بدهی (ریالی یا تثبیت طلایی)
  debtDueDate?: string;       // موعد تسویه نسیه
  status: 'completed' | 'draft' | 'cancelled' | 'returned';
  accountingDocId?: string;
  operatorName: string;
  notes?: string;
  createdAt: string;
}

export type PurchaseItemCategory = 
  | 'melted'        // طلای آب‌شده
  | 'manufactured'  // طلای ساخته‌شده
  | 'scrap'         // طلای دست‌دوم / متفرقه
  | 'currency'      // ارز
  | 'gemstone'      // سنگ و جواهر
  | 'bullion'       // شمش
  | 'coin'          // سکه
  | 'silver';       // نقره

export interface PurchaseItem {
  id?: string;
  category: PurchaseItemCategory;
  title: string;
  weight: number;
  purity: number;
  equivalent750Weight: number;
  unitPricePerGram: number;
  totalAmount: number;
  assayCode?: string;
  laboratoryName?: string;
  brand?: string;
  serialNumber?: string;
  stoneType?: string;
  caratWeight?: number;
  certificateNumber?: string;
  quantity?: number;
  currencyType?: string;
  exchangeRate?: number;
  location?: string;
}

export interface PurchaseInvoice {
  id: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  supplierPhone?: string;
  issueDate: string;
  issueTime: string;
  goldRate18k: number;
  type: 'scrap' | 'melted' | 'manufactured' | 'bullion' | 'coin' | 'currency' | 'gemstone' | 'silver';
  items: PurchaseItem[];
  totalWeight: number;
  totalEquivalent750: number;
  totalAmount: number;
  payments: PaymentEntry[];
  paidAmount: number;
  remainingAmount: number;
  operatorName: string;
  notes?: string;
  createdAt: string;
}

export type PosProtocol = 
  | 'beh_pardakht'    // به‌پرداخت ملت
  | 'sadad'           // سداد ملی
  | 'asan_pardakht'   // آسان پرداخت آپ
  | 'saman_kish'      // پرداخت الکترونیک سامان کیش (سپ)
  | 'parsian'         // تجارت الکترونیک پارسیان (تاپ)
  | 'iran_kish'       // ایران کیش
  | 'pasargad'        // پرداخت الکترونیک پاسارگاد (پپ)
  | 'fanava'          // فن‌آوا کارت
  | 'universal_serial';// پروتکل عمومی سریال / پوز لند

export type PosConnectionMode = 'serial' | 'lan_ip' | 'websocket' | 'simulator';

export interface PosTransactionResult {
  success: boolean;
  message: string;
  traceNo?: string;          // شماره پیگیری / کد رهگیری
  referenceNo?: string;      // شماره مرجع تراکنش (RRN)
  terminalId?: string;       // شماره پایانه
  merchantId?: string;       // شماره پذیرنده
  maskedCardNumber?: string; // شماره کارت ماسک شده: ****-****-****-۱۲۳۴
  cardIssuer?: string;       // نام بانک صادرکننده کارت (ملی، ملت، صادرات، سامان...)
  amountToman: number;       // مبلغ به تومان
  dateFa?: string;           // تاریخ شمسی تراکنش
  timeFa?: string;           // ساعت تراکنش
  rawResponse?: string;      // لاگ خروجی پوز
}

export interface PosTerminal {
  id: string;
  name?: string;
  title?: string;
  terminalNumber?: string;
  terminalId?: string;
  merchantNumber?: string;
  merchantId?: string;
  bankAccountId: string;
  bankName: string;
  pspCompany?: string;
  provider?: string;
  protocol?: PosProtocol;
  connectionMode?: PosConnectionMode;
  serialBaudRate?: number;    // 9600, 19200, 115200
  serialPortName?: string;    // COM1, COM3, ttyUSB0
  ipAddress?: string;         // e.g. 192.168.1.150
  port?: number;              // e.g. 8080 or 10001
  feePercent?: number;
  maxDailyLimit?: number;
  model?: string;
  dailyTransactionVolume?: number;
  status: 'active' | 'inactive';
  createdAt?: string;
}

// تخصصی بنکداری و ری‌گیری طلای آب‌شده
export interface AssayGoldBar {
  id: string;
  barcode: string;
  assayCode: string;          // شماره انگ آزمایشگاه ری‌گیری (مثلاً 54891)
  laboratoryName: string;     // نام ری‌گیری (تابان، زرشناس، اتحادیه، مشهد، اصفهان، یزد...)
  testedPurity: number;       // عیار اعلامی ری‌گیری (مثلاً ۷۳۵، ۷۴۲، ۷۵۰، ۷۶۵، ۹۹۵)
  rawWeight: number;          // وزن سنگ ترازو (گرم)
  equivalent750Weight: number;// وزن تبدیل‌شده به عیار استاندارد ۷۵۰ (۱۸ عیار)
  packetNumber?: string;      // شماره پاکت و بسته
  supplierId?: string;        // تامین‌کننده / بنکدار
  supplierName?: string;
  purchaseDate: string;       // تاریخ دریافت / ثبت
  purchaseRate18k?: number;   // مظنه ۱۸ عیار در روز خرید
  costToman?: number;         // ارزش ریالی تمام‌شده
  currentMarketValue?: number;// ارزش روز
  location: 'safe_box' | 'showcase' | 'in_workshop' | 'sold'; // گاوصندوق، ویترین، کارگاه، فروخته شده
  status: 'available' | 'reserved' | 'melted_for_workshop' | 'sold' | 'delivered_to_wholesaler';
  notes?: string;
  createdAt: string;
}

// تسویه و تهاتر وزنی و ریالی بنکداران
export interface WholesaleClearingRecord {
  id: string;
  documentNumber: string;
  contactId: string;
  contactName: string;
  contactRole?: string;
  date: string;
  time: string;
  clearingType: 'gold_payment' | 'gold_receipt' | 'wage_payment' | 'wage_receipt' | 'scrap_barter' | 'revaluation_adjustment';
  goldWeight750: number;      // گردش وزنی معادل ۷۵۰ (گرم)
  actualWeight?: number;      // وزن ناخالص ترازو
  purity?: number;            // عیار طلای تحویلی/دریافتی
  wageAmountToman: number;    // مبلغ تسویه ریالی اجرت یا نقد
  goldRateApplied: number;    // نرخ هر گرم طلای ۱۸ عیار مبنای تسویه
  totalEstimatedValue: number;// ارزش کل تهاتر
  assayCode?: string;         // در صورت تسویه با طلای آب‌شده انگ‌دار
  bankAccountId?: string;
  bankAccountTitle?: string;
  cashBoxId?: string;
  description: string;
  operatorName: string;
  status: 'confirmed' | 'pending';
}

// پیکربندی و پارسرهای ترازوی دیجیتال
export type ScaleBrandProtocol = 
  | 'and_gf'         // AND (Japan) GF/GX/EK-i/EW-i
  | 'sartorius'      // Sartorius (Germany) Quintix/Entris/Secura
  | 'kern'           // Kern (Germany) PCB/PFB/EG
  | 'radwag'         // Radwag (Poland) PS/WLC/AS
  | 'mettler_toledo' // Mettler Toledo ME/ML/MS
  | 'shinko_vibra'   // ViBRA Shinko HT/SJ/AJ
  | 'jadever_cas'    // CAS / Jadever / Digi
  | 'generic';       // عمومی / استاندارد ASCII

export interface ScaleConfig {
  connectionType: 'web_serial' | 'web_bluetooth' | 'simulator';
  baudRate: number;          // 9600, 4800, 19200, 115200
  dataBits: 7 | 8;
  stopBits: 1 | 2;
  parity: 'none' | 'even' | 'odd';
  brandProtocol: ScaleBrandProtocol;
  autoTareOnApply?: boolean;
  beepOnStable?: boolean;
  calibrationFactor?: number;// ضریب کالیبراسیون تصحیح خطا (مثلاً 1.0000)
}

export type DebtType = 'customer_debt' | 'store_debt' | 'partner_payable'; // طلب ما از مشتری (نسیه فروش) / بدهی ما به همکار و تامین‌کننده
export type DebtStatus = 'active' | 'overdue' | 'settled';

export interface DebtSettlementRecord {
  id: string;
  date: string;
  amountToman: number;
  goldWeight750?: number;
  paymentMethod: 'cash' | 'bank' | 'gold' | 'discount';
  accountTitle?: string;
  notes?: string;
  operator?: string;
}

export interface DebtItem {
  id: string;
  debtNumber: string;
  contactId?: string;
  contactName: string;
  contactPhone: string;
  type: DebtType;
  amountToman: number;
  goldWeight750: number; // مانده طلایی معادل عیار ۷۵۰
  goldRateAtRegistration: number; // مظنه ۱۸ عیار هنگام ثبت
  registrationDate: string;
  dueDate: string; // تاریخ موعد سررسید
  collateralDescription?: string; // وثیقه، چک صیادی ضمانت، طلای امانی
  description: string;
  status: DebtStatus;
  settledAmountToman?: number;
  settledGoldWeight?: number;
  settledDate?: string;
  settlementHistory?: DebtSettlementRecord[];
  invoiceId?: string;
  createdAt: string;
}

export interface CashBox {
  id: string;
  title?: string;
  name?: string;
  balance: number;            // موجودی نقدی به تومان
  responsiblePerson?: string;
  status?: string;
  createdAt?: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  title?: string;
  accountTitle?: string;
  accountHolder?: string;
  cardHolderName?: string;
  cardNumber?: string;
  shabaNumber?: string;
  shebaNumber?: string;
  posTerminalId?: string;
  balance: number;
  branch?: string;
  status?: string;
  createdAt?: string;
}

export type CheckStatus = 
  | 'received'    // دریافت شده / نزد صندوق
  | 'in_clearing' // در جریان وصول
  | 'cleared'     // وصول شده
  | 'passed'      // خرج شده به همکار
  | 'bounced'     // برگشت خورده
  | 'cancelled';  // باطل شده

export interface CheckItem {
  id: string;
  type: 'receivable' | 'payable'; // دریافتنی از مشتری یا پرداختنی به تأمین‌کننده
  checkNumber: string;
  sayadId: string;            // شناسه ۱۶ رقمی صیادی
  bankName: string;
  amount: number;
  dueDate: string;            // تاریخ سررسید (شمسی)
  issuerName: string;         // صادرکننده
  recipientName: string;      // گیرنده / در وجه
  contactId?: string;
  status: CheckStatus;
  invoiceId?: string;
  notes?: string;
  createdAt: string;
}

export interface InstallmentPlan {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  contactId: string;
  contactName: string;
  totalAmount: number;
  downPayment: number;
  remainingAmount: number;
  installmentCount: number;
  monthlyAmount: number;
  startDate: string;
  status: 'active' | 'completed' | 'overdue';
  installments: {
    installmentNo: number;
    dueDate: string;
    amount: number;
    isPaid: boolean;
    paidDate?: string;
  }[];
}

export interface AccountCategory {
  code: string;
  title: string;
  nature: 'debtor' | 'creditor' | 'both'; // ماهیت حساب: بدهکار یا بستانکار
  level: 'group' | 'general' | 'subsidiary' | 'detailed';
}

export interface AccountingEntry {
  id?: string;
  accountId?: string;
  accountCode: string;
  accountTitle: string;
  debtor?: number;
  creditor?: number;
  debtorRial?: number;         // بدهکار ریالی
  creditorRial?: number;       // بستانکار ریالی
  debtorGold750?: number;     // بدهکار طلایی (گرم ۷۵۰)
  creditorGold750?: number;   // بستانکار طلایی
  goldWeight?: number;
  description: string;
}

export interface AccountingDocument {
  id: string;
  documentNumber: number | string;
  date: string;
  referenceType?: 'sale' | 'purchase' | 'treasury' | 'revaluation' | 'manual' | 'debt' | 'check' | 'transfer' | 'inventory_adjustment';
  referenceId?: string;
  description: string;
  entries: AccountingEntry[];
  totalDebtor: number;
  totalCreditor: number;
  totalGoldDebtor750?: number;
  totalGoldCreditor750?: number;
  isBalanced: boolean;
  operatorName?: string;
  creator?: string;
  createdAt: string;
}

export interface WorkshopOrder {
  id: string;
  orderNumber: string;
  workshopId: string;
  workshopName: string;
  title: string;
  orderType?: 'manufacturing' | 'setting' | 'repair_plating'; // طلاسازی، مخراجی، تعمیرات
  clientType?: 'customer' | 'workshop_internal'; // سفارش مشتری یا سفارش تولید ویترین
  customerName?: string;          // نام مشتری سفارش‌دهنده
  customerPhone?: string;         // شماره تماس مشتری
  customerContactId?: string;     // شناسه مخاطب در سیستم
  customerDepositCash?: number;   // بیعانه نقدی دریافتی از مشتری (تومان)
  customerDepositGoldWeight?: number; // وزن طلای کهنه/متفرقه دریافتی به عنوان بیعانه (گرم)
  customerDepositGoldPurity?: number; // عیار طلای کهنه بیعانه
  estimatedFinalWeight?: number;  // وزن تقریبی محصول نهایی (گرم)
  ringSize?: string;              // سایز انگشتر یا ابعاد سفارش
  jewelryCategory?: string;       // دسته‌بندی کالا (ring, necklace, bracelet, etc.)
  workflowStage?: 'registered' | 'casting' | 'setting' | 'polishing' | 'ready' | 'delivered'; // مرحله در خط تولید
  photoUrl?: string;              // تصویر یا طرح سفارش
  barcode?: string;               // بارکد رهگیری قبض سفارش
  initialRawGoldWeight: number;    // وزن طلای خام تحویلی به کارگاه
  initialGoldPurity: number;       // عیار طلای تحویلی (۷۵۰، ۷۴۰ و ...)
  equivalent750Sent?: number;      // معادل طلای ۷۵۰ ارسالی
  sentStoneWeight?: number;        // وزن سنگ‌های تحویلی
  sentStoneCount?: number;         // تعداد سنگ/نگین تحویلی
  wagePerGram: number;             // اجرت ساخت هر گرم (تومان)
  wageType?: 'per_gram' | 'fixed_total';
  totalWage?: number;              // جمع کل اجرت
  paidWageAmount?: number;         // مبلغ اجرت تسویه شده با کارگاه
  expectedLossPercent?: number;    // درصد مجاز کسر طلا
  expectedDeliveryDate: string;    // تاریخ تحویل توافقی
  orderDate: string;               // تاریخ ثبت سفارش
  status: 'sent' | 'in_progress' | 'ready_for_delivery' | 'delivered' | 'completed';
  finishedGoldWeight?: number;     // وزن نهایی طلای ساخته شده
  finishedStoneWeight?: number;    // وزن نگین‌های سوار شده نهایی
  goldLossWeight?: number;         // کسری طلا محاسبه شده
  isAddedToInventory?: boolean;    // آیا به ویترین اضافه شده؟
  resultProductId?: string;        // شناسه کالای اضافه شده به ویترین
  notes?: string;
  createdAt?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user?: string;
  operatorName?: string;
  action: string;
  entity?: string;
  entityId: string;
  details: string;
}

export interface AppSettings {
  storeName: string;
  ownerName?: string;
  phone?: string;
  storePhone?: string;
  address?: string;
  storeAddress?: string;
  storeEconomicCode?: string;
  nationalTaxId?: string;
  tradeLicenseNumber?: string;
  taxRegistrationNumber?: string;
  invoiceFooterNote?: string;
  receiptFooterMessage?: string;
  defaultProfitPercent: number;   // ۷٪
  defaultTaxPercent: number;      // ۱۰٪
  defaultPurity?: number;          // ۷۵۰
  standardPurity?: number;
  autoUpdateRates?: boolean;
  rateUpdateIntervalMinutes?: number;
  scaleComPort?: string;
  scaleBaudRate?: number;
  scaleBrandProtocol?: ScaleBrandProtocol;
  weightPrecision?: number;       // ۲ یا ۳ رقم اعشار (سوت)
  invoicePaperSize?: 'a4' | 'a5' | 'thermal_80mm';
  showQrOnInvoice?: boolean;
  showBarcodeOnInvoice?: boolean;
  showShopLogoOnInvoice?: boolean;
  autoBackupReminderDays?: number;
  goldCalculationFormula?: 'standard_tax_on_wage_profit' | 'traditional_wholesale';
  theme?: 'night' | 'day'; // پوسته و تم: شب (تاریک) یا روز (سفید و سرمه‌ای)
  currencyUnit?: 'toman' | 'rial'; // واحد پول پیش‌فرض سیستم: تومان یا ریال

  // تنظیمات حاشیه، اسپرد و ارزان‌تر خریدن / گران‌تر فروختن طلا و سکه (Gold Buy & Sell Margin/Spread)
  goldBuySpreadType?: 'percent' | 'fixed_toman'; // روش تخفیف خرید: درصدی یا تومانی بر هر گرم
  goldBuyDiscountPercent?: number;              // درصد ارزان‌تر خریدن طلا از مظنه روز (مثلاً ۱.۵٪)
  goldBuyDiscountFixedToman?: number;           // مبلغ کسر تومانی از هر گرم در خرید (مثلاً ۵۰,۰۰۰ تومان)
  
  goldSellSpreadType?: 'percent' | 'fixed_toman'; // روش اضافه بها در فروش طلا: درصدی یا تومانی بر هر گرم
  goldSellMarkupPercent?: number;               // درصد گران‌تر فروختن طلا به مظنه روز (مثلاً ۱٪)
  goldSellMarkupFixedToman?: number;            // مبلغ اضافه تومانی به هر گرم در فروش (مثلاً ۳۰,۰۰۰ تومان)
  
  coinBuyDiscountFixedToman?: number;           // کسر تومانی خرید سکه از مشتری زیر قیمت بازار (مثلاً ۲۰۰,۰۰۰ تومان)
  coinSellMarkupFixedToman?: number;            // اضافه تومانی فروش سکه به مشتری بالای قیمت بازار (مثلاً ۱۵۰,۰۰۰ تومان)
  
  scrapGoldMeltingLossPercent?: number;         // درصد پیش‌فرض کسر ذوب / ناخالصی طلای متفرقه (مثلاً ۱٪)
  
  showSpreadOnMazanehBoard?: boolean;           // نمایش زنده نرخ‌های خرید و فروش در تابلوی مظنه
  autoApplySpreadInPurchases?: boolean;         // اعمال خودکار نرخ خرید تخفیف‌دار در فاکتور خرید طلا
  autoApplySpreadInSales?: boolean;             // اعمال خودکار نرخ خرید در بخش تعویض طلای فاکتور فروش

  // تنظیمات آلارم‌ها و یادآورهای سررسید و پیامک
  alarmDaysBeforeMaturity?: number;             // چند روز قبل از سررسید هشدار داده شود (پیش‌فرض: ۳ روز)
  alarmLowStockGrams?: number;                  // آستانه هشدار کسری موجودی طلا در ویترین (گرم)
  alarmSoundEnabled?: boolean;                  // فعال‌بودن هشدار صوتی هنگام وجود سررسید معوق
  smsReminderTemplateCheck?: string;            // الگوی متن پیامک یادآوری چک صیادی
  smsReminderTemplateGoldDebt?: string;         // الگوی متن پیامک یادآوری تسویه وزنی طلا و مانده حساب
  smsReminderTemplateOrderReady?: string;       // الگوی متن پیامک آماده‌شدن سفارش ساخت

  // تنظیمات سامانه مودیان و پایانه‌های فروشگاهی
  taxpayerMemoryId?: string;                    // شناسه یکتای حافظه مالیاتی (۶ کاراکتر)
  taxExemptBaseGold?: boolean;                  // معافیت اصل طلا از ارزش افزوده (قانون جدید)
  taxpayerServiceProvider?: string;             // شرکت معتمد مالیاتی (مستقیم، معتمد اول، داده‌پرداز و ...)

  // اطلاعات بانکی تکمیلی فروشگاه جهت فاکتور رسمی
  storeIban?: string;                           // شماره شبا فروشگاه (IR...)
  storeCardNumber?: string;                     // شماره کارت بانکی فروشگاه
  storePostalCode?: string;                     // کد پستی ده‌رقمی طلافروشی

  // تنظیمات پیشرفته فاکتور چاپی
  invoicePrintTemplate?: 'classic_gold' | 'modern_compact' | 'official_tax';
  invoiceCustomerCopyCount?: number;            // تعداد نسخه‌های چاپ فاکتور (۱، ۲ یا ۳)
}

export type CurrencyUnit = 'toman' | 'rial';

export type StoreSettings = AppSettings;

