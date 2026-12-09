import React from 'react';
import { 
  Code2, User, ShieldCheck, Cpu, Database, 
  Sparkles, CheckCircle2, Award, Terminal, Heart, 
  Layers, Lock, Globe, Phone, Mail
} from 'lucide-react';

export const DeveloperInfoView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Hero Developer Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/40 border border-amber-500/30 p-8 rounded-3xl shadow-xl relative overflow-hidden text-right">
        <div className="absolute top-0 left-0 -translate-x-12 -translate-y-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-300 p-1 shadow-lg shadow-amber-500/20 shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-xl flex items-center justify-center text-amber-400">
              <User size={48} />
            </div>
          </div>

          <div className="space-y-2 text-center md:text-right flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
              <Award size={14} />
              <span>توسعه‌دهنده و طراح ارشد سیستم</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-slate-100 tracking-tight">
              محمدمهدی حاجی‌زاده
            </h1>

            <p className="text-sm text-slate-300 font-medium leading-relaxed">
              طراح و برنامه‌نویس سامانه جامع مدیریت هوشمند طلافروشی، معاملات آب‌شده و خزانه‌داری
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2 text-xs text-slate-400">
              <span className="flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
                <ShieldCheck size={14} className="text-emerald-400" />
                نسخه نرم‌افزار: ۲.۵.۰ حرفه‌ای طلا
              </span>
              <span className="flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
                <Lock size={14} className="text-amber-400" />
                معماری آفلاین و بدون ارسال داده به سرور
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* System Technical Architecture Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm pb-2 border-b border-slate-800">
            <Cpu size={16} />
            <span>مشخصات فنی و زیرساخت برنامه</span>
          </div>
          <ul className="space-y-2 text-slate-300">
            <li className="flex items-center justify-between">
              <span className="text-slate-400">زبان و فریم‌ورک:</span>
              <span className="font-mono font-bold text-slate-200">React 18 + TypeScript</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">طراحی و استایلینگ:</span>
              <span className="font-mono text-slate-200">Tailwind CSS (RTL Iranian Typography)</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">مدیریت پایگاه داده:</span>
              <span className="font-mono text-emerald-400 font-bold">Local Web Storage Engine (JSON Persistence)</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">سرویس استعلام مظنه:</span>
              <span className="text-amber-300 font-semibold">اتصال لحظه‌ای به شبکه مظنه TGJU</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">قابلیت PWA و اپلیکیشن:</span>
              <span className="font-mono text-amber-300 font-bold">Progressive Web App (نصب مستقیم + کش آفلاین)</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-400">اتصال سخت‌افزاری:</span>
              <span className="text-slate-200">پشتیبانی پورت سریال ترازو و بارکدخوان</span>
            </li>
          </ul>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm pb-2 border-b border-slate-800">
            <ShieldCheck size={16} />
            <span>امنیت، حفظ حریم خصوصی و استقلال داده</span>
          </div>
          <p className="text-slate-300 leading-relaxed text-[11px]">
            این سامانه به صورت ۱۰۰٪ آفلاین و محلی درون حافظه مرورگر دستگاه شما اجرا می‌شود. هیچ‌گونه تراکنش مالی، اسامی مشتریان، وزن موجودی گاوصندوق یا اطلاعات نسیه‌ها به هیچ سرور واسط یا شخص ثالثی ارسال نمی‌گردد.
          </p>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-amber-300/90 leading-relaxed">
            ✓ امکان تهیه نسخه پشتیبان کامل پایگاه داده در قالب فایل JSON با یک کلیک از صفحه داشبورد و بازیابی سریع بر روی دستگاه‌های دیگر بدون نیاز به اینترنت فراهم است.
          </div>
        </div>
      </div>

      {/* Feature Modules Breakdown */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
        <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
          <Layers size={16} className="text-amber-400" />
          <span>ماژول‌های تخصصی پیاده‌سازی‌شده در سامانه</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-bold text-amber-300">خرید پیشرفته ۸ گانه</div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-bold text-emerald-300">نسیه و مطالبات طلایی</div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-bold text-blue-300">حساب‌ها و پوز (POS)</div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-bold text-purple-300">فروش هوشمند و چاپ فاکتور</div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-bold text-rose-300">خزانه‌داری و چک‌های صیادی</div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-bold text-cyan-300">ترازو دیجیتال و بارکد</div>
          </div>
        </div>
      </div>
    </div>
  );
};
