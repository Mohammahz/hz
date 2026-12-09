import React, { useState, useEffect, useMemo } from 'react';
import { 
  Settings, Save, Download, Upload, 
  RefreshCw, ShieldAlert, Store, Sliders, Database, History, CheckCircle2,
  Trash2, FileCode, Sparkles, Palette, Sun, Moon, Check, Coins, DollarSign, CreditCard,
  Smartphone, Laptop, Globe, Shield, Share2, ArrowDownCircle, Lock, KeyRound,
  FileSpreadsheet, AlertTriangle, Eye, ShieldCheck, Clock, Layers, Users, BookOpen, Hammer,
  Scale, Printer, QrCode, Search, HelpCircle, HardDrive, Cpu, Terminal, ArrowRight,
  SlidersHorizontal, CheckSquare, Zap, ArrowRightLeft, TrendingUp, Bell, Building2
} from 'lucide-react';
import { StoreSettings, AuditLog, CurrencyUnit, ScaleBrandProtocol } from '../types';
import { 
  exportAllDataAsJSON, 
  restoreAllDataFromJSON, 
  resetAllDataToMock, 
  resetAllDataToClean,
  getStoredSettings,
  getStoredProducts,
  getStoredInvoices,
  getStoredContacts,
  getStoredChecks,
  getStoredAccountingDocs,
  getStoredWorkshopOrders
} from '../services/storageService';
import { 
  exportProductsToCSV, 
  exportInvoicesToCSV, 
  exportContactsToCSV, 
  exportChecksToCSV, 
  exportAccountingDocsToCSV, 
  exportWorkshopOrdersToCSV 
} from '../utils/exportUtils';
import { 
  encryptData, 
  decryptData, 
  analyzeBackupHealth, 
  BackupHealthReport 
} from '../utils/cryptoUtils';
import { onInstallPromptChange, promptPwaInstall, forcePurgeCacheAndReload } from '../pwa';
import { AlarmsSettingsTab } from '../components/settings/AlarmsSettingsTab';
import { TaxpayerSettingsTab } from '../components/settings/TaxpayerSettingsTab';

interface SettingsViewProps {
  settings: StoreSettings;
  auditLogs: AuditLog[];
  onSaveSettings: (settings: StoreSettings) => void;
  onRefreshData: () => void;
  onOpenAlarmHub?: () => void;
}

type TabType = 
  | 'general' 
  | 'alarms'
  | 'taxpayer'
  | 'pricing_spread'
  | 'rates_tax' 
  | 'currency' 
  | 'hardware' 
  | 'invoice' 
  | 'appearance' 
  | 'pwa' 
  | 'backup' 
  | 'audit';

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  auditLogs,
  onSaveSettings,
  onRefreshData,
  onOpenAlarmHub,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [canInstallPwa, setCanInstallPwa] = useState<boolean>(false);
  const [pwaInstallStatus, setPwaInstallStatus] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onInstallPromptChange((canInstall) => {
      setCanInstallPwa(canInstall);
    });
    return () => unsub();
  }, []);

  const handleInstallClick = async () => {
    const outcome = await promptPwaInstall();
    if (outcome === 'accepted') {
      setPwaInstallStatus('اپلیکیشن با موفقیت روی دستگاه شما نصب شد!');
    } else if (outcome === 'dismissed') {
      setPwaInstallStatus('نصب اپلیکیشن لغو شد.');
    } else {
      setPwaInstallStatus('دستورالعمل نصب دستی را در زیر مطالعه فرمایید.');
    }
  };

  // Form State
  const [theme, setTheme] = useState<'night' | 'day'>(settings.theme || 'night');
  const [currencyUnit, setCurrencyUnit] = useState<CurrencyUnit>(settings.currencyUnit || 'toman');

  useEffect(() => {
    if (settings.theme) setTheme(settings.theme);
    if (settings.currencyUnit) setCurrencyUnit(settings.currencyUnit);
  }, [settings.theme, settings.currencyUnit]);

  // Store General
  const [storeName, setStoreName] = useState<string>(settings.storeName || 'طلافروشی حاجی‌زاده');
  const [ownerName, setOwnerName] = useState<string>(settings.ownerName || 'علی حاجی‌زاده');
  const [tradeLicenseNumber, setTradeLicenseNumber] = useState<string>(settings.tradeLicenseNumber || '۹۸۴۷۲-الف');
  const [nationalTaxId, setNationalTaxId] = useState<string>(settings.nationalTaxId || '۱۰۱۰۳۸۴۷۵۹۲');
  const [phone, setPhone] = useState<string>(settings.phone || '۰۲۱-۵۵۶۶۷۷۸۸');
  const [address, setAddress] = useState<string>(settings.address || 'تهران، بازار بزرگ، بازار زرگرها، پاساژ طلای ایران، طبقه همکف، پلاک ۴۲');
  const [invoiceFooterNote, setInvoiceFooterNote] = useState<string>(
    settings.invoiceFooterNote || 'طلا و مسکوکات مطابق ضوابط اتحادیه صنف طلا و جواهر تحویل خریدار محترم گردید.'
  );

  // Rates & Tax
  const [defaultProfitPercent, setDefaultProfitPercent] = useState<number>(settings.defaultProfitPercent ?? 7);
  const [defaultTaxPercent, setDefaultTaxPercent] = useState<number>(settings.defaultTaxPercent ?? 10);
  const [standardPurity, setStandardPurity] = useState<number>(settings.standardPurity || 750);
  const [autoUpdateRates, setAutoUpdateRates] = useState<boolean>(settings.autoUpdateRates ?? true);
  const [rateUpdateIntervalMinutes, setRateUpdateIntervalMinutes] = useState<number>(settings.rateUpdateIntervalMinutes || 15);
  const [goldCalculationFormula, setGoldCalculationFormula] = useState<'standard_tax_on_wage_profit' | 'traditional_wholesale'>(
    settings.goldCalculationFormula || 'standard_tax_on_wage_profit'
  );

  // Gold Buy/Sell Spread & Margins (ارزان‌تر خریدن و گران‌تر فروختن طلا و سکه)
  const [goldBuySpreadType, setGoldBuySpreadType] = useState<'percent' | 'fixed_toman'>(settings.goldBuySpreadType || 'percent');
  const [goldBuyDiscountPercent, setGoldBuyDiscountPercent] = useState<number>(settings.goldBuyDiscountPercent ?? 1.5);
  const [goldBuyDiscountFixedToman, setGoldBuyDiscountFixedToman] = useState<number>(settings.goldBuyDiscountFixedToman ?? 50000);
  
  const [goldSellSpreadType, setGoldSellSpreadType] = useState<'percent' | 'fixed_toman'>(settings.goldSellSpreadType || 'percent');
  const [goldSellMarkupPercent, setGoldSellMarkupPercent] = useState<number>(settings.goldSellMarkupPercent ?? 0.8);
  const [goldSellMarkupFixedToman, setGoldSellMarkupFixedToman] = useState<number>(settings.goldSellMarkupFixedToman ?? 30000);
  
  const [coinBuyDiscountFixedToman, setCoinBuyDiscountFixedToman] = useState<number>(settings.coinBuyDiscountFixedToman ?? 200000);
  const [coinSellMarkupFixedToman, setCoinSellMarkupFixedToman] = useState<number>(settings.coinSellMarkupFixedToman ?? 150000);
  const [scrapGoldMeltingLossPercent, setScrapGoldMeltingLossPercent] = useState<number>(settings.scrapGoldMeltingLossPercent ?? 1.0);
  
  const [showSpreadOnMazanehBoard, setShowSpreadOnMazanehBoard] = useState<boolean>(settings.showSpreadOnMazanehBoard ?? true);
  const [autoApplySpreadInPurchases, setAutoApplySpreadInPurchases] = useState<boolean>(settings.autoApplySpreadInPurchases ?? true);
  const [autoApplySpreadInSales, setAutoApplySpreadInSales] = useState<boolean>(settings.autoApplySpreadInSales ?? true);

  // Hardware & Scale
  const [scaleComPort, setScaleComPort] = useState<string>(settings.scaleComPort || 'COM1');
  const [scaleBaudRate, setScaleBaudRate] = useState<number>(settings.scaleBaudRate || 9600);
  const [scaleBrandProtocol, setScaleBrandProtocol] = useState<ScaleBrandProtocol>(settings.scaleBrandProtocol || 'and_gf');
  const [weightPrecision, setWeightPrecision] = useState<number>(settings.weightPrecision || 2);

  // Invoice & Print
  const [invoicePaperSize, setInvoicePaperSize] = useState<'a4' | 'a5' | 'thermal_80mm'>(settings.invoicePaperSize || 'a5');
  const [invoicePrintTemplate, setInvoicePrintTemplate] = useState<'classic_gold' | 'modern_compact' | 'official_tax'>(
    settings.invoicePrintTemplate || 'classic_gold'
  );
  const [invoiceCustomerCopyCount, setInvoiceCustomerCopyCount] = useState<number>(settings.invoiceCustomerCopyCount || 2);
  const [showQrOnInvoice, setShowQrOnInvoice] = useState<boolean>(settings.showQrOnInvoice ?? true);
  const [showBarcodeOnInvoice, setShowBarcodeOnInvoice] = useState<boolean>(settings.showBarcodeOnInvoice ?? true);
  const [showShopLogoOnInvoice, setShowShopLogoOnInvoice] = useState<boolean>(settings.showShopLogoOnInvoice ?? true);

  // Alarms & SMS Templates
  const [alarmDaysBeforeMaturity, setAlarmDaysBeforeMaturity] = useState<number>(settings.alarmDaysBeforeMaturity ?? 3);
  const [alarmLowStockGrams, setAlarmLowStockGrams] = useState<number>(settings.alarmLowStockGrams ?? 2.0);
  const [alarmSoundEnabled, setAlarmSoundEnabled] = useState<boolean>(settings.alarmSoundEnabled ?? true);
  const [smsReminderTemplateCheck, setSmsReminderTemplateCheck] = useState<string>(
    settings.smsReminderTemplateCheck ||
    'جناب آقای/سرکار خانم {contactName} گرامی،\nبا سلام، با احترام یادآوری می‌گردد چک صیادی شما به شماره {sayadNumber} و مبلغ {amount} سررسید مورخ {dueDate} می‌باشد.\nخواهشمند است نسبت به تامین موجودی اقدام فرمایید.\nبا سپاس - {storeName}'
  );
  const [smsReminderTemplateGoldDebt, setSmsReminderTemplateGoldDebt] = useState<string>(
    settings.smsReminderTemplateGoldDebt ||
    'جناب آقای/سرکار خانم {contactName} گرامی،\nبا سلام، مانده حساب تعهد طلای شما نزد {storeName} معادل {goldWeight} گرم طلای ۷۵۰ (یا معادل ریالی {amount}) تا تاریخ {dueDate} می‌باشد.\nجهت هماهنگی تسویه با ما در تماس باشید: {storePhone}'
  );
  const [smsReminderTemplateOrderReady, setSmsReminderTemplateOrderReady] = useState<string>(
    settings.smsReminderTemplateOrderReady ||
    'مشتری گرامی {contactName}،\nسفارش ساخت طلای شما نزد {storeName} با موفقیت آماده تحویل گردید.\nخوشحال می‌شویم جهت دریافت به گالری مراجعه فرمایید.\nتلفن: {storePhone}'
  );

  // Taxpayer System & Official Invoicing
  const [taxpayerMemoryId, setTaxpayerMemoryId] = useState<string>(settings.taxpayerMemoryId || 'A189F2');
  const [taxpayerServiceProvider, setTaxpayerServiceProvider] = useState<string>(settings.taxpayerServiceProvider || 'direct');
  const [taxExemptBaseGold, setTaxExemptBaseGold] = useState<boolean>(settings.taxExemptBaseGold ?? true);
  const [storeIban, setStoreIban] = useState<string>(settings.storeIban || 'IR920120000000001234567890');
  const [storeCardNumber, setStoreCardNumber] = useState<string>(settings.storeCardNumber || '۶۰۳۷-۹۹۷۵-۱۲۳۴-۵۶۷۸');
  const [storePostalCode, setStorePostalCode] = useState<string>(settings.storePostalCode || '۱۱۶۷۸۳۴۵۲۱');
  const [storeEconomicCode, setStoreEconomicCode] = useState<string>(settings.storeEconomicCode || settings.nationalTaxId || '411894201389');

  // Scale Simulator / Test Tool State
  const [simulatedWeight, setSimulatedWeight] = useState<number>(14.285);
  const [isTestingScale, setIsTestingScale] = useState<boolean>(false);
  const [scaleTestLog, setScaleTestLog] = useState<string | null>(null);

  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [resetModalType, setResetModalType] = useState<'clean' | 'mock' | null>(null);

  const showSuccessBanner = (msg: string) => {
    setActionSuccessMessage(msg);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  const getCombinedSettings = (): StoreSettings => ({
    ...settings,
    storeName,
    ownerName,
    tradeLicenseNumber,
    nationalTaxId,
    phone,
    address,
    invoiceFooterNote,
    defaultProfitPercent,
    defaultTaxPercent,
    standardPurity,
    autoUpdateRates,
    rateUpdateIntervalMinutes,
    goldCalculationFormula,
    scaleComPort,
    scaleBaudRate,
    scaleBrandProtocol,
    weightPrecision,
    invoicePaperSize,
    invoicePrintTemplate,
    invoiceCustomerCopyCount,
    showQrOnInvoice,
    showBarcodeOnInvoice,
    showShopLogoOnInvoice,
    theme,
    currencyUnit,
    goldBuySpreadType,
    goldBuyDiscountPercent,
    goldBuyDiscountFixedToman,
    goldSellSpreadType,
    goldSellMarkupPercent,
    goldSellMarkupFixedToman,
    coinBuyDiscountFixedToman,
    coinSellMarkupFixedToman,
    scrapGoldMeltingLossPercent,
    showSpreadOnMazanehBoard,
    autoApplySpreadInPurchases,
    autoApplySpreadInSales,
    alarmDaysBeforeMaturity,
    alarmLowStockGrams,
    alarmSoundEnabled,
    smsReminderTemplateCheck,
    smsReminderTemplateGoldDebt,
    smsReminderTemplateOrderReady,
    taxpayerMemoryId,
    taxpayerServiceProvider,
    taxExemptBaseGold,
    storeIban,
    storeCardNumber,
    storePostalCode,
    storeEconomicCode,
  });

  const handleSelectCurrency = (newUnit: CurrencyUnit) => {
    setCurrencyUnit(newUnit);
    const updated = { ...getCombinedSettings(), currencyUnit: newUnit };
    onSaveSettings(updated);
    showSuccessBanner(
      newUnit === 'rial'
        ? 'واحد پول نرم‌افزار به «ریال» تغییر یافت و در تمامی بخش‌ها و فاکتورها اعمال شد.'
        : 'واحد پول نرم‌افزار به «تومان» تغییر یافت و در تمامی بخش‌ها و فاکتورها اعمال شد.'
    );
  };

  const handleSelectTheme = (newTheme: 'night' | 'day') => {
    setTheme(newTheme);
    const updated = { ...getCombinedSettings(), theme: newTheme };
    onSaveSettings(updated);
    showSuccessBanner(
      newTheme === 'day' 
        ? 'پوسته روز (سفید و سرمه‌ای زرگری) فعال شد.' 
        : 'پوسته شب (زغالی و طلایی لوکس) فعال شد.'
    );
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const updated = getCombinedSettings();
    onSaveSettings(updated);
    setSavedSuccess(true);
    showSuccessBanner('تنظیمات و پیکربندی با موفقیت ذخیره شد.');
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Test Scale Simulator
  const handleTestScaleConnection = () => {
    setIsTestingScale(true);
    setScaleTestLog('در حال برقراری ارتباط با پورت ' + scaleComPort + ' با نرخ ' + scaleBaudRate + ' bps...');
    setTimeout(() => {
      const sample = (Math.random() * 20 + 5).toFixed(weightPrecision);
      setSimulatedWeight(parseFloat(sample));
      setIsTestingScale(false);
      setScaleTestLog(`✓ ارتباط موفق! پکت داده از ترازو دریافت شد: [ST,GS,+00${sample}g]`);
    }, 800);
  };

  // Security, Encryption & Backup State
  const [isEncryptModalOpen, setIsEncryptModalOpen] = useState<boolean>(false);
  const [encryptPassword, setEncryptPassword] = useState<string>('');
  const [encryptPasswordConfirm, setEncryptPasswordConfirm] = useState<string>('');
  const [encryptError, setEncryptError] = useState<string | null>(null);

  const [isDecryptModalOpen, setIsDecryptModalOpen] = useState<boolean>(false);
  const [decryptPassword, setDecryptPassword] = useState<string>('');
  const [decryptError, setDecryptError] = useState<string | null>(null);
  const [pendingEncryptedContent, setPendingEncryptedContent] = useState<string | null>(null);

  const [isHealthModalOpen, setIsHealthModalOpen] = useState<boolean>(false);
  const [healthReport, setHealthReport] = useState<BackupHealthReport | null>(null);
  const [pendingRestoreContent, setPendingRestoreContent] = useState<string | null>(null);

  const [lastBackupDate, setLastBackupDate] = useState<string>(() => {
    return localStorage.getItem('gold_last_backup_timestamp') || 'تاکنون ذخیره نشده';
  });
  const [backupInterval, setBackupInterval] = useState<string>(() => {
    return localStorage.getItem('gold_backup_reminder_interval') || 'daily';
  });

  const recordBackupSuccess = () => {
    const nowStr = new Date().toLocaleString('fa-IR');
    localStorage.setItem('gold_last_backup_timestamp', nowStr);
    setLastBackupDate(nowStr);
  };

  const handleSaveReminderInterval = (interval: string) => {
    setBackupInterval(interval);
    localStorage.setItem('gold_backup_reminder_interval', interval);
    showSuccessBanner('تنظیمات یادآور پشتیبان‌گیری دوره‌ای ذخیره شد.');
  };

  // Standard JSON Backup Export
  const handleExportBackup = () => {
    const json = exportAllDataAsJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `پشتیبان_طلافروشی_حاجی‌زاده_${new Date().toLocaleDateString('fa-IR').replace(/\//g, '-')}.json`;
    link.click();
    recordBackupSuccess();
    showSuccessBanner('فایل پشتیبان استاندارد با موفقیت دانلود شد.');
  };

  // Encrypted Backup Export
  const handleConfirmEncryptedBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!encryptPassword || encryptPassword.length < 4) {
      setEncryptError('رمز عبور باید حداقل ۴ کاراکتر باشد.');
      return;
    }
    if (encryptPassword !== encryptPasswordConfirm) {
      setEncryptError('تکرار رمز عبور با رمز اصلی مطابقت ندارد.');
      return;
    }

    try {
      const plainJson = exportAllDataAsJSON();
      const encryptedJson = await encryptData(plainJson, encryptPassword);
      const blob = new Blob([encryptedJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `پشتیبان_رمزگذاری_طلافروشی_${new Date().toLocaleDateString('fa-IR').replace(/\//g, '-')}.goldbackup`;
      link.click();
      recordBackupSuccess();
      setIsEncryptModalOpen(false);
      setEncryptPassword('');
      setEncryptPasswordConfirm('');
      setEncryptError(null);
      showSuccessBanner('فایل پشتیبان رمزنگاری‌شده فوق امنیتی با موفقیت دانلود شد.');
    } catch (err: any) {
      setEncryptError('خطا در رمزنگاری فایل: ' + (err.message || 'نامشخص'));
    }
  };

  // File Upload Processor
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      try {
        if (content.includes('"format": "gold-encrypted-backup"') || content.includes('"format":"gold-encrypted-backup"')) {
          setPendingEncryptedContent(content);
          setDecryptPassword('');
          setDecryptError(null);
          setIsDecryptModalOpen(true);
        } else {
          const report = analyzeBackupHealth(content);
          setHealthReport(report);
          setPendingRestoreContent(content);
          setIsHealthModalOpen(true);
        }
      } catch (err) {
        showSuccessBanner('خطا در خواندن فایل پشتیبان!');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Decrypt and Forward to Health Modal
  const handleConfirmDecrypt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingEncryptedContent) return;

    try {
      setDecryptError(null);
      const decryptedJson = await decryptData(pendingEncryptedContent, decryptPassword);
      setIsDecryptModalOpen(false);
      setPendingEncryptedContent(null);
      setDecryptPassword('');

      const report = analyzeBackupHealth(decryptedJson);
      setHealthReport(report);
      setPendingRestoreContent(decryptedJson);
      setIsHealthModalOpen(true);
    } catch (err: any) {
      setDecryptError(err.message || 'رمز عبور وارد شده اشتباه است.');
    }
  };

  // Final Confirmed Restore Execution
  const executeFinalRestore = () => {
    if (!pendingRestoreContent) return;
    const success = restoreAllDataFromJSON(pendingRestoreContent);
    if (success) {
      onRefreshData();
      const freshSettings = getStoredSettings();
      setStoreName(freshSettings.storeName);
      setOwnerName(freshSettings.ownerName);
      setTradeLicenseNumber(freshSettings.tradeLicenseNumber);
      setNationalTaxId(freshSettings.nationalTaxId);
      setPhone(freshSettings.phone);
      setAddress(freshSettings.address);
      setInvoiceFooterNote(freshSettings.invoiceFooterNote);
      setDefaultProfitPercent(freshSettings.defaultProfitPercent);
      setDefaultTaxPercent(freshSettings.defaultTaxPercent);
      setStandardPurity(freshSettings.standardPurity);
      setScaleBaudRate(freshSettings.scaleBaudRate || 9600);

      setIsHealthModalOpen(false);
      setPendingRestoreContent(null);
      setHealthReport(null);
      showSuccessBanner('اطلاعات پایگاه داده با موفقیت کامل و ممیزی سلامت بازیابی شد.');
    } else {
      showSuccessBanner('خطا در بازیابی اطلاعات: ساختار داده‌ها مخدوش است.');
    }
  };

  // Multi-Module CSV / Excel Handlers
  const handleExportProducts = () => {
    const prods = getStoredProducts();
    exportProductsToCSV(prods);
    showSuccessBanner(`خروجی اکسل انبار (${prods.length} کالا) دانلود شد.`);
  };

  const handleExportInvoices = () => {
    const invs = getStoredInvoices();
    exportInvoicesToCSV(invs);
    showSuccessBanner(`خروجی اکسل فاکتورهای فروش (${invs.length} فاکتور) دانلود شد.`);
  };

  const handleExportContacts = () => {
    const conts = getStoredContacts();
    exportContactsToCSV(conts);
    showSuccessBanner(`خروجی اکسل دفتر اشخاص و حساب‌ها (${conts.length} نفر) دانلود شد.`);
  };

  const handleExportChecks = () => {
    const chks = getStoredChecks();
    exportChecksToCSV(chks);
    showSuccessBanner(`خروجی اکسل اسناد چک و صیادی (${chks.length} فقره) دانلود شد.`);
  };

  const handleExportAccounting = () => {
    const docs = getStoredAccountingDocs();
    exportAccountingDocsToCSV(docs);
    showSuccessBanner(`خروجی اکسل دفتر روزنامه و اسناد دوبل (${docs.length} سند) دانلود شد.`);
  };

  const handleExportWorkshops = () => {
    const ords = getStoredWorkshopOrders();
    exportWorkshopOrdersToCSV(ords);
    showSuccessBanner(`خروجی اکسل سفارشات کارگاهی (${ords.length} سفارش) دانلود شد.`);
  };

  // Download empty clean database JSON template
  const handleDownloadCleanJSON = () => {
    const cleanData = {
      version: '2.5.0',
      exportedAt: new Date().toISOString(),
      store: storeName || 'فروشگاه طلا و جواهر',
      data: {
        products: [],
        invoices: [],
        purchases: [],
        contacts: [],
        debts: [],
        checks: [],
        bankAccounts: [],
        cashboxes: [],
        posTerminals: [],
        workshops: [],
        accountingDocs: [],
        settings: getStoredSettings(),
      }
    };
    const blob = new Blob([JSON.stringify(cleanData, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gold_system_clean_database_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showSuccessBanner('فایل ساختار دیتابیس خام با موفقیت دانلود شد.');
  };

  // Safe In-App Confirmation Reset to Clean / Normal
  const executeResetToClean = () => {
    resetAllDataToClean();
    onRefreshData();
    const fresh = getStoredSettings();
    setStoreName(fresh.storeName);
    setOwnerName(fresh.ownerName);
    setTradeLicenseNumber(fresh.tradeLicenseNumber);
    setNationalTaxId(fresh.nationalTaxId);
    setPhone(fresh.phone);
    setAddress(fresh.address);
    setInvoiceFooterNote(fresh.invoiceFooterNote);
    setDefaultProfitPercent(fresh.defaultProfitPercent);
    setDefaultTaxPercent(fresh.defaultTaxPercent);
    setStandardPurity(fresh.standardPurity);
    setScaleBaudRate(fresh.scaleBaudRate || 9600);
    setResetModalType(null);
    showSuccessBanner('تمام اطلاعات (کالاها، فاکتورها، مخاطبان، چک‌ها، بدهی‌ها و خزانه‌داری) به طور کامل پاکسازی شدند. برنامه مانند روز اول بدون هیچ داده‌ای آماده به کار است.');
  };

  // Safe In-App Confirmation Reset to Mock Data
  const executeResetToMock = () => {
    resetAllDataToMock();
    onRefreshData();
    const fresh = getStoredSettings();
    setStoreName(fresh.storeName);
    setOwnerName(fresh.ownerName);
    setTradeLicenseNumber(fresh.tradeLicenseNumber);
    setNationalTaxId(fresh.nationalTaxId);
    setPhone(fresh.phone);
    setAddress(fresh.address);
    setInvoiceFooterNote(fresh.invoiceFooterNote);
    setDefaultProfitPercent(fresh.defaultProfitPercent);
    setDefaultTaxPercent(fresh.defaultTaxPercent);
    setStandardPurity(fresh.standardPurity);
    setScaleBaudRate(fresh.scaleBaudRate || 9600);
    setResetModalType(null);
    showSuccessBanner('داده‌های نمونه آزمایشی (Demo) شامل تقویم، حساب‌ها، پوز و مصنوعات طلا با موفقیت بارگذاری شدند.');
  };

  const tabsConfig = [
    { id: 'general', label: 'اطلاعات فروشگاه', icon: Store, desc: 'نام گالری، شماره پروانه اتحادیه، تلفن و شبا' },
    { id: 'alarms', label: 'آلارم سررسید و پیامک', icon: Bell, desc: 'مهلت هشدارها، الگوهای پیامک چک و بدهی طلا' },
    { id: 'taxpayer', label: 'سامانه مودیان و مالیات', icon: Building2, desc: 'شناسه حافظه مالیاتی، معافیت اصل طلا و ارزش افزوده' },
    { id: 'pricing_spread', label: 'حاشیه و اسپرد خرید/فروش طلا', icon: ArrowRightLeft, desc: 'میزان ارزان‌تر خریدن و گران‌تر فروختن طلا و سکه' },
    { id: 'rates_tax', label: 'سود، مالیات و مظنه', icon: Sliders, desc: 'سود مصوب، مالیات ارزش افزوده و فرمول محاسبات' },
    { id: 'currency', label: 'واحد پول و اعشار', icon: Coins, desc: 'تومان یا ریال و دقت ارقام وزن طلا' },
    { id: 'hardware', label: 'ترازو و تجهیزات', icon: Scale, desc: 'ترازوی دیجیتال، پورت سریال و بارکدخوان' },
    { id: 'invoice', label: 'شخصی‌سازی فاکتور', icon: Printer, desc: 'قالب زرگری، رسمی مودیان، تعداد نسخ و بارکد' },
    { id: 'appearance', label: 'پوسته و تم', icon: Palette, desc: 'تم شب (لوکس طلایی) و تم روز (سفید و سرمه‌ای)' },
    { id: 'pwa', label: 'نصب اپلیکیشن (PWA)', icon: Smartphone, desc: 'نصب روی ویندوز، مک، آیفون و اندروید' },
    { id: 'backup', label: 'پشتیبان، اکسل و داده‌ها', icon: ShieldCheck, desc: 'خروجی اکسل ۶ ماژول، فایل امنیتی AES و ریست' },
    { id: 'audit', label: 'لاگ وقایع و امنیت', icon: History, desc: 'سوابق فعالیت کاربران و ردیابی عملیات' },
  ];

  const filteredTabs = useMemo(() => {
    if (!searchQuery.trim()) return tabsConfig;
    const q = searchQuery.toLowerCase().trim();
    return tabsConfig.filter(t => 
      t.label.toLowerCase().includes(q) || 
      t.desc.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="space-y-6 select-none">
      
      {/* Header & Quick Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 sm:p-5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Settings size={22} />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-100 flex items-center gap-2">
              <span>مرکز تنظیمات و پیکربندی زرگری</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 font-mono">
                v2.5 Pro
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              مدیریت یکپارچه هویت فروشگاه، ضرایب مالیاتی، ترازوی دیجیتال، فاکتورها، فایل‌های اکسل و امنیت پایگاه داده
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {savedSuccess && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950 text-emerald-300 border border-emerald-700 rounded-xl text-xs font-bold animate-in fade-in">
              <CheckCircle2 size={16} className="text-emerald-400" />
              <span>تنظیمات ذخیره شد!</span>
            </div>
          )}

          {actionSuccessMessage && !savedSuccess && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950 text-emerald-300 border border-emerald-700 rounded-xl text-xs font-bold animate-in fade-in">
              <CheckCircle2 size={16} className="text-emerald-400" />
              <span>{actionSuccessMessage}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => handleSave()}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
          >
            <Save size={15} />
            <span>ذخیره کلیه تغییرات</span>
          </button>
        </div>
      </div>

      {/* Quick Search & Tab Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در تنظیمات (مثلاً: ترازو، مالیات، تومان، فاکتور، اکسل، پوز)..."
            className="w-full bg-slate-900 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-3 pr-9 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none transition-all"
          />
          <Search size={15} className="absolute right-3 top-2.5 text-slate-500 pointer-events-none" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute left-2.5 top-2 text-[10px] bg-slate-800 text-slate-400 hover:text-slate-200 px-1.5 py-0.5 rounded"
            >
              پاک کردن
            </button>
          )}
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-2">
          <span>واحد فعال:</span>
          <span className="font-bold text-amber-400">{currencyUnit === 'toman' ? 'تومان' : 'ریال'}</span>
          <span className="text-slate-600">|</span>
          <span>پوسته:</span>
          <span className="font-bold text-slate-200">{theme === 'night' ? 'شب (تاریک)' : 'روز (روشن)'}</span>
        </div>
      </div>

      {/* Modern Tabs Navigation Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-9 gap-2">
        {filteredTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border text-center transition-all cursor-pointer select-none active:scale-95 ${
                isActive
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20 font-black'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border-slate-800'
              }`}
            >
              <Icon size={18} className={`mb-1.5 ${isActive ? 'text-slate-950' : 'text-amber-400/80'}`} />
              <span className="text-[11px] sm:text-xs leading-tight font-bold">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: GENERAL STORE IDENTITY */}
      {/* ========================================================================= */}
      {activeTab === 'general' && (
        <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
              <Store size={18} className="text-amber-400" />
              <h3>اطلاعات هویتی و پروانه کسب گالری طلا</h3>
            </div>
            <span className="text-slate-400 text-[11px]">درج در سربرگ فاکتور رسمی و گزارشات مودیان</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">نام گالری / طلافروشی:</label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 font-bold text-xs focus:border-amber-500"
                placeholder="مثال: طلافروشی حاجی‌زاده"
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">نام مدیریت / متصدی پروانه:</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 text-xs focus:border-amber-500"
                placeholder="مثال: حاج علی حاجی‌زاده"
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">شماره پروانه کسب اتحادیه طلا و جواهر:</label>
              <input
                type="text"
                value={tradeLicenseNumber}
                onChange={(e) => setTradeLicenseNumber(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs focus:border-amber-500"
                placeholder="مثال: ۹۸۴۷۲-الف"
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">شناسه اقتصادی / کد مالیاتی مودیان:</label>
              <input
                type="text"
                value={nationalTaxId}
                onChange={(e) => setNationalTaxId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs focus:border-amber-500"
                placeholder="مثال: ۱۰۱۰۳۸۴۷۵۹۲"
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">تلفن‌های تماس فروشگاه:</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs focus:border-amber-500"
                placeholder="مثال: ۰۲۱-۵۵۶۶۷۷۸۸ | همراه: ۰۹۱۲..."
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">آدرس دقیق گالری طلا:</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 text-xs focus:border-amber-500"
                placeholder="مثال: تهران، بازار زرگرها، پاساژ طلا..."
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">شماره شبا بانکی گالری طلا (IR...):</label>
              <input
                type="text"
                value={storeIban}
                onChange={(e) => setStoreIban(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs focus:border-amber-500"
                placeholder="IR920120000000001234567890"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">جهت درج در فاکتور رسمی خریدار</span>
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">شماره کارت بانکی گالری طلا:</label>
              <input
                type="text"
                value={storeCardNumber}
                onChange={(e) => setStoreCardNumber(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs focus:border-amber-500"
                placeholder="۶۰۳۷-۹۹۷۵-۱۲۳۴-۵۶۷۸"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">جهت سهولت واریز وجه توسط مشتریان</span>
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">کد پستی ۱۰ رقمی گالری:</label>
              <input
                type="text"
                maxLength={10}
                value={storePostalCode}
                onChange={(e) => setStorePostalCode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs focus:border-amber-500"
                placeholder="۱۱۶۷۸۳۴۵۲۱"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">کد پستی مورد تایید سامانه مودیان</span>
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-bold mb-1.5 block">متن پیش‌فرض ضوابط و تذکرات قانونی پاورقی فاکتور:</label>
            <textarea
              rows={3}
              value={invoiceFooterNote}
              onChange={(e) => setInvoiceFooterNote(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-slate-100 text-xs focus:border-amber-500 leading-relaxed"
              placeholder="متن توافق‌نامه، ضمانت عیار طلا، نحوه مرجوعی و قوانین فاکتور رسمی..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Save size={16} />
              <span>ذخیره مشخصات فروشگاه</span>
            </button>
          </div>
        </form>
      )}

      {/* ========================================================================= */}
      {/* TAB: ALARMS & MATURITY NOTIFICATIONS */}
      {/* ========================================================================= */}
      {activeTab === 'alarms' && (
        <AlarmsSettingsTab
          settings={settings}
          alarmDaysBeforeMaturity={alarmDaysBeforeMaturity}
          setAlarmDaysBeforeMaturity={setAlarmDaysBeforeMaturity}
          alarmLowStockGrams={alarmLowStockGrams}
          setAlarmLowStockGrams={setAlarmLowStockGrams}
          alarmSoundEnabled={alarmSoundEnabled}
          setAlarmSoundEnabled={setAlarmSoundEnabled}
          smsReminderTemplateCheck={smsReminderTemplateCheck}
          setSmsReminderTemplateCheck={setSmsReminderTemplateCheck}
          smsReminderTemplateGoldDebt={smsReminderTemplateGoldDebt}
          setSmsReminderTemplateGoldDebt={setSmsReminderTemplateGoldDebt}
          smsReminderTemplateOrderReady={smsReminderTemplateOrderReady}
          setSmsReminderTemplateOrderReady={setSmsReminderTemplateOrderReady}
          onOpenAlarmHub={onOpenAlarmHub}
          storeName={storeName}
          phone={phone}
        />
      )}

      {/* ========================================================================= */}
      {/* TAB: TAXPAYER SYSTEM & GOLD VAT LAW */}
      {/* ========================================================================= */}
      {activeTab === 'taxpayer' && (
        <TaxpayerSettingsTab
          settings={settings}
          taxpayerMemoryId={taxpayerMemoryId}
          setTaxpayerMemoryId={setTaxpayerMemoryId}
          taxpayerServiceProvider={taxpayerServiceProvider}
          setTaxpayerServiceProvider={setTaxpayerServiceProvider}
          taxExemptBaseGold={taxExemptBaseGold}
          setTaxExemptBaseGold={setTaxExemptBaseGold}
          nationalTaxId={nationalTaxId}
          setNationalTaxId={setNationalTaxId}
          storeEconomicCode={storeEconomicCode}
          setStoreEconomicCode={setStoreEconomicCode}
          storePostalCode={storePostalCode}
          setStorePostalCode={setStorePostalCode}
          defaultTaxPercent={defaultTaxPercent}
          setDefaultTaxPercent={setDefaultTaxPercent}
          defaultProfitPercent={defaultProfitPercent}
          goldCalculationFormula={goldCalculationFormula}
          setGoldCalculationFormula={setGoldCalculationFormula}
        />
      )}

      {/* ========================================================================= */}
      {/* TAB 2: CURRENCY & PRECISION */}
      {/* ========================================================================= */}
      {activeTab === 'currency' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
              <Coins size={18} className="text-amber-400" />
              <h3>انتخاب واحد پول و دقت اعشار وزن طلا</h3>
            </div>
            <span className="text-slate-400 text-[11px]">اعمال در تمام محاسبات، ویترین، فاکتورها و دفاتر</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Currency Option 1: Toman */}
            <div 
              onClick={() => handleSelectCurrency('toman')}
              className={`cursor-pointer rounded-2xl p-5 border-2 transition-all relative flex flex-col justify-between ${
                currencyUnit === 'toman'
                  ? 'bg-slate-950 border-amber-500 shadow-lg shadow-amber-500/10 ring-2 ring-amber-500/30'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
              }`}
            >
              {currencyUnit === 'toman' && (
                <div className="absolute top-4 left-4 bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-sm">
                  <Check size={13} />
                  <span>واحد فعال سیستم</span>
                </div>
              )}

              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
                    <span className="text-base font-black">ت</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-100 text-sm">تومان (Toman)</h4>
                    <p className="text-[11px] text-slate-400">واحد رایج بازارهای طلا و صنف زرگران</p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 space-y-2 mb-4 font-mono text-slate-200">
                  <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-800">
                    <span className="text-slate-400 font-sans">طلای ۱۸ عیار (هر گرم):</span>
                    <span className="font-bold text-amber-300">۱۹,۰۴۰,۰۰۰ تومان</span>
                  </div>
                  <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-800">
                    <span className="text-slate-400 font-sans">فاکتور سرویس کارتیر:</span>
                    <span className="font-bold text-slate-100">۱۰۸,۴۲۰,۰۰۰ تومان</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-sans">موجودی صندوق نقد:</span>
                    <span className="font-bold text-emerald-400">۱۸۵,۰۰۰,۰۰۰ تومان</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleSelectCurrency('toman'); }}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  currencyUnit === 'toman'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                {currencyUnit === 'toman' ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>واحد تومان فعال است</span>
                  </>
                ) : (
                  <span>انتخاب و فعال‌سازی تومان</span>
                )}
              </button>
            </div>

            {/* Currency Option 2: Rial */}
            <div 
              onClick={() => handleSelectCurrency('rial')}
              className={`cursor-pointer rounded-2xl p-5 border-2 transition-all relative flex flex-col justify-between ${
                currencyUnit === 'rial'
                  ? 'bg-slate-950 border-blue-500 shadow-lg shadow-blue-500/10 ring-2 ring-blue-500/30'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
              }`}
            >
              {currencyUnit === 'rial' && (
                <div className="absolute top-4 left-4 bg-blue-500 text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-sm">
                  <Check size={13} />
                  <span>واحد فعال سیستم</span>
                </div>
              )}

              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-inner">
                    <span className="text-base font-black">ریال</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-100 text-sm">ریال (IRR / Rial)</h4>
                    <p className="text-[11px] text-slate-400">واحد رسمی مالیاتی، بانکی و سامانه مودیان</p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 space-y-2 mb-4 font-mono text-slate-200">
                  <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-800">
                    <span className="text-slate-400 font-sans">طلای ۱۸ عیار (هر گرم):</span>
                    <span className="font-bold text-blue-300">۱۹۰,۴۰۰,۰۰۰ ریال</span>
                  </div>
                  <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-800">
                    <span className="text-slate-400 font-sans">فاکتور سرویس کارتیر:</span>
                    <span className="font-bold text-slate-100">۱,۰۸۴,۲۰۰,۰۰۰ ریال</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-sans">موجودی صندوق نقد:</span>
                    <span className="font-bold text-emerald-400">۱,۸۵۰,۰۰۰,۰۰۰ ریال</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleSelectCurrency('rial'); }}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  currencyUnit === 'rial'
                    ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                {currencyUnit === 'rial' ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>واحد ریال فعال است</span>
                  </>
                ) : (
                  <span>انتخاب و فعال‌سازی ریال</span>
                )}
              </button>
            </div>
          </div>

          {/* Weight Precision Setting */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
            <h4 className="font-bold text-slate-200 text-xs flex items-center gap-2">
              <Scale size={16} className="text-amber-400" />
              <span>دقت ارقام اعشار وزن طلا (سوت و گرم)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label 
                onClick={() => setWeightPrecision(2)}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  weightPrecision === 2 ? 'bg-amber-950/40 border-amber-500/80 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="font-bold text-xs">۲ رقم اعشار (دقت ۰.۰۱ گرم - صدم گرم)</div>
                  <div className="text-[10px] text-slate-400">استاندارد مغازه‌های خرده‌فروشی طلا (مثال: ۱۲.۴۵ گرم)</div>
                </div>
                <input type="radio" name="weightPrec" checked={weightPrecision === 2} onChange={() => setWeightPrecision(2)} />
              </label>

              <label 
                onClick={() => setWeightPrecision(3)}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  weightPrecision === 3 ? 'bg-amber-950/40 border-amber-500/80 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="font-bold text-xs">۳ رقم اعشار (دقت ۰.۰۰۱ گرم - یک سوت طلا)</div>
                  <div className="text-[10px] text-slate-400">مخصوص آزمایشگاه‌های ری‌گیری و بنکداری (مثال: ۱۲.۴۵۸ گرم)</div>
                </div>
                <input type="radio" name="weightPrec" checked={weightPrecision === 3} onChange={() => setWeightPrecision(3)} />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB: PRICING SPREAD & BUY/SELL MARGINS */}
      {/* ========================================================================= */}
      {activeTab === 'pricing_spread' && (
        <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5 text-slate-100 font-bold text-sm">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <ArrowRightLeft size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">تنظیم حاشیه و اسپرد خرید و فروش طلا و مسکوکات</h3>
                <p className="text-[11px] text-slate-400 font-normal">
                  تعیین هوشمند میزان ارزان‌تر خریدن طلا از مشتری (تخفیف خرید) و گران‌تر فروختن طلا به مشتری (سود مظنه)
                </p>
              </div>
            </div>
            <span className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full font-mono self-start sm:self-auto">
              سود تضمینی معاملات زرگری
            </span>
          </div>

          {/* Interactive Live Profit & Spread Simulator */}
          {(() => {
            const sampleBaseRate = 19040000; // نمونه نرخ ۱۸ عیار
            const buyDiscountVal = goldBuySpreadType === 'percent' 
              ? Math.round(sampleBaseRate * (goldBuyDiscountPercent / 100)) 
              : goldBuyDiscountFixedToman;
            const effectiveBuyRate = Math.max(0, sampleBaseRate - buyDiscountVal);

            const sellMarkupVal = goldSellSpreadType === 'percent'
              ? Math.round(sampleBaseRate * (goldSellMarkupPercent / 100))
              : goldSellMarkupFixedToman;
            const effectiveSellRate = sampleBaseRate + sellMarkupVal;

            const totalSpreadPerGram = effectiveSellRate - effectiveBuyRate;
            const totalSpreadPerMesghal = Math.round(totalSpreadPerGram * 4.331802);
            const totalSpreadPercent = effectiveBuyRate > 0 ? ((totalSpreadPerGram / effectiveBuyRate) * 100).toFixed(2) : '0';

            return (
              <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-amber-400" />
                    <span className="font-bold text-slate-200 text-xs">
                      شبیه‌ساز زنده نرخ و سود معاملات (با فرض مظنه هر گرم: {sampleBaseRate.toLocaleString('fa-IR')} تومان)
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">محاسبه در لحظه</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {/* Card 1: Buy Rate */}
                  <div className="bg-slate-900/90 border border-rose-500/30 p-3.5 rounded-xl space-y-1.5">
                    <span className="text-[11px] text-slate-400 block font-medium">نرخ خرید شما از مشتری (ارزان‌تر):</span>
                    <div className="text-xl font-black text-rose-300 font-mono">
                      {effectiveBuyRate.toLocaleString('fa-IR')}
                      <span className="text-xs font-sans text-slate-400 mr-1 font-normal">تومان/گرم</span>
                    </div>
                    <div className="text-[10px] text-rose-400/90 font-mono">
                      تخفیف خرید: {buyDiscountVal.toLocaleString('fa-IR')} تومان ({goldBuySpreadType === 'percent' ? `${goldBuyDiscountPercent}%` : 'ثابت'})
                    </div>
                  </div>

                  {/* Card 2: Sell Rate */}
                  <div className="bg-slate-900/90 border border-emerald-500/30 p-3.5 rounded-xl space-y-1.5">
                    <span className="text-[11px] text-slate-400 block font-medium">نرخ فروش شما به مشتری (گران‌تر):</span>
                    <div className="text-xl font-black text-emerald-300 font-mono">
                      {effectiveSellRate.toLocaleString('fa-IR')}
                      <span className="text-xs font-sans text-slate-400 mr-1 font-normal">تومان/گرم</span>
                    </div>
                    <div className="text-[10px] text-emerald-400/90 font-mono">
                      مارک‌آپ فروش: +{sellMarkupVal.toLocaleString('fa-IR')} تومان ({goldSellSpreadType === 'percent' ? `${goldSellMarkupPercent}%` : 'ثابت'})
                    </div>
                  </div>

                  {/* Card 3: Net Spread Margin */}
                  <div className="bg-amber-500/10 border border-amber-500/40 p-3.5 rounded-xl space-y-1.5">
                    <span className="text-[11px] text-amber-300 block font-bold">سود خالص اختلاف مظنه (اسپرد):</span>
                    <div className="text-xl font-black text-amber-300 font-mono">
                      +{totalSpreadPerGram.toLocaleString('fa-IR')}
                      <span className="text-xs font-sans text-slate-400 mr-1 font-normal">تومان/گرم</span>
                    </div>
                    <div className="text-[10px] text-amber-200/80 font-mono flex items-center justify-between">
                      <span>هر مثقال آبشده: +{totalSpreadPerMesghal.toLocaleString('fa-IR')} تومان</span>
                      <span className="font-bold bg-amber-500/20 px-1.5 py-0.5 rounded text-amber-300">+{totalSpreadPercent}%</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Configuration Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Box 1: Buy Margin Configuration */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs pb-2 border-b border-slate-800">
                <ArrowDownCircle size={16} />
                <h4>۱. تنظیمات خرید طلا از مشتری (ارزان‌تر خریدن)</h4>
              </div>

              <div>
                <label className="text-slate-300 font-bold mb-1.5 block">روش محاسبه تخفیف خرید طلا از مشتری:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGoldBuySpreadType('percent')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      goldBuySpreadType === 'percent'
                        ? 'bg-rose-950/60 border-rose-500 text-rose-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    درصدی (%) از نرخ روز
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoldBuySpreadType('fixed_toman')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      goldBuySpreadType === 'fixed_toman'
                        ? 'bg-rose-950/60 border-rose-500 text-rose-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    مبلغ ثابت تومانی بر هر گرم
                  </button>
                </div>
              </div>

              {goldBuySpreadType === 'percent' ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-slate-300 font-bold">درصد ارزان‌تر خریدن طلا از مظنه روز (%):</label>
                    <span className="text-xs font-mono font-bold text-rose-300">{goldBuyDiscountPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="8"
                    step="0.1"
                    value={goldBuyDiscountPercent}
                    onChange={(e) => setGoldBuyDiscountPercent(Number(e.target.value))}
                    className="w-full accent-rose-500 h-2 bg-slate-900 rounded-lg cursor-pointer"
                  />
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="20"
                      value={goldBuyDiscountPercent}
                      onChange={(e) => setGoldBuyDiscountPercent(Number(e.target.value))}
                      className="w-28 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-slate-100 text-xs focus:border-rose-500"
                    />
                    <span className="text-[10px] text-slate-500">عرف بازار زرگران: ۱ تا ۲ درصد زیر تابلو</span>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-slate-300 font-bold mb-1.5 block">مبلغ کسر ثابت از هر گرم در خرید (تومان):</label>
                  <input
                    type="number"
                    step="5000"
                    min="0"
                    value={goldBuyDiscountFixedToman}
                    onChange={(e) => setGoldBuyDiscountFixedToman(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-100 text-xs focus:border-rose-500 font-bold"
                    placeholder="۵۰,۰۰۰"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">مثال: ۵۰,۰۰۰ تومان کمتر از نرخ روز تابلو</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-800">
                <label className="text-slate-300 font-bold mb-1.5 block">درصد پیش‌فرض کسر ذوب / ناخالصی طلای متفرقه (%):</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={scrapGoldMeltingLossPercent}
                  onChange={(e) => setScrapGoldMeltingLossPercent(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-100 text-xs focus:border-amber-500"
                  placeholder="۱.۰"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">کسر پیش‌فرض برای ذوب یا خاکه طلای کهنه مشتری (معمولاً ۱٪)</span>
              </div>
            </div>

            {/* Box 2: Sell Margin Configuration */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs pb-2 border-b border-slate-800">
                <TrendingUp size={16} />
                <h4>۲. تنظیمات فروش طلا به مشتری (گران‌تر فروختن طلا)</h4>
              </div>

              <div>
                <label className="text-slate-300 font-bold mb-1.5 block">روش محاسبه اضافه بها در فروش طلای خام/آبشده:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGoldSellSpreadType('percent')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      goldSellSpreadType === 'percent'
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    درصدی (%) از نرخ روز
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoldSellSpreadType('fixed_toman')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      goldSellSpreadType === 'fixed_toman'
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    مبلغ ثابت تومانی بر هر گرم
                  </button>
                </div>
              </div>

              {goldSellSpreadType === 'percent' ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-slate-300 font-bold">درصد گران‌تر فروختن طلا به مظنه روز (%):</label>
                    <span className="text-xs font-mono font-bold text-emerald-300">{goldSellMarkupPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="8"
                    step="0.1"
                    value={goldSellMarkupPercent}
                    onChange={(e) => setGoldSellMarkupPercent(Number(e.target.value))}
                    className="w-full accent-emerald-500 h-2 bg-slate-900 rounded-lg cursor-pointer"
                  />
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="20"
                      value={goldSellMarkupPercent}
                      onChange={(e) => setGoldSellMarkupPercent(Number(e.target.value))}
                      className="w-28 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 font-mono text-slate-100 text-xs focus:border-emerald-500"
                    />
                    <span className="text-[10px] text-slate-500">عرف بازار زرگران: ۰.۵ تا ۱.۵ درصد سود مظنه</span>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-slate-300 font-bold mb-1.5 block">مبلغ اضافه بها در فروش هر گرم (تومان):</label>
                  <input
                    type="number"
                    step="5000"
                    min="0"
                    value={goldSellMarkupFixedToman}
                    onChange={(e) => setGoldSellMarkupFixedToman(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-100 text-xs focus:border-emerald-500 font-bold"
                    placeholder="۳۰,۰۰۰"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">مثال: ۳۰,۰۰۰ تومان بالاتر از نرخ روز تابلو</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-800">
                <span className="text-[10px] text-slate-400 block leading-relaxed">
                  نکته: در فروش طلای ساخته‌شده، سود قانونی مصوب ({defaultProfitPercent}٪) و اجرت ساخت علاوه بر این محاسبه می‌شود.
                </span>
              </div>
            </div>
          </div>

          {/* Box 3: Coins Buy & Sell Margins */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs pb-2 border-b border-slate-800">
              <Coins size={16} />
              <h4>۳. اسپرد و اختلاف قیمت خرید و فروش انواع مسکوکات طلا (سکه تمام، نیم، ربع و یک گرمی)</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 font-bold mb-1.5 block">کسر تومانی خرید انواع سکه از مشتری (تومان):</label>
                <input
                  type="number"
                  step="50000"
                  min="0"
                  value={coinBuyDiscountFixedToman}
                  onChange={(e) => setCoinBuyDiscountFixedToman(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-100 text-xs focus:border-rose-500 font-bold"
                  placeholder="۲۰۰,۰۰۰"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  مثال: خرید سکه تمام به میزان ۲۰۰,۰۰۰ تومان کمتر از قیمت تابلوی بازار
                </span>
              </div>

              <div>
                <label className="text-slate-300 font-bold mb-1.5 block">اضافه بهای فروش انواع سکه به مشتری (تومان):</label>
                <input
                  type="number"
                  step="50000"
                  min="0"
                  value={coinSellMarkupFixedToman}
                  onChange={(e) => setCoinSellMarkupFixedToman(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-100 text-xs focus:border-emerald-500 font-bold"
                  placeholder="۱۵۰,۰۰۰"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  مثال: فروش سکه به میزان ۱۵۰,۰۰۰ تومان بالاتر از قیمت تابلوی بازار
                </span>
              </div>
            </div>
          </div>

          {/* Box 4: Integration Toggles */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-slate-200 font-bold text-xs pb-2 border-b border-slate-800">
              <CheckSquare size={16} className="text-amber-400" />
              <h4>۴. یکپارچه‌سازی و نحوه اعمال در ماژول‌های سیستم</h4>
            </div>

            <div className="space-y-2.5">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <div>
                  <span className="font-bold text-xs text-slate-200 block">نمایش تفکیکی نرخ خرید و فروش در تابلوی مظنه</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    نمایش دوگانه قیمت خرید از مشتری و فروش پایه در تابلوی مظنه و خروجی تلگرام/واتساپ
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={showSpreadOnMazanehBoard}
                  onChange={(e) => setShowSpreadOnMazanehBoard(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <div>
                  <span className="font-bold text-xs text-slate-200 block">اعمال خودکار نرخ خرید تنظیمی در ماژول خرید طلا (Purchases)</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    هنگام ثبت خرید طلای مستعمل، آب‌شده یا متفرقه از مشتری، نرخ با تخفیف زرگری به صورت پیش‌فرض درج گردد
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={autoApplySpreadInPurchases}
                  onChange={(e) => setAutoApplySpreadInPurchases(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <div>
                  <span className="font-bold text-xs text-slate-200 block">اعمال خودکار در بخش تعویض و طلای دست‌دوم فاکتور فروش (Sales Trade-in)</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    در فاکتور فروش، طلای تعویضی مشتری با نرخ خرید محاسبه شده و از جمع فاکتور کسر گردد
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={autoApplySpreadInSales}
                  onChange={(e) => setAutoApplySpreadInSales(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                setGoldBuySpreadType('percent');
                setGoldBuyDiscountPercent(1.5);
                setGoldBuyDiscountFixedToman(50000);
                setGoldSellSpreadType('percent');
                setGoldSellMarkupPercent(0.8);
                setGoldSellMarkupFixedToman(30000);
                setCoinBuyDiscountFixedToman(200000);
                setCoinSellMarkupFixedToman(150000);
                setScrapGoldMeltingLossPercent(1.0);
                showSuccessBanner('تنظیمات اسپرد به مقادیر پیش‌فرض بازار زرگران بازگردانده شد.');
              }}
              className="text-xs text-slate-400 hover:text-slate-200 underline cursor-pointer"
            >
              بازنشانی به پیش‌فرض‌های استاندارد بازار زرگران
            </button>

            <button
              type="submit"
              className="flex items-center gap-1.5 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Save size={16} />
              <span>ذخیره تنظیمات حاشیه و اسپرد خرید و فروش</span>
            </button>
          </div>
        </form>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: RATES & TAX & FORMULAS */}
      {/* ========================================================================= */}
      {activeTab === 'rates_tax' && (
        <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
              <Sliders size={18} className="text-amber-400" />
              <h3>فرمول‌های مالیاتی، سود مصوب و مظنه طلا</h3>
            </div>
            <span className="text-slate-400 text-[11px]">مطابق آخرین قانون مصوب مالیات بر ارزش افزوده طلا</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">سود قانونی مصوب اتحادیه طلا (%):</label>
              <input
                type="number"
                step="0.1"
                value={defaultProfitPercent}
                onChange={(e) => setDefaultProfitPercent(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs focus:border-amber-500 font-bold"
                placeholder="۷"
              />
              <p className="text-[10px] text-slate-500 mt-1">پیش‌فرض صنف طلافروشان: ۷ درصد</p>
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">نرخ مالیات بر ارزش افزوده (%):</label>
              <input
                type="number"
                step="0.1"
                value={defaultTaxPercent}
                onChange={(e) => setDefaultTaxPercent(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs focus:border-amber-500 font-bold"
                placeholder="۱۰"
              />
              <p className="text-[10px] text-slate-500 mt-1">مطابق قانون جدید، مالیات فقط به «اجرت ساخت و سود» تعلق می‌گیرد (اصل طلا معاف است).</p>
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">عیار استاندارد پایه معاملات طلا:</label>
              <input
                type="number"
                value={standardPurity}
                onChange={(e) => setStandardPurity(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs focus:border-amber-500 font-bold"
                placeholder="۷۵۰"
              />
              <p className="text-[10px] text-slate-500 mt-1">ایران: ۷۵۰ (۱۸ عیار) | جهانی: ۹۹۹.۹ (۲۴ عیار)</p>
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">فاصله زمانی بروزرسانی مظنه زنده (دقیقه):</label>
              <select
                value={rateUpdateIntervalMinutes}
                onChange={(e) => setRateUpdateIntervalMinutes(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 text-xs font-mono"
              >
                <option value={5}>هر ۵ دقیقه</option>
                <option value={15}>هر ۱۵ دقیقه (پیش‌فرض استاندارد)</option>
                <option value={30}>هر ۳۰ دقیقه</option>
                <option value={60}>هر ۱ ساعت</option>
              </select>
            </div>
          </div>

          {/* Formula Selector */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
            <h4 className="font-bold text-amber-400 text-xs flex items-center gap-1.5">
              <Zap size={15} />
              <span>فرمول محاسباتی قیمت فاکتور طلا</span>
            </h4>
            <div className="space-y-2">
              <label 
                onClick={() => setGoldCalculationFormula('standard_tax_on_wage_profit')}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  goldCalculationFormula === 'standard_tax_on_wage_profit'
                    ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-300'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div>
                  <div className="font-bold text-xs">قانون جدید امور مالیاتی و اتحادیه (پیش‌فرض استاندارد)</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    قیمت کل = طلای خام + اجرت ساخت + سود فروشنده + (مالیات بر ارزش افزوده فقط بر اجرت و سود)
                  </div>
                </div>
                <input type="radio" name="formula" checked={goldCalculationFormula === 'standard_tax_on_wage_profit'} onChange={() => setGoldCalculationFormula('standard_tax_on_wage_profit')} />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Save size={16} />
              <span>ذخیره پارامترهای سود و مالیات</span>
            </button>
          </div>
        </form>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: HARDWARE & DIGITAL SCALES */}
      {/* ========================================================================= */}
      {activeTab === 'hardware' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
              <Scale size={18} className="text-amber-400" />
              <h3>پیکربندی ترازوی دیجیتال و تجهیزات سخت‌افزاری زرگری</h3>
            </div>
            <span className="text-slate-400 text-[11px]">اتصال مستقیم پورت سریال RS232 و USB به ترازوی طلافروشی</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">برند و پروتکل ترازوی زرگری:</label>
              <select
                value={scaleBrandProtocol}
                onChange={(e) => setScaleBrandProtocol(e.target.value as ScaleBrandProtocol)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 text-xs font-bold"
              >
                <option value="and_gf">ترازوی ژاپنی AND (سری GF, GX, EK-i, EW-i)</option>
                <option value="sartorius">ترازوی آلمانی سارتوریوس Sartorius (Quintix, Entris)</option>
                <option value="kern">ترازوی آلمانی کرن Kern (PCB, PFB, EG)</option>
                <option value="radwag">ترازوی لهستانی رادواگ Radwag (PS, WLC, AS)</option>
                <option value="mettler_toledo">متلر تولدو Mettler Toledo (ME, ML, MS)</option>
                <option value="shinko_vibra">شینکو ژاپن ViBRA Shinko (HT, SJ)</option>
                <option value="cas_jadever">کاس و جدور CAS / Jadever</option>
                <option value="generic">عمومی استاندارد ASCII / Generic Serial</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">پورت ارتباطی سخت‌افزار (COM Port):</label>
              <input
                type="text"
                value={scaleComPort}
                onChange={(e) => setScaleComPort(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 font-mono text-slate-100 text-xs font-bold"
                placeholder="COM1 یا COM3 یا ttyUSB0"
              />
            </div>

            <div>
              <label className="text-slate-300 font-bold mb-1.5 block">نرخ ارتباط سریال (Baud Rate):</label>
              <select
                value={scaleBaudRate}
                onChange={(e) => setScaleBaudRate(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-slate-100 text-xs font-mono font-bold"
              >
                <option value={9600}>9600 bps (استاندارد طلایی Sartorius / AND)</option>
                <option value={4800}>4800 bps</option>
                <option value={2400}>2400 bps</option>
                <option value={19200}>19200 bps (Mettler Toledo / Radwag)</option>
                <option value={115200}>115200 bps (USB Virtual COM / High Speed)</option>
              </select>
            </div>
          </div>

          {/* Interactive Scale Testing Box */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu size={16} className="text-amber-400" />
                <h4 className="font-bold text-slate-200 text-xs">شبیه‌ساز و عیب‌یاب زنده ارتباط با ترازو</h4>
              </div>
              <button
                type="button"
                onClick={handleTestScaleConnection}
                disabled={isTestingScale}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <RefreshCw size={13} className={isTestingScale ? 'animate-spin' : ''} />
                <span>{isTestingScale ? 'در حال پینگ ترازو...' : 'تست خواندن وزن زنده'}</span>
              </button>
            </div>

            {/* Scale LCD Digital Display Preview */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-black border border-amber-500/30 rounded-xl gap-4">
              <div className="space-y-1 text-center sm:text-right">
                <div className="text-[10px] text-amber-400/80 font-mono tracking-wider uppercase">DIGITAL GOLD BALANCE MONITOR</div>
                <div className="text-slate-400 text-xs">پروتکل فعال: <span className="text-amber-300 font-bold">{scaleBrandProtocol}</span></div>
              </div>

              <div className="flex items-baseline gap-2 bg-slate-950 px-6 py-2.5 rounded-xl border border-slate-800">
                <span className="text-3xl sm:text-4xl font-black font-mono text-emerald-400 tracking-tight">
                  {simulatedWeight.toFixed(weightPrecision)}
                </span>
                <span className="text-sm font-bold text-amber-400 font-sans">گرم</span>
              </div>
            </div>

            {scaleTestLog && (
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl font-mono text-[11px] text-slate-300">
                {scaleTestLog}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: INVOICE CUSTOMIZATION & PRINT */}
      {/* ========================================================================= */}
      {activeTab === 'invoice' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
              <Printer size={18} className="text-amber-400" />
              <h3>تنظیمات چاپ فاکتور رسمی و قطع کاغذ</h3>
            </div>
            <span className="text-slate-400 text-[11px]">شخصی‌سازی خروجی چاپ، بارکد و شناسه کیو‌آرکد مالیاتی</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Options */}
            <div className="space-y-4">
              <div>
                <label className="text-slate-300 font-bold mb-1.5 block">اندازه و قطع کاغذ چاپ فاکتور:</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'a5', title: 'A5 (نیم‌صفحه)', desc: 'استاندارد بازار طلا' },
                    { id: 'a4', title: 'A4 (تمام‌صفحه)', desc: 'مناسب شرکتی' },
                    { id: 'thermal_80mm', title: 'فیش ۸ سانتی', desc: 'حرارتی سریع' },
                  ].map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setInvoicePaperSize(p.id as any)}
                      className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                        invoicePaperSize === p.id
                          ? 'bg-amber-950/50 border-amber-500 text-amber-300 font-bold shadow-md'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold">{p.title}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{p.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Invoice Template Style Selection */}
              <div>
                <label className="text-slate-300 font-bold mb-1.5 block">سبک و قالب گرافیکی فاکتور:</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'classic_gold', title: 'کلاسیک زرگری', desc: 'کادربندی سنتی و فاخر' },
                    { id: 'modern_compact', title: 'مدرن فشرده', desc: 'طراحی مینیمال با خوانایی بالا' },
                    { id: 'official_tax', title: 'رسمی مودیان', desc: 'فرمت استاندارد دارایی' },
                  ].map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setInvoicePrintTemplate(t.id as any)}
                      className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                        invoicePrintTemplate === t.id
                          ? 'bg-amber-950/50 border-amber-500 text-amber-300 font-bold shadow-md'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold">{t.title}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{t.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Number of print copies */}
              <div>
                <label className="text-slate-300 font-bold mb-1.5 block">تعداد نسخ پیش‌فرض در چاپ:</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { count: 1, label: '۱ نسخه', desc: 'فقط نسخه خریدار' },
                    { count: 2, label: '۲ نسخه', desc: 'خریدار + بایگانی زرگری' },
                    { count: 3, label: '۳ نسخه', desc: 'خریدار + بایگانی + حسابدار' },
                  ].map((c) => (
                    <div
                      key={c.count}
                      onClick={() => setInvoiceCustomerCopyCount(c.count)}
                      className={`p-2.5 rounded-xl border text-center cursor-pointer transition-all ${
                        invoiceCustomerCopyCount === c.count
                          ? 'bg-blue-950/50 border-blue-500 text-blue-300 font-bold shadow-md'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold">{c.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{c.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                <h4 className="font-bold text-slate-200 text-xs">المان‌های قابل نمایش در چاپ فاکتور:</h4>
                
                <label className="flex items-center justify-between p-2 hover:bg-slate-900 rounded-lg cursor-pointer">
                  <span className="text-slate-300">درج QR Code استعلام اصالت فاکتور</span>
                  <input
                    type="checkbox"
                    checked={showQrOnInvoice}
                    onChange={(e) => setShowQrOnInvoice(e.target.checked)}
                    className="accent-amber-500 w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between p-2 hover:bg-slate-900 rounded-lg cursor-pointer">
                  <span className="text-slate-300">درج بارکد کالاها در اقلام فاکتور</span>
                  <input
                    type="checkbox"
                    checked={showBarcodeOnInvoice}
                    onChange={(e) => setShowBarcodeOnInvoice(e.target.checked)}
                    className="accent-amber-500 w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between p-2 hover:bg-slate-900 rounded-lg cursor-pointer">
                  <span className="text-slate-300">نمایش نشان و لوگوی رسمی طلافروشی</span>
                  <input
                    type="checkbox"
                    checked={showShopLogoOnInvoice}
                    onChange={(e) => setShowShopLogoOnInvoice(e.target.checked)}
                    className="accent-amber-500 w-4 h-4"
                  />
                </label>
              </div>
            </div>

            {/* Live Invoice Preview Box */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="text-slate-400 text-[11px] font-bold flex items-center justify-between border-b border-slate-800 pb-2">
                <span>پیش‌نمایش زنده فاکتور چاپی ({invoicePaperSize.toUpperCase()})</span>
                <span className="text-emerald-400 text-[10px]">آماده چاپ</span>
              </div>

              <div className="bg-white text-slate-900 rounded-xl p-4 shadow-md space-y-3 text-[11px]">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div className="flex items-center gap-2">
                    {showShopLogoOnInvoice && (
                      <div className="w-6 h-6 rounded-md bg-amber-500 text-slate-950 font-black flex items-center justify-center text-[10px]">
                        ح
                      </div>
                    )}
                    <span className="font-bold text-xs">{storeName}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">شماره: ۱۴۰۳/۱۸۴۲</div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-50 p-2 rounded">
                  <div>خریدار: سرکار خانم محمدی</div>
                  <div>تاریخ: ۱۴۰۳/۰۶/۰۸</div>
                </div>

                <div className="border border-slate-200 rounded overflow-hidden">
                  <div className="bg-slate-100 p-1 font-bold flex justify-between text-[10px]">
                    <span>شرح کالا</span>
                    <span>وزن / قیمت کل</span>
                  </div>
                  <div className="p-1 flex justify-between text-[10px] border-t border-slate-100">
                    <span>دستبند طلا النگویی ۱۸ عیار</span>
                    <span className="font-mono font-bold">۱۴.۲۸ گرم - ۵۴,۶۰۰,۰۰۰ {currencyUnit === 'toman' ? 'تومان' : 'ریال'}</span>
                  </div>
                </div>

                {storeIban && (
                  <div className="bg-slate-50 p-1.5 rounded text-[9px] font-mono text-slate-600 flex justify-between">
                    <span>شماره شبا فروشگاه:</span>
                    <span className="font-bold">{storeIban}</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 border-t border-slate-200 text-[10px]">
                  {showQrOnInvoice ? (
                    <div className="flex items-center gap-1 text-slate-600">
                      <QrCode size={18} className="text-slate-800" />
                      <span>استعلام مودیان</span>
                    </div>
                  ) : <div />}
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold">
                      {invoicePrintTemplate === 'classic_gold' ? 'قالب کلاسیک زرگری' : invoicePrintTemplate === 'modern_compact' ? 'قالب مدرن' : 'رسمی مودیان'}
                    </span>
                    <span className="text-slate-500">پروانه: {tradeLicenseNumber}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: APPEARANCE & THEME */}
      {/* ========================================================================= */}
      {activeTab === 'appearance' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
              <Palette size={18} className="text-amber-400" />
              <h3>انتخاب پوسته و جلوه بصری سامانه</h3>
            </div>
            <span className="text-slate-400 text-[11px]">بهینه‌سازی شده برای راحتی چشم در نور روز و شب</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Theme 1: Night Theme */}
            <div 
              onClick={() => handleSelectTheme('night')}
              className={`cursor-pointer rounded-2xl p-5 border-2 transition-all relative flex flex-col justify-between ${
                theme === 'night'
                  ? 'bg-slate-950 border-amber-500 shadow-lg shadow-amber-500/10 ring-2 ring-amber-500/30'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
              }`}
            >
              {theme === 'night' && (
                <div className="absolute top-4 left-4 bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-sm">
                  <Check size={13} />
                  <span>پوسته فعال</span>
                </div>
              )}

              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-amber-400 shadow-inner">
                    <Moon size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-100 text-sm">تم شب (زغالی و طلایی لوکس)</h4>
                    <p className="text-[11px] text-slate-400">جذابیت فوق‌العاده در فضای داخلی گالری و مصرف بهینه باتری</p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-900 p-3 space-y-2 mb-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded bg-amber-500 text-slate-950 text-[9px] font-black flex items-center justify-center">ح</div>
                      <span className="text-[11px] font-bold text-amber-400">طلافروشی حاجی‌زاده</span>
                    </div>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">۱۹,۰۴۰,۰۰۰ ت</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                      <div className="text-[10px] text-slate-400">موجودی طلا</div>
                      <div className="text-xs font-bold text-amber-300 font-mono">۳,۴۵۰.۲۵ گرم</div>
                    </div>
                    <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                      <div className="text-[10px] text-slate-400">صندوق نقد</div>
                      <div className="text-xs font-bold text-emerald-400 font-mono">۱۸۵,۰۰۰,۰۰۰ ت</div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleSelectTheme('night'); }}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  theme === 'night'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                {theme === 'night' ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>تم شب فعال است</span>
                  </>
                ) : (
                  <span>انتخاب و فعال‌سازی تم شب</span>
                )}
              </button>
            </div>

            {/* Theme 2: Day Theme */}
            <div 
              onClick={() => handleSelectTheme('day')}
              className={`cursor-pointer rounded-2xl p-5 border-2 transition-all relative flex flex-col justify-between ${
                theme === 'day'
                  ? 'bg-white border-blue-600 shadow-xl shadow-blue-500/10 ring-2 ring-blue-500/30'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
              }`}
            >
              {theme === 'day' && (
                <div className="absolute top-4 left-4 bg-blue-600 text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-sm">
                  <Check size={13} />
                  <span>پوسته فعال</span>
                </div>
              )}

              <div>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shadow-sm">
                    <Sun size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <h4 className={`font-bold text-sm ${theme === 'day' ? 'text-slate-900' : 'text-slate-100'}`}>
                      تم روز (سفید و سرمه‌ای زرگری)
                    </h4>
                    <p className="text-[11px] text-slate-400">کنتراست بالا و وضوح در محیط‌های پرنور</p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2 mb-4 shadow-sm text-slate-800">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded bg-blue-900 text-white text-[9px] font-black flex items-center justify-center">ح</div>
                      <span className="text-[11px] font-bold text-slate-900">طلافروشی حاجی‌زاده</span>
                    </div>
                    <span className="text-[10px] bg-blue-50 text-blue-900 border border-blue-200 px-1.5 py-0.5 rounded font-mono font-bold">۱۹,۰۴۰,۰۰۰ ت</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-[10px] text-slate-500">موجودی طلا</div>
                      <div className="text-xs font-bold text-slate-900 font-mono">۳,۴۵۰.۲۵ گرم</div>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <div className="text-[10px] text-slate-500">صندوق نقد</div>
                      <div className="text-xs font-bold text-emerald-700 font-mono">۱۸۵,۰۰۰,۰۰۰ ت</div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleSelectTheme('day'); }}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  theme === 'day'
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                {theme === 'day' ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>تم روز فعال است</span>
                  </>
                ) : (
                  <span>انتخاب و فعال‌سازی تم روز</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: PWA INSTALLATION */}
      {/* ========================================================================= */}
      {activeTab === 'pwa' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
              <Smartphone size={18} className="text-amber-400" />
              <span>نصب اپلیکیشن پیشرو زرگری حاجی‌زاده (PWA)</span>
            </div>
            <span className="text-slate-400 text-[11px]">عملکرد ۱۰۰٪ مستقل و آفلاین بدون نیاز به اینترنت</span>
          </div>

          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-amber-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-black border-2 border-amber-400/60 p-1 shadow-2xl shadow-amber-500/20 shrink-0 overflow-hidden flex items-center justify-center">
                <img 
                  src="/pwa-logo.jpg" 
                  alt="لوگوی نرم‌افزار حسابداری طلافروشی حاجی‌زاده" 
                  className="w-full h-full object-cover rounded-xl"
                  onError={(e) => {
                    (e.target as any).src = '/icon-192.png';
                  }}
                />
              </div>

              <div className="flex-1 text-center md:text-right space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/15 border border-amber-500/40 rounded-full text-amber-400 text-xs font-black">
                  <Sparkles size={14} />
                  <span>نسخه اختصاصی PWA با لوگوی رسمی حاجی‌زاده</span>
                </div>

                <h2 className="text-base sm:text-lg font-black text-slate-100">
                  نرم‌افزار حسابداری و مدیریت طلافروشی حاجی‌زاده
                </h2>

                <p className="text-slate-300 text-xs leading-relaxed max-w-xl">
                  بدون نیاز به نصب از اپ‌استور یا بازار، با یک کلیک اپلیکیشن اختصاصی را روی صفحه اصلی دستگاه خود قرار دهید و حتی در زمان قطع اینترنت به سیستم دسترسی داشته باشید.
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-950/80 border border-emerald-700/60 rounded-lg text-emerald-400 text-[11px] font-bold">
                    <CheckCircle2 size={13} />
                    <span>سرویس‌ورکر و کش آفلاین فعال است</span>
                  </div>

                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-950/80 border border-blue-700/60 rounded-lg text-blue-300 text-[11px] font-bold">
                    <Shield size={13} />
                    <span>آیکون و نشان تجاری اختصاصی</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="w-full px-6 py-3 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 transform active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowDownCircle size={18} />
                  <span>نصب مستقیم اپلیکیشن</span>
                </button>

                <button
                  type="button"
                  onClick={() => forcePurgeCacheAndReload()}
                  className="w-full px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] rounded-xl border border-slate-700 flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                  title="پاکسازی کامل کش مرورگر و بارگذاری تازه‌ترین نسخه کدهای پروژه"
                >
                  <RefreshCw size={13} className="text-amber-400" />
                  <span>حذف کش و بارگذاری آخرین نسخه</span>
                </button>

                {pwaInstallStatus && (
                  <div className="text-[11px] font-bold text-amber-300 text-center animate-in fade-in">
                    {pwaInstallStatus}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                <Smartphone size={16} />
                <h4>نصب در اندروید (Chrome)</h4>
              </div>
              <ol className="list-decimal list-inside space-y-2 text-[11px] text-slate-300 leading-relaxed">
                <li>روی دکمه «نصب مستقیم» در بالا کلیک کنید.</li>
                <li>یا منوی ۳ نقطه مرورگر کروم را لمس نمایید.</li>
                <li>گزینه <span className="text-amber-300 font-bold">«نصب برنامه»</span> یا <span className="text-amber-300 font-bold">«Add to Home screen»</span> را انتخاب کنید.</li>
              </ol>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
                <Share2 size={16} />
                <h4>نصب در آیفون / آیپد (Safari)</h4>
              </div>
              <ol className="list-decimal list-inside space-y-2 text-[11px] text-slate-300 leading-relaxed">
                <li>سایت را در مرورگر <span className="text-blue-300 font-bold">سافاری (Safari)</span> باز کنید.</li>
                <li>دکمه <span className="text-blue-300 font-bold">اشتراک‌گذاری (Share)</span> پایین صفحه را لمس کنید.</li>
                <li>گزینه <span className="text-blue-300 font-bold">«Add to Home Screen» (افزودن به صفحه اصلی)</span> را انتخاب و Add کنید.</li>
              </ol>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                <Laptop size={16} />
                <h4>نصب در ویندوز و مک</h4>
              </div>
              <ol className="list-decimal list-inside space-y-2 text-[11px] text-slate-300 leading-relaxed">
                <li>در مرورگر کروم یا اج (Edge) وارد سامانه شوید.</li>
                <li>در نوار آدرس بالا، روی آیکون <span className="text-emerald-300 font-bold">نصب (کامپیوتر/فلش رو به پایین)</span> کلیک کنید.</li>
                <li>روی دکمه Install کلیک کنید تا به صورت پنجره مستقل باز شود.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 8: BACKUP, EXCEL & DATA VAULT */}
      {/* ========================================================================= */}
      {activeTab === 'backup' && (
        <div className="space-y-6 text-xs">
          {/* Status & Auto-Backup Reminder Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-xl">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">مرکز امنیت داده‌ها و پشتیبان‌گیری هوشمند</h3>
                <div className="flex items-center gap-2 text-slate-400 mt-0.5">
                  <Clock size={13} />
                  <span>آخرین پشتیبان‌گیری موفق:</span>
                  <span className="font-mono text-amber-300 font-bold">{lastBackupDate}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-slate-400">یادآور پشتیبان‌گیری:</label>
              <select
                value={backupInterval}
                onChange={(e) => handleSaveReminderInterval(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded-xl text-xs"
              >
                <option value="daily">روزانه (پایان هر روز کاری)</option>
                <option value="weekly">هفتگی (پنج‌شنبه‌ها)</option>
                <option value="monthly">ماهانه</option>
                <option value="disabled">غیرفعال</option>
              </select>
            </div>
          </div>

          {/* Multi-Module CSV / Excel Export Center */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
                <FileSpreadsheet size={18} className="text-emerald-400" />
                <h3>مرکز دانلود و صدور فایل‌های اکسل/CSV تفکیک‌شده (UTF-8 با ساپورت فارسی)</h3>
              </div>
              <span className="text-[11px] text-slate-400">سازگار با تمام نسخه‌های Microsoft Excel</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
              <button
                type="button"
                onClick={handleExportProducts}
                className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800/60 rounded-xl text-right transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg group-hover:scale-110 transition-transform">
                    <Layers size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200 group-hover:text-amber-300">اکسل موجودی و ویترین طلا</div>
                    <div className="text-[10px] text-slate-400">عیار، وزن، نگین، اجرت و موقعیت</div>
                  </div>
                </div>
                <Download size={14} className="text-slate-500 group-hover:text-amber-400" />
              </button>

              <button
                type="button"
                onClick={handleExportInvoices}
                className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/60 rounded-xl text-right transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg group-hover:scale-110 transition-transform">
                    <FileSpreadsheet size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200 group-hover:text-emerald-300">اکسل دفتر فاکتورهای فروش</div>
                    <div className="text-[10px] text-slate-400">بهای طلا، سود، اجرت و مودیان</div>
                  </div>
                </div>
                <Download size={14} className="text-slate-500 group-hover:text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={handleExportContacts}
                className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-800/60 rounded-xl text-right transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg group-hover:scale-110 transition-transform">
                    <Users size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200 group-hover:text-blue-300">اکسل دفتر اشخاص و حساب‌ها</div>
                    <div className="text-[10px] text-slate-400">مانده ریالی و تراز وزنی طلا</div>
                  </div>
                </div>
                <Download size={14} className="text-slate-500 group-hover:text-blue-400" />
              </button>

              <button
                type="button"
                onClick={handleExportChecks}
                className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 hover:border-purple-500/50 hover:bg-slate-800/60 rounded-xl text-right transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg group-hover:scale-110 transition-transform">
                    <CreditCard size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200 group-hover:text-purple-300">اکسل دفتر چک‌های صیادی</div>
                    <div className="text-[10px] text-slate-400">شناسه صیاد، سررسید و وضعیت</div>
                  </div>
                </div>
                <Download size={14} className="text-slate-500 group-hover:text-purple-400" />
              </button>

              <button
                type="button"
                onClick={handleExportAccounting}
                className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-800/60 rounded-xl text-right transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-lg group-hover:scale-110 transition-transform">
                    <BookOpen size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200 group-hover:text-cyan-300">اکسل دفتر روزنامه و اسناد دوبل</div>
                    <div className="text-[10px] text-slate-400">آرتیکل‌های بدهکار و بستانکار</div>
                  </div>
                </div>
                <Download size={14} className="text-slate-500 group-hover:text-cyan-400" />
              </button>

              <button
                type="button"
                onClick={handleExportWorkshops}
                className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 hover:border-orange-500/50 hover:bg-slate-800/60 rounded-xl text-right transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-orange-500/10 text-orange-400 rounded-lg group-hover:scale-110 transition-transform">
                    <Hammer size={16} />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200 group-hover:text-orange-300">اکسل سفارشات و کارگاه‌ها</div>
                    <div className="text-[10px] text-slate-400">کسری ذوب، اجرت و مانده طلا</div>
                  </div>
                </div>
                <Download size={14} className="text-slate-500 group-hover:text-orange-400" />
              </button>
            </div>
          </div>

          {/* Backup & Restore Box */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
                  <Download size={18} className="text-amber-400" />
                  <h3>تهیه نسخه پشتیبان کامل (Backup)</h3>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  نسخه پشتیبان شامل ۱۰۰٪ تمام انبار، فاکتورها، حساب‌ها، چک‌ها، اسناد مالی و تنظیمات برنامه است.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-bold rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  <Download size={15} />
                  <span>دانلود فایل پشتیبان استاندارد (JSON)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEncryptPassword('');
                    setEncryptPasswordConfirm('');
                    setEncryptError(null);
                    setIsEncryptModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl transition-all shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer"
                >
                  <Lock size={15} />
                  <span>پشتیبان‌گیری رمزنگاری‌شده فوق امنیتی (AES-256)</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
                  <Upload size={18} className="text-blue-400" />
                  <h3>بازیابی اطلاعات با ممیزی سلامت داده‌ها (Restore)</h3>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  سیستم قبل از بازیابی، فایل را اعتبارسنجی کرده و خلاصه آمار رکوردها را جهت تأیید قطعی نمایش می‌دهد.
                </p>
              </div>

              <div className="pt-2">
                <label className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl cursor-pointer transition-all shadow-md shadow-blue-600/20 active:scale-95">
                  <Upload size={16} />
                  <span>انتخاب فایل پشتیبان (.json یا .goldbackup)</span>
                  <input type="file" accept=".json,.goldbackup" onChange={handleImportBackup} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          {/* Reset Actions */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <ShieldAlert size={18} />
                <h3>مدیریت و بازنشانی ساختار داده‌ها</h3>
              </div>
              <button
                type="button"
                onClick={handleDownloadCleanJSON}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
              >
                <FileCode size={13} className="text-amber-400" />
                <span>دانلود فایل دیتابیس خام و صفر</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-4 bg-slate-950 border border-rose-900/40 rounded-xl space-y-2">
                <div className="font-bold text-rose-300 flex items-center gap-1.5 text-xs">
                  <Trash2 size={14} className="text-rose-400" />
                  <span>صفر کردن کامل و پاکسازی کل اطلاعات (شروع از صفر)</span>
                </div>
                <p className="text-[11px] text-slate-400">پاکسازی ۱۰۰٪ اطلاعات (کالاها، فاکتورها، مخاطبان، چک‌ها، بدهی‌ها و حساب‌ها) دقیقاً مانند برنامه‌ای تازه نصب‌شده و بدون اطلاعات</p>
                <button
                  type="button"
                  id="btn-factory-reset-clean"
                  onClick={() => setResetModalType('clean')}
                  className="w-full mt-2 py-2 px-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl transition-all shadow-md active:scale-95 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>صفر کردن کامل و شروع از صفر (بدون اطلاعات)</span>
                </button>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                  <Sparkles size={14} className="text-amber-400" />
                  <span>بارگذاری داده‌های آزمایشی و دمو</span>
                </div>
                <p className="text-[11px] text-slate-400">بارگذاری نمونه مصنوعات طلا، تقویم کاری، فاکتورها و چک‌ها جهت آموزش و تست پرسنل</p>
                <button
                  type="button"
                  onClick={() => setResetModalType('mock')}
                  className="w-full mt-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-bold rounded-xl transition-all shadow-md active:scale-95 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={14} />
                  <span>بارگذاری داده‌های نمونه</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 9: AUDIT LOGS */}
      {/* ========================================================================= */}
      {activeTab === 'audit' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <History size={18} className="text-amber-400" />
              <span>دفتر ثبت وقایع، لاگ‌های سیستمی و امنیت ({auditLogs.length} رویداد)</span>
            </h3>
            <span className="text-slate-400 text-[11px]">ثبت خودکار کلیه تغییرات، صدور فاکتور و تراکنش‌ها</span>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/50">
                  <th className="p-3">زمان ثبت</th>
                  <th className="p-3">کاربر / متصدی</th>
                  <th className="p-3">نوع عملیات</th>
                  <th className="p-3">شرح رویداد</th>
                  <th className="p-3">شناسه سند</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30">
                    <td className="p-3 text-slate-400 text-[11px] whitespace-nowrap">{new Date(log.timestamp).toLocaleString('fa-IR')}</td>
                    <td className="p-3 text-slate-200 font-sans font-bold">{log.operatorName || 'مدیر سیستم'}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-slate-800 text-amber-400 rounded text-[10px] font-bold">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3 text-slate-300 font-sans">{log.details}</td>
                    <td className="p-3 text-slate-500 text-[11px]">{log.entityId}</td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">
                      هیچ رویدادی در دفتر ثبت وقایع ثبت نشده است.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODALS */}
      {/* ========================================================================= */}

      {/* Reset Confirmation Modal */}
      {resetModalType && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {resetModalType === 'clean' ? (
              <>
                <div className="flex items-center gap-3 text-rose-400">
                  <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/30">
                    <Trash2 size={26} />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-100 text-sm">تأیید پاکسازی کامل و شروع از اول (بدون اطلاعات)</h3>
                    <p className="text-xs text-rose-300/80 mt-0.5">پاکسازی ۱۰۰٪ پایگاه داده به صورت کاملاً خالی و خام</p>
                  </div>
                </div>

                <div className="bg-rose-950/30 border border-rose-900/50 p-3.5 rounded-xl text-xs space-y-2 text-rose-200">
                  <p className="font-bold">⚠️ توجه: با تأیید این عملیات، تمام اطلاعات زیر کاملاً پاک شده و مانند برنامه‌ای نو و تازه ساخته‌شده خواهد شد:</p>
                  <ul className="list-disc list-inside space-y-1.5 text-[11px] text-rose-200/90 leading-relaxed">
                    <li>💎 <strong>انبار و ویترین طلا:</strong> تمام کالاها و مصنوعات طلا پاک می‌شوند (۰ کالا).</li>
                    <li>🧾 <strong>فاکتورها و معاملات:</strong> کلیه فاکتورهای فروش و خریدهای قبلی حذف می‌گردند (۰ فاکتور).</li>
                    <li>👥 <strong>دفتر مخاطبان:</strong> تمام مشتریان، بنکداران و همکاران پاک می‌شوند (۰ مخاطب).</li>
                    <li>📑 <strong>بدهی‌ها، مطالبات و چک‌ها:</strong> کلیه نسیه‌ها و چک‌های دریافتی/پرداختی پاک می‌شوند (۰ رکورد).</li>
                    <li>🛠️ <strong>کارگاه و ساخت:</strong> تمام سفارشات ساخت و تعمیرات حذف می‌گردند (۰ سفارش).</li>
                    <li>🏦 <strong>خزانه‌داری:</strong> مانده صندوق صفر شده و کلیه حساب‌های بانکی آزمایشی پاک می‌شوند.</li>
                  </ul>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  آیا از پاکسازی تمام اطلاعات و شروع به کار نرم‌افزار به صورت کاملاً خام و بدون هیچ اطلاعاتی اطمینان قطعی دارید؟
                </p>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setResetModalType(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="button"
                    id="btn-confirm-factory-reset"
                    onClick={executeResetToClean}
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-rose-600/30 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 size={14} />
                    <span>بله، همه چیز را پاک کن و از اول بساز</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 text-amber-400">
                  <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/30">
                    <Sparkles size={26} />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-100 text-sm">تأیید بازنشانی به داده‌های آزمایشی</h3>
                    <p className="text-xs text-amber-300/80 mt-0.5">حالت دمو جهت تست و آموزش پرسنل</p>
                  </div>
                </div>

                <div className="bg-amber-950/30 border border-amber-900/50 p-3.5 rounded-xl text-xs space-y-2 text-amber-200">
                  <p className="font-bold">✨ مشخصات داده‌های نمونه (Demo):</p>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-amber-200/90 leading-relaxed">
                    <li>📅 رویدادها، سررسید چک‌ها و سفارشات ساخت در تقویم شمسی بارگذاری می‌شود.</li>
                    <li>💎 نمونه مصنوعات طلا، سکه، شمش و طلای آبشده در انبار بارگذاری می‌شود.</li>
                    <li>💳 حساب‌های بانکی و دستگاه‌های پوز نمونه با مبالغ اولیه شارژ می‌شوند.</li>
                  </ul>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  آیا مایل به جایگزینی داده‌های فعلی با داده‌های نمونه آزمایشی هستید؟
                </p>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setResetModalType(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="button"
                    onClick={executeResetToMock}
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-colors shadow-lg shadow-amber-500/30 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw size={14} />
                    <span>بله، بارگذاری داده‌های نمونه</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Encrypted Backup Password Setup Modal */}
      {isEncryptModalOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-amber-400">
              <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/30">
                <Lock size={24} />
              </div>
              <div>
                <h3 className="font-black text-slate-100 text-sm">پشتیبان‌گیری رمزنگاری‌شده فوق امنیتی</h3>
                <p className="text-xs text-amber-300/80 mt-0.5">رمزنگاری استاندارد نظامی AES-GCM (۲۵۶ بیتی)</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              لطفاً برای رمزنگاری و قفل کردن فایل پشتیبان، یک گذرواژه مطمئن تعیین کنید. این فایل تنها با همین کلمه عبور قابل بازگشایی خواهد بود.
            </p>

            <form onSubmit={handleConfirmEncryptedBackup} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-300 mb-1 block">کلمه عبور پشتیبان:</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="حداقل ۴ کاراکتر..."
                    value={encryptPassword}
                    onChange={(e) => setEncryptPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 font-mono"
                  />
                  <KeyRound size={15} className="absolute left-3 top-2.5 text-slate-500" />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 mb-1 block">تکرار کلمه عبور:</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="تکرار همان گذرواژه..."
                    value={encryptPasswordConfirm}
                    onChange={(e) => setEncryptPasswordConfirm(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 font-mono"
                  />
                  <KeyRound size={15} className="absolute left-3 top-2.5 text-slate-500" />
                </div>
              </div>

              {encryptError && (
                <div className="p-2.5 bg-rose-950/50 border border-rose-800/80 text-rose-300 rounded-xl text-[11px] flex items-center gap-2">
                  <AlertTriangle size={14} className="text-rose-400 shrink-0" />
                  <span>{encryptError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEncryptModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-colors shadow-lg shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock size={14} />
                  <span>رمزنگاری و دانلود فایل</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Decrypt Password Modal */}
      {isDecryptModalOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-blue-400">
              <div className="p-3 rounded-2xl bg-blue-500/20 border border-blue-500/30">
                <KeyRound size={24} />
              </div>
              <div>
                <h3 className="font-black text-slate-100 text-sm">فایل پشتیبان رمزنگاری‌شده شناسایی شد</h3>
                <p className="text-xs text-blue-300/80 mt-0.5">لطفاً گذرواژه بازگشایی فایل را وارد نمایید</p>
              </div>
            </div>

            <form onSubmit={handleConfirmDecrypt} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-300 mb-1 block">کلمه عبور رمزگشایی:</label>
                <div className="relative">
                  <input
                    type="password"
                    autoFocus
                    required
                    placeholder="رمز عبور فایل..."
                    value={decryptPassword}
                    onChange={(e) => setDecryptPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-blue-500 font-mono"
                  />
                  <Lock size={15} className="absolute left-3 top-2.5 text-slate-500" />
                </div>
              </div>

              {decryptError && (
                <div className="p-2.5 bg-rose-950/50 border border-rose-800/80 text-rose-300 rounded-xl text-[11px] flex items-center gap-2">
                  <AlertTriangle size={14} className="text-rose-400 shrink-0" />
                  <span>{decryptError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsDecryptModalOpen(false);
                    setPendingEncryptedContent(null);
                    setDecryptError(null);
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-blue-600/30 flex items-center gap-1.5 cursor-pointer"
                >
                  <KeyRound size={14} />
                  <span>رمزگشایی و اعتبارسنجی</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Health Audit & Restore Confirmation Modal */}
      {isHealthModalOpen && healthReport && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-2xl ${healthReport.isValid ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h3 className="font-black text-slate-100 text-sm">ممیزی و ارزیابی سلامت فایل پشتیبان قبل از بازیابی</h3>
                  <p className="text-slate-400 text-[11px] mt-0.5">فروشگاه: {healthReport.storeName || 'طلافروشی'} | نسخه ساختار: {healthReport.version}</p>
                </div>
              </div>

              <div className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${healthReport.isValid ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'}`}>
                {healthReport.isValid ? '✓ فایل سالم و معتبر' : '✕ فایل نامعتبر'}
              </div>
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="text-slate-400 text-[10px]">موجودی انبار طلا</div>
                <div className="text-amber-300 font-bold text-sm font-mono mt-0.5">{healthReport.counts.products} قلم کالا</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{healthReport.totalGoldWeightGrams.toLocaleString('fa-IR')} گرم طلا</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="text-slate-400 text-[10px]">فاکتورهای فروش</div>
                <div className="text-emerald-300 font-bold text-sm font-mono mt-0.5">{healthReport.counts.invoices} فاکتور</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{healthReport.counts.purchases} فاکتور خرید</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="text-slate-400 text-[10px]">دفتر اشخاص و حساب‌ها</div>
                <div className="text-blue-300 font-bold text-sm font-mono mt-0.5">{healthReport.counts.contacts} مشتری و همکار</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{healthReport.counts.debts} پرونده بدهی/طلب</div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="text-slate-400 text-[10px]">چک‌ها و اسناد دوبل</div>
                <div className="text-purple-300 font-bold text-sm font-mono mt-0.5">{healthReport.counts.checks} فقره چک</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{healthReport.counts.accountingDocs} سند دوبل مالی</div>
              </div>
            </div>

            {/* Total Balance Overview */}
            <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between">
              <span className="text-slate-300 font-bold">مجموع نقدینگی و موجودی بانکی در فایل پشتیبان:</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">{healthReport.totalCashBalances.toLocaleString('fa-IR')} {currencyUnit === 'toman' ? 'تومان' : 'ریال'}</span>
            </div>

            {/* Warnings if any */}
            {healthReport.warnings.length > 0 && (
              <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded-xl text-amber-200 space-y-1">
                <div className="font-bold flex items-center gap-1 text-[11px]">
                  <AlertTriangle size={13} className="text-amber-400" />
                  <span>نکات ممیزی:</span>
                </div>
                <ul className="list-disc list-inside text-[10px] space-y-0.5 text-amber-300/90">
                  {healthReport.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-slate-300 text-[11px] leading-relaxed pt-1">
              ⚠️ با اجرای بازیابی، تمامی اطلاعات کنونی نرم‌افزار با محتوای این فایل پشتیبان جایگزین خواهند شد. آیا برای انجام عملیات اطمینان کامل دارید؟
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setIsHealthModalOpen(false);
                  setPendingRestoreContent(null);
                  setHealthReport(null);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                disabled={!healthReport.isValid}
                onClick={executeFinalRestore}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 size={14} />
                <span>تأیید نهایی و اجرای بازیابی داده‌ها</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
