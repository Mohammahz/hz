import { PersianCalendarTask } from '../types/calendar';
import { getTodayJalali, addDaysToJalali } from '../utils/jalaliDate';

const today = getTodayJalali();
const d1 = today.str;
const d2 = addDaysToJalali(today.str, 2);
const d3 = addDaysToJalali(today.str, 5);

export const INITIAL_CALENDAR_TASKS: PersianCalendarTask[] = [
  {
    id: 'cal-task-1',
    title: 'تحویل سرویس طلای برلیان عروس',
    date: d1,
    time: '۱۷:۳۰',
    category: 'gold_delivery',
    priority: 'high',
    isCompleted: false,
    contactName: 'سرکار خانم دکتر رحیمی',
    contactPhone: '09121234567',
    amount: 145000000,
    notes: 'وزن کل ۴۲.۵۰۰ گرم با نگین الماس مارکیز و سرتیفیکیت',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cal-task-2',
    title: 'سررسید چک صیادی بانک ملت (فروش اقساطی)',
    date: d2,
    time: '۱۰:۰۰',
    category: 'cheque_due',
    priority: 'high',
    isCompleted: false,
    contactName: 'حاج احمد رضایی',
    contactPhone: '09129876543',
    amount: 68000000,
    notes: 'شماره صیاد: ۱۸۹۴۰۱۷۳۶۵۸۴ - پیگیری واریز به حساب بانک ملت',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cal-task-3',
    title: 'پیگیری مخراجی انگشتر تک‌تخمه از کارگاه آریانا',
    date: d3,
    time: '۱۵:۰۰',
    category: 'workshop',
    priority: 'medium',
    isCompleted: false,
    contactName: 'کارگاه زرگری آریانا (استاد معتمد)',
    contactPhone: '02155663322',
    notes: 'تحویل برلیان پاک ۰.۷۰ قیراط برای سوار کردن روی پایه طلای رزگلد',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cal-task-4',
    title: 'جلسه بنکداری و بررسی مدلهای فیوژن جدید بازار',
    date: d1,
    time: '۱۹:۰۰',
    category: 'meeting',
    priority: 'low',
    isCompleted: true,
    contactName: 'بنکداری مظفری',
    notes: 'بررسی اجرت ساخت النگوهای ریخته‌گری جدید',
    createdAt: new Date().toISOString(),
  }
];
