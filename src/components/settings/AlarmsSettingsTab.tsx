import React, { useState } from 'react';
import { 
  Bell, Clock, AlertTriangle, MessageSquare, Volume2, VolumeX, 
  Copy, Check, Sparkles, Send, ShieldAlert, Scale, ExternalLink 
} from 'lucide-react';
import { StoreSettings } from '../../types';

interface AlarmsSettingsTabProps {
  settings: StoreSettings;
  alarmDaysBeforeMaturity: number;
  setAlarmDaysBeforeMaturity: (days: number) => void;
  alarmLowStockGrams: number;
  setAlarmLowStockGrams: (grams: number) => void;
  alarmSoundEnabled: boolean;
  setAlarmSoundEnabled: (enabled: boolean) => void;
  smsReminderTemplateCheck: string;
  setSmsReminderTemplateCheck: (template: string) => void;
  smsReminderTemplateGoldDebt: string;
  setSmsReminderTemplateGoldDebt: (template: string) => void;
  smsReminderTemplateOrderReady: string;
  setSmsReminderTemplateOrderReady: (template: string) => void;
  storeName: string;
  phone: string;
  onOpenAlarmHub?: () => void;
}

export const AlarmsSettingsTab: React.FC<AlarmsSettingsTabProps> = ({
  settings,
  alarmDaysBeforeMaturity,
  setAlarmDaysBeforeMaturity,
  alarmLowStockGrams,
  setAlarmLowStockGrams,
  alarmSoundEnabled,
  setAlarmSoundEnabled,
  smsReminderTemplateCheck,
  setSmsReminderTemplateCheck,
  smsReminderTemplateGoldDebt,
  setSmsReminderTemplateGoldDebt,
  smsReminderTemplateOrderReady,
  setSmsReminderTemplateOrderReady,
  storeName,
  phone,
  onOpenAlarmHub
}) => {
  const [activeTemplateTab, setActiveTemplateTab] = useState<'check' | 'gold' | 'order'>('check');
  const [copied, setCopied] = useState<boolean>(false);

  // Sample data for previewing templates
  const sampleData = {
    contactName: 'حاج رضا احمدی',
    sayadNumber: '۷۴۰۱-۸۹۳۲-۱۴۰۹-۵۵۲۱',
    amount: '۱۲۵,۰۰۰,۰۰۰ تومان',
    dueDate: '۱۴۰۳/۱۱/۲۸',
    goldWeight: '۱۸.۴۵۰',
    storeName: storeName || 'گالری طلا و جواهر حاجی‌زاده',
    storePhone: phone || '۰۲۱-۵۵۶۶۴۴۲۲'
  };

  const renderPreview = (template: string) => {
    return template
      .replace(/{contactName}/g, sampleData.contactName)
      .replace(/{sayadNumber}/g, sampleData.sayadNumber)
      .replace(/{amount}/g, sampleData.amount)
      .replace(/{dueDate}/g, sampleData.dueDate)
      .replace(/{goldWeight}/g, sampleData.goldWeight)
      .replace(/{storeName}/g, sampleData.storeName)
      .replace(/{storePhone}/g, sampleData.storePhone);
  };

  const currentTemplate = activeTemplateTab === 'check' 
    ? smsReminderTemplateCheck 
    : activeTemplateTab === 'gold' 
      ? smsReminderTemplateGoldDebt 
      : smsReminderTemplateOrderReady;

  const handleCopyPreview = () => {
    navigator.clipboard.writeText(renderPreview(currentTemplate));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetTemplate = (type: 'check' | 'gold' | 'order') => {
    if (type === 'check') {
      setSmsReminderTemplateCheck(
        'جناب آقای/سرکار خانم {contactName} گرامی،\nبا سلام، با احترام یادآوری می‌گردد چک صیادی شما به شماره {sayadNumber} و مبلغ {amount} سررسید مورخ {dueDate} می‌باشد.\nخواهشمند است نسبت به تامین موجودی اقدام فرمایید.\nبا سپاس - {storeName}'
      );
    } else if (type === 'gold') {
      setSmsReminderTemplateGoldDebt(
        'جناب آقای/سرکار خانم {contactName} گرامی،\nبا سلام، مانده حساب تعهد طلای شما نزد {storeName} معادل {goldWeight} گرم طلای ۷۵۰ (یا معادل ریالی {amount}) تا تاریخ {dueDate} می‌باشد.\nجهت هماهنگی تسویه با ما در تماس باشید: {storePhone}'
      );
    } else {
      setSmsReminderTemplateOrderReady(
        'مشتری گرامی {contactName}،\nسفارش ساخت طلای شما نزد {storeName} با موفقیت آماده تحویل گردید.\nخوشحال می‌شویم جهت دریافت به گالری مراجعه فرمایید.\nتلفن: {storePhone}'
      );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 text-xs select-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5 text-slate-100 font-bold text-sm">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Bell size={18} />
          </div>
          <div>
            <h3>تنظیمات هوشمند آلارم سررسیدها و اطلاع‌رسانی پیامک</h3>
            <p className="text-[11px] text-slate-400 font-normal">
              پایش خودکار مواعد سررسید چک‌های صیادی، تعهدات وزنی طلا و الگوهای ارسال پیامک به مشتریان
            </p>
          </div>
        </div>

        {onOpenAlarmHub && (
          <button
            type="button"
            onClick={onOpenAlarmHub}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl font-bold text-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <ExternalLink size={14} />
            <span>مشاهده مرکز کارتابل آلارم‌ها</span>
          </button>
        )}
      </div>

      {/* Threshold & Sound Preferences Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Days Before Alarm */}
        <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-slate-200 font-bold">
            <Clock size={16} className="text-amber-400" />
            <h4>بازه پیش‌هشدار سررسید</h4>
          </div>
          <p className="text-[11px] text-slate-400">
            چک‌ها و تسویه‌های طلا از چند روز قبل از سررسید در داشبورد و هدر با علامت هشدار زرد نمایش داده شوند:
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { val: 1, label: '۱ روز قبل' },
              { val: 2, label: '۲ روز قبل' },
              { val: 3, label: '۳ روز قبل' },
              { val: 5, label: '۵ روز قبل' },
              { val: 7, label: '۱ هفته قبل' },
              { val: 14, label: '۲ هفته قبل' },
            ].map(item => (
              <button
                key={item.val}
                type="button"
                onClick={() => setAlarmDaysBeforeMaturity(item.val)}
                className={`py-1.5 px-2 rounded-lg text-center text-xs font-bold transition-all cursor-pointer ${
                  alarmDaysBeforeMaturity === item.val
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Low Stock Threshold */}
        <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-slate-200 font-bold">
            <Scale size={16} className="text-amber-400" />
            <h4>آستانه هشدار موجودی کم طلا</h4>
          </div>
          <p className="text-[11px] text-slate-400">
            محصولاتی که وزن یا موجودی آنها در ویترین از این مقدار کمتر شود در اعلان‌ها هشدار داده می‌شوند:
          </p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="50"
              value={alarmLowStockGrams}
              onChange={(e) => setAlarmLowStockGrams(parseFloat(e.target.value) || 2)}
              className="w-24 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-amber-400 font-mono font-bold text-sm text-center outline-none focus:border-amber-500"
            />
            <span className="text-slate-300 font-bold">گرم طلا ۷۵۰</span>
          </div>
        </div>

        {/* Alarm Sound Toggle */}
        <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-slate-200 font-bold">
            {alarmSoundEnabled ? (
              <Volume2 size={16} className="text-emerald-400" />
            ) : (
              <VolumeX size={16} className="text-slate-500" />
            )}
            <h4>هشدار صوتی سررسیدهای معوق</h4>
          </div>
          <p className="text-[11px] text-slate-400">
            پخش ملایم بوق هشدار صوتی هنگام باز شدن نرم‌افزار در صورتی که چک یا تعهد معوق گذشته وجود داشته باشد:
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setAlarmSoundEnabled(true)}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                alarmSoundEnabled
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              فعال (با صدا)
            </button>
            <button
              type="button"
              onClick={() => setAlarmSoundEnabled(false)}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                !alarmSoundEnabled
                  ? 'bg-slate-800 text-slate-200 border border-slate-700 shadow-md'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              بی‌صدا
            </button>
          </div>
        </div>
      </div>

      {/* SMS Templates Customization */}
      <div className="space-y-4 pt-2 border-t border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-100 font-bold text-sm">
            <MessageSquare size={17} className="text-amber-400" />
            <h4>شخصی‌سازی متن الگوهای پیامک یادآوری (SMS Templates)</h4>
          </div>
          <span className="text-[11px] text-slate-400">
            متغیرها به‌صورت خودکار با مشخصات واقعی هر سند و مشتری جایگزین می‌شوند
          </span>
        </div>

        {/* Template Selector Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTemplateTab('check')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTemplateTab === 'check'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            یادآوری سررسید چک صیادی
          </button>
          <button
            type="button"
            onClick={() => setActiveTemplateTab('gold')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTemplateTab === 'gold'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            یادآوری تسویه وزنی طلا و حساب
          </button>
          <button
            type="button"
            onClick={() => setActiveTemplateTab('order')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 ${
              activeTemplateTab === 'order'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            اطلاع‌رسانی آماده‌شدن سفارش طلا
          </button>
        </div>

        {/* Editor & Live Preview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Editor Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-300 font-bold">متن الگو:</span>
              <button
                type="button"
                onClick={() => handleResetTemplate(activeTemplateTab)}
                className="text-amber-400 hover:text-amber-300 underline cursor-pointer"
              >
                بازگردانی به الگوی استاندارد
              </button>
            </div>

            {activeTemplateTab === 'check' && (
              <textarea
                rows={5}
                value={smsReminderTemplateCheck}
                onChange={(e) => setSmsReminderTemplateCheck(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-slate-200 text-xs leading-relaxed outline-none font-sans"
              />
            )}

            {activeTemplateTab === 'gold' && (
              <textarea
                rows={5}
                value={smsReminderTemplateGoldDebt}
                onChange={(e) => setSmsReminderTemplateGoldDebt(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-slate-200 text-xs leading-relaxed outline-none font-sans"
              />
            )}

            {activeTemplateTab === 'order' && (
              <textarea
                rows={5}
                value={smsReminderTemplateOrderReady}
                onChange={(e) => setSmsReminderTemplateOrderReady(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-slate-200 text-xs leading-relaxed outline-none font-sans"
              />
            )}

            {/* Supported Tags Guide */}
            <div className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-[10px] text-slate-400 flex flex-wrap gap-2">
              <span className="font-bold text-slate-300">متغیرهای در دسترس:</span>
              <code className="text-amber-400 font-mono bg-slate-900 px-1 py-0.5 rounded">&#123;contactName&#125;</code>
              <code className="text-amber-400 font-mono bg-slate-900 px-1 py-0.5 rounded">&#123;dueDate&#125;</code>
              <code className="text-amber-400 font-mono bg-slate-900 px-1 py-0.5 rounded">&#123;amount&#125;</code>
              <code className="text-amber-400 font-mono bg-slate-900 px-1 py-0.5 rounded">&#123;goldWeight&#125;</code>
              <code className="text-amber-400 font-mono bg-slate-900 px-1 py-0.5 rounded">&#123;sayadNumber&#125;</code>
              <code className="text-amber-400 font-mono bg-slate-900 px-1 py-0.5 rounded">&#123;storeName&#125;</code>
              <code className="text-amber-400 font-mono bg-slate-900 px-1 py-0.5 rounded">&#123;storePhone&#125;</code>
            </div>
          </div>

          {/* Live Mobile SMS Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <Sparkles size={13} />
                پیش‌نمایش خروجی پیامک به مشتری
              </span>
              <button
                type="button"
                onClick={handleCopyPreview}
                className="flex items-center gap-1 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2 py-0.5 rounded-lg transition-colors cursor-pointer"
              >
                {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>{copied ? 'کپی شد!' : 'کپی متن نمونه'}</span>
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 relative shadow-inner min-h-[140px] flex flex-col justify-between">
              <div className="bg-emerald-950/40 border border-emerald-800/50 p-3 rounded-xl text-emerald-200 leading-relaxed text-xs whitespace-pre-wrap font-sans">
                {renderPreview(currentTemplate)}
              </div>
              <div className="text-[10px] text-slate-500 mt-2 flex items-center justify-between">
                <span>تعداد کاراکتر: {renderPreview(currentTemplate).length}</span>
                <span>بخش ۱ از ۱ (پیامک استاندارد فارسی)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
