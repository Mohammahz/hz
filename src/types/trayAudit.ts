import { Product } from '../types';

export interface TrayDefinition {
  id: string;
  name: string;           // مثلاً "سینی ۱ انگشتر زنانه", "سینی ۲ النگو دامله", "سینی ۳ گوشواره میخی", "ویترین ردیف ۱"
  code: string;           // مثلاً TRAY-01
  category?: string;       // دسته‌بندی طلا
  tareWeightGrams: number;// وزن خالی (تار یا پوست) سینی مخمل به گرم
  maxCapacity?: number;   // ظرفیت تقریبی قطعات طلا
  locationZone: string;   // منطقه ویترین: ویترین ۱، ویترین ۲، قفسه پشت سر، گاوصندوق
  description?: string;
}

export interface TrayAuditItemResult {
  productId: string;
  productName: string;
  barcode: string;
  sku: string;
  bookWeight: number;     // وزن ثبت‌شده در نرم‌افزار
  status: 'matched' | 'missing' | 'surplus' | 'discrepancy'; // تطبیق، کسری، مازاد، مغایرت وزنی
  scannedAt?: string;
  actualWeight?: number;
}

export interface TrayAuditSession {
  id: string;
  sessionNumber: string;
  trayId: string;
  trayName: string;
  trayTareWeight: number; // وزن تار سینی
  auditDate: string;      // تاریخ شمسی
  auditTime: string;
  operatorName: string;
  
  // Weights (Fast scale audit)
  grossScaleWeight: number;     // وزن ناخالص خوانده شده از ترازو (طلا + سینی مخمل)
  netScaleWeight: number;       // وزن خالص خوانده شده = gross - tare
  bookTotalWeight: number;      // وزن دفتری کل کالاهای منتسب به این سینی
  weightDiscrepancyGrams: number; // اختلاف وزنی = netScaleWeight - bookTotalWeight (مثبت: اضافه، منفی: کسری)
  toleranceThresholdGrams: number; // آستانه مجاز خطا (مثلاً 0.05 گرم یا ۵ سوت)
  
  // Piece count audit
  bookItemCount: number;        // تعداد دفتری
  scannedItemCount: number;     // تعداد شمارش/اسکن شده
  countDiscrepancy: number;     // اختلاف تعدادی
  
  // Results
  status: 'balanced' | 'shortage' | 'excess' | 'in_progress';
  auditMethod: 'rapid_weight_only' | 'item_by_item_barcode' | 'hybrid';
  
  itemsResults: TrayAuditItemResult[];
  notes?: string;
  createdAt: string;
}

export interface ShowcaseAuditSummary {
  totalTrays: number;
  auditedTraysCount: number;
  totalBookGoldWeight: number;
  totalActualGoldWeight: number;
  netWeightDifference: number; // کل کسری یا فزونی طلا
  discrepancyCount: number;
  lastAuditDate?: string;
}
