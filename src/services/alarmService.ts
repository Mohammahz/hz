import { CheckItem, DebtItem, WorkshopOrder, Contact, BankAccount, StoreSettings } from '../types';
import { getTodayJalali, getJalaliDaysDifference, parseJalaliDate } from '../utils/jalaliDate';

export type MaturityAlarmCategory = 
  | 'check_receivable'     // چک دریافتنی از مشتری
  | 'check_payable'        // چک پرداختنی به همکار/بنکدار
  | 'gold_debt'            // تسویه بدهی/طلب وزنی طلای ۷۵۰
  | 'workshop_delivery'    // موعد تحویل کارگاه طلاسازی
  | 'contact_commitment';  // تعهد وزنی مانده حساب همکار

export type MaturityUrgency = 
  | 'overdue'              // سررسید گذشته (معوق - قرمز)
  | 'today'                // سررسید امروز (فوری - چشمک‌زن)
  | 'near_3days'           // تا ۳ روز آینده (هشدار زرد/نارنجی)
  | 'this_week'            // ۴ تا ۷ روز آینده (آبی)
  | 'future';              // بیش از ۷ روز (عادی)

export interface BankDeficitInfo {
  bankName: string;
  accountNumber?: string;
  currentBalance: number;
  checkAmount: number;
  deficitAmount: number;
  hasDeficit: boolean;
}

export interface GoldMarketValuation {
  marketRate18k: number;
  liveValueToman: number;
  registrationRate?: number;
  varianceToman?: number;
  variancePercent?: number;
}

export interface MaturityAlarmItem {
  id: string;
  category: MaturityAlarmCategory;
  urgency: MaturityUrgency;
  title: string;
  description: string;
  dueDate: string;
  daysDiff: number; // منفی: روز گذشته | صفر: امروز | مثبت: روز مانده
  urgencyLabel: string;
  amountToman: number;
  goldWeight750: number; // گرم طلای ۷۵۰
  contactId?: string;
  contactName: string;
  contactPhone?: string;
  bankName?: string;
  checkNumber?: string;
  sayadId?: string;
  sourceId: string;
  sourceType: 'check' | 'debt' | 'workshop' | 'contact';
  bankDeficit?: BankDeficitInfo;
  goldValuation?: GoldMarketValuation;
  smsReminderText: string;
}

export interface AlarmSummaryStats {
  totalAlarms: number;
  urgentCount: number; // overdue + today
  overdueCount: number;
  todayCount: number;
  near3DaysCount: number;
  
  // Checks
  receivableChecksCount: number;
  receivableChecksAmount: number;
  payableChecksCount: number;
  payableChecksAmount: number;
  payableDeficitAlertsCount: number;
  
  // Gold Settlements
  goldSettlementCount: number;
  totalGoldWeight750: number; // گرم طلای ۷۵۰ سررسید شده/نزدیک
  goldEstimatedValueToman: number;
}

/**
 * Web Audio API Gentle Chime Synthesizer
 * Plays an elegant bell/chime without needing external audio assets.
 */
export function playMaturityChime(type: 'urgent' | 'warning' | 'notice' = 'warning') {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';

    if (type === 'urgent') {
      // High urgency double beep
      osc1.frequency.setValueAtTime(880, now);
      osc1.frequency.exponentialRampToValueAtTime(1174.66, now + 0.15);
      osc2.frequency.setValueAtTime(440, now);
      osc2.frequency.exponentialRampToValueAtTime(587.33, now + 0.15);

      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.45);
      osc2.stop(now + 0.45);
    } else if (type === 'warning') {
      // Gentle warm golden chime
      osc1.frequency.setValueAtTime(659.25, now); // E5
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.18); // A5
      osc2.frequency.setValueAtTime(329.63, now); // E4

      gainNode.gain.setValueAtTime(0.18, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.6);
      osc2.stop(now + 0.6);
    } else {
      // Soft single ding
      osc1.frequency.setValueAtTime(783.99, now); // G5
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc1.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.35);
    }
  } catch (err) {
    console.debug('Audio chime skipped:', err);
  }
}

/**
 * Determine urgency level from days difference
 */
export function getUrgencyFromDaysDiff(daysDiff: number): { urgency: MaturityUrgency; label: string } {
  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    return {
      urgency: 'overdue',
      label: `${overdueDays} روز معوق`
    };
  }
  if (daysDiff === 0) {
    return {
      urgency: 'today',
      label: 'سررسید امروز'
    };
  }
  if (daysDiff <= 3) {
    return {
      urgency: 'near_3days',
      label: `${daysDiff} روز مانده`
    };
  }
  if (daysDiff <= 7) {
    return {
      urgency: 'this_week',
      label: `${daysDiff} روز مانده`
    };
  }
  return {
    urgency: 'future',
    label: `${daysDiff} روز مانده`
  };
}

/**
 * Generate official gold trade SMS reminder
 */
export function buildGoldTradeSms(params: {
  shopName: string;
  contactName: string;
  type: 'check' | 'gold' | 'debt';
  dueDate: string;
  amountToman?: number;
  goldWeight750?: number;
  checkNumber?: string;
  bankName?: string;
}): string {
  const { shopName, contactName, type, dueDate, amountToman, goldWeight750, checkNumber, bankName } = params;

  if (type === 'check') {
    return `جناب آقای/سرکار خانم ${contactName} محترم؛
با سلام و احترام، به اطلاع می‌رساند چک شماره ${checkNumber || '—'} عهده ${bankName || 'بانک'} به مبلغ ${amountToman ? amountToman.toLocaleString('fa-IR') : '۰'} تومان در تاریخ ${dueDate} سررسید می‌گردد. خواهشمند است تمهیدات لازم جهت تسویه و پاس چک مبذول فرمایید.
با تشکر - ${shopName}`;
  }

  if (type === 'gold') {
    return `جناب آقای/سرکار خانم ${contactName} گرامی؛
با سلام و عرض ادب، پیرو توافقات صورت‌گرفته، موعد تسویه حساب طلایی به وزن ${goldWeight750 ? goldWeight750.toFixed(3) : '۰'} گرم طلای عیار ۷۵۰، تاریخ ${dueDate} می‌باشد. لطفاً جهت هماهنگی تحویل یا مظنه کردن حساب اقدام فرمایید.
با احترام - مدیریت ${shopName}`;
  }

  return `جناب آقای/سرکار خانم ${contactName} محترم؛
با سلام، یادآوری می‌گردد موعد سررسید حساب جاری شما نزد ${shopName} در تاریخ ${dueDate} به مبلغ ${amountToman ? amountToman.toLocaleString('fa-IR') : '۰'} تومان فرا رسیده است.
از حسن همکاری شما سپاسگزاریم - ${shopName}`;
}

/**
 * Compute all active maturity alarms across the system
 */
export function computeAllMaturityAlarms(
  checks: CheckItem[] = [],
  debts: DebtItem[] = [],
  workshopOrders: WorkshopOrder[] = [],
  contacts: Contact[] = [],
  bankAccounts: BankAccount[] = [],
  goldRate18k: number = 4850000,
  settings?: StoreSettings
): MaturityAlarmItem[] {
  const todayStr = getTodayJalali().str;
  const alarms: MaturityAlarmItem[] = [];
  const shopName = settings?.storeName || 'طلافروشی حاجی‌زاده';

  // 1. Process Receivable Checks (چک‌های دریافتنی مشتریان)
  checks
    .filter(c => c.type === 'receivable' && (c.status === 'received' || c.status === 'in_clearing'))
    .forEach(c => {
      const daysDiff = getJalaliDaysDifference(todayStr, c.dueDate);
      const { urgency, label } = getUrgencyFromDaysDiff(daysDiff);

      // We surface items that are overdue, due today, or due in the next 15 days
      if (daysDiff <= 15) {
        alarms.push({
          id: `alarm-chk-rec-${c.id}`,
          category: 'check_receivable',
          urgency,
          title: `چک دریافتنی #${c.checkNumber} (${c.bankName})`,
          description: `صادرکننده: ${c.issuerName} ${c.notes ? `| بابت: ${c.notes}` : ''}`,
          dueDate: c.dueDate,
          daysDiff,
          urgencyLabel: label,
          amountToman: c.amount,
          goldWeight750: 0,
          contactId: c.contactId,
          contactName: c.issuerName,
          bankName: c.bankName,
          checkNumber: c.checkNumber,
          sayadId: c.sayadId,
          sourceId: c.id,
          sourceType: 'check',
          smsReminderText: buildGoldTradeSms({
            shopName,
            contactName: c.issuerName,
            type: 'check',
            dueDate: c.dueDate,
            amountToman: c.amount,
            checkNumber: c.checkNumber,
            bankName: c.bankName,
          })
        });
      }
    });

  // 2. Process Payable Checks (چک‌های پرداختنی خودمان به بنکداران و همکاران)
  checks
    .filter(c => c.type === 'payable' && c.status === 'received')
    .forEach(c => {
      const daysDiff = getJalaliDaysDifference(todayStr, c.dueDate);
      const { urgency, label } = getUrgencyFromDaysDiff(daysDiff);

      if (daysDiff <= 15) {
        // Cross-check bank account coverage for deficit warning
        const matchedBank = bankAccounts.find(b => 
          b.bankName.includes(c.bankName) || c.bankName.includes(b.bankName)
        );
        const bankBalance = matchedBank?.balance ?? 0;
        const hasDeficit = bankBalance < c.amount;
        const deficitAmount = hasDeficit ? c.amount - bankBalance : 0;

        alarms.push({
          id: `alarm-chk-pay-${c.id}`,
          category: 'check_payable',
          urgency: (urgency === 'today' || urgency === 'near_3days') && hasDeficit ? 'overdue' : urgency,
          title: `چک پرداختنی به ${c.recipientName} (${c.bankName})`,
          description: hasDeficit 
            ? `⚠️ کسری موجودی حساب: ${deficitAmount.toLocaleString('fa-IR')} تومان کمبود وجه دارد!`
            : `موجودی حساب عامل (${bankBalance.toLocaleString('fa-IR')} ت) برای پاس شدن کافی است.`,
          dueDate: c.dueDate,
          daysDiff,
          urgencyLabel: label,
          amountToman: c.amount,
          goldWeight750: 0,
          contactId: c.contactId,
          contactName: c.recipientName,
          bankName: c.bankName,
          checkNumber: c.checkNumber,
          sayadId: c.sayadId,
          sourceId: c.id,
          sourceType: 'check',
          bankDeficit: {
            bankName: matchedBank?.bankName || c.bankName,
            accountNumber: matchedBank?.accountNumber,
            currentBalance: bankBalance,
            checkAmount: c.amount,
            deficitAmount,
            hasDeficit,
          },
          smsReminderText: buildGoldTradeSms({
            shopName,
            contactName: c.recipientName,
            type: 'check',
            dueDate: c.dueDate,
            amountToman: c.amount,
            checkNumber: c.checkNumber,
            bankName: c.bankName,
          })
        });
      }
    });

  // 3. Process Gold Debts & Commitments (تسویه‌های طلایی و وزنی ۷۵۰)
  debts
    .filter(d => d.status === 'active' || d.status === 'overdue')
    .forEach(d => {
      const isGoldDebt = (d.goldWeight750 || 0) > 0.001;
      const daysDiff = d.dueDate ? getJalaliDaysDifference(todayStr, d.dueDate) : -1;
      const { urgency, label } = getUrgencyFromDaysDiff(daysDiff);

      if (daysDiff <= 20 || d.status === 'overdue') {
        const liveGoldValue = (d.goldWeight750 || 0) * goldRate18k;
        const totalLiveToman = d.amountToman + liveGoldValue;
        
        let goldVal: GoldMarketValuation | undefined = undefined;
        if (isGoldDebt) {
          const origRate = d.goldRateAtRegistration || goldRate18k;
          const origVal = (d.goldWeight750 || 0) * origRate;
          const varianceToman = liveGoldValue - origVal;
          const variancePercent = origRate > 0 ? Math.round(((goldRate18k - origRate) / origRate) * 1000) / 10 : 0;

          goldVal = {
            marketRate18k: goldRate18k,
            liveValueToman: liveGoldValue,
            registrationRate: origRate,
            varianceToman,
            variancePercent,
          };
        }

        alarms.push({
          id: `alarm-debt-${d.id}`,
          category: isGoldDebt ? 'gold_debt' : 'check_receivable',
          urgency,
          title: isGoldDebt
            ? `تسویه طلایی ${d.goldWeight750?.toFixed(3)} گرم طلا (${d.contactName})`
            : `سررسید نسیه ریالی (${d.contactName})`,
          description: isGoldDebt
            ? `تعهد وزنی عیار ۷۵۰ به ارزش روز ${Math.round(liveGoldValue).toLocaleString('fa-IR')} تومان ${goldVal?.variancePercent ? `(${goldVal.variancePercent > 0 ? '+' : ''}${goldVal.variancePercent}٪ نوسان)` : ''}`
            : `مبلغ کل: ${d.amountToman.toLocaleString('fa-IR')} تومان ${d.description ? `| ${d.description}` : ''}`,
          dueDate: d.dueDate || todayStr,
          daysDiff,
          urgencyLabel: label,
          amountToman: d.amountToman,
          goldWeight750: d.goldWeight750 || 0,
          contactId: d.contactId,
          contactName: d.contactName,
          contactPhone: d.contactPhone,
          sourceId: d.id,
          sourceType: 'debt',
          goldValuation: goldVal,
          smsReminderText: buildGoldTradeSms({
            shopName,
            contactName: d.contactName,
            type: isGoldDebt ? 'gold' : 'debt',
            dueDate: d.dueDate || todayStr,
            amountToman: totalLiveToman,
            goldWeight750: d.goldWeight750,
          })
        });
      }
    });

  // 4. Process Workshop Orders Delivery Dates (موعد تحویل کارگاه ساخت طلا)
  workshopOrders
    .filter(w => w.status === 'sent' || w.status === 'in_progress' || w.status === 'ready_for_delivery')
    .forEach(w => {
      if (!w.expectedDeliveryDate) return;
      const daysDiff = getJalaliDaysDifference(todayStr, w.expectedDeliveryDate);
      const { urgency, label } = getUrgencyFromDaysDiff(daysDiff);

      if (daysDiff <= 7) {
        alarms.push({
          id: `alarm-ws-${w.id}`,
          category: 'workshop_delivery',
          urgency,
          title: `موعد تحویل سفارش #${w.orderNumber} از ${w.workshopName}`,
          description: `${w.title} (وزن تقریبی: ${w.estimatedFinalWeight || w.initialRawGoldWeight || 0} گرم) - مشتری: ${w.customerName || 'ویترین'}`,
          dueDate: w.expectedDeliveryDate,
          daysDiff,
          urgencyLabel: label,
          amountToman: w.totalWage || 0,
          goldWeight750: w.initialRawGoldWeight || 0,
          contactName: w.workshopName,
          contactPhone: w.customerPhone,
          sourceId: w.id,
          sourceType: 'workshop',
          smsReminderText: `سلام جناب ${w.workshopName} محترم؛ پیرو سفارش ساخت طلا با شماره قبض ${w.orderNumber} (${w.title})، یادآوری می‌گردد موعد تحویل ${w.expectedDeliveryDate} می‌باشد. لطفاً وضعیت آماده‌سازی را اطلاع فرمایید. با تشکر - ${shopName}`
        });
      }
    });

  // 5. Contacts with substantial pending gold commitments (همکاران با مانده وزنی بالای ۵۰ گرم بدون تسویه)
  contacts
    .filter(c => (c.type === 'partner' || c.type === 'wholesaler' || c.type === 'workshop') && Math.abs(c.goldBalance750 || 0) >= 50)
    .forEach(c => {
      // If contact already has active debts or transactions, we only add a high-priority exposure alert if not already logged
      const existing = alarms.find(a => a.contactId === c.id && a.category === 'gold_debt');
      if (!existing) {
        const bal750 = c.goldBalance750;
        const liveVal = Math.abs(bal750) * goldRate18k;
        const isDebtor = bal750 < 0; // بدهکار به ما

        alarms.push({
          id: `alarm-cont-${c.id}`,
          category: 'contact_commitment',
          urgency: 'this_week',
          title: `تعهد باز وزنی: ${Math.abs(bal750).toFixed(3)} گرم طلا (${c.name})`,
          description: isDebtor
            ? `همکار ${Math.abs(bal750).toFixed(3)} گرم طلای ۷۵۰ به فروشگاه بدهکار است (ارزش روز: ${Math.round(liveVal).toLocaleString('fa-IR')} ت)`
            : `فروشگاه ${bal750.toFixed(3)} گرم طلا به همکار بستانکار است. نیازمند هماهنگی پاس طلا.`,
          dueDate: todayStr,
          daysDiff: 0,
          urgencyLabel: 'مانده فعال دفتری',
          amountToman: c.rialBalance || 0,
          goldWeight750: Math.abs(bal750),
          contactId: c.id,
          contactName: c.name,
          contactPhone: c.phone,
          sourceId: c.id,
          sourceType: 'contact',
          goldValuation: {
            marketRate18k: goldRate18k,
            liveValueToman: liveVal,
          },
          smsReminderText: buildGoldTradeSms({
            shopName,
            contactName: c.name,
            type: 'gold',
            dueDate: todayStr,
            amountToman: liveVal,
            goldWeight750: Math.abs(bal750),
          })
        });
      }
    });

  // Sort alarms: overdue first (by greatest negative daysDiff), then today, then near_3days, then by daysDiff ascending
  const urgencyWeight: Record<MaturityUrgency, number> = {
    overdue: 0,
    today: 1,
    near_3days: 2,
    this_week: 3,
    future: 4,
  };

  alarms.sort((a, b) => {
    if (urgencyWeight[a.urgency] !== urgencyWeight[b.urgency]) {
      return urgencyWeight[a.urgency] - urgencyWeight[b.urgency];
    }
    return a.daysDiff - b.daysDiff;
  });

  return alarms;
}

/**
 * Compute aggregate statistics for the alarm dashboard
 */
export function getAlarmStats(alarms: MaturityAlarmItem[], goldRate18k: number = 4850000): AlarmSummaryStats {
  const overdueCount = alarms.filter(a => a.urgency === 'overdue').length;
  const todayCount = alarms.filter(a => a.urgency === 'today').length;
  const near3DaysCount = alarms.filter(a => a.urgency === 'near_3days').length;

  const receivableChecks = alarms.filter(a => a.category === 'check_receivable');
  const payableChecks = alarms.filter(a => a.category === 'check_payable');
  const payableDeficits = payableChecks.filter(a => a.bankDeficit?.hasDeficit);

  const goldSettlements = alarms.filter(a => a.category === 'gold_debt' || a.category === 'contact_commitment');
  const totalGoldWeight750 = goldSettlements.reduce((sum, a) => sum + (a.goldWeight750 || 0), 0);

  return {
    totalAlarms: alarms.length,
    urgentCount: overdueCount + todayCount,
    overdueCount,
    todayCount,
    near3DaysCount,

    receivableChecksCount: receivableChecks.length,
    receivableChecksAmount: receivableChecks.reduce((sum, a) => sum + (a.amountToman || 0), 0),

    payableChecksCount: payableChecks.length,
    payableChecksAmount: payableChecks.reduce((sum, a) => sum + (a.amountToman || 0), 0),
    payableDeficitAlertsCount: payableDeficits.length,

    goldSettlementCount: goldSettlements.length,
    totalGoldWeight750,
    goldEstimatedValueToman: Math.round(totalGoldWeight750 * goldRate18k),
  };
}
