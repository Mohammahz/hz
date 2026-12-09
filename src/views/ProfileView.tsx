import React, { useState } from 'react';
import { 
  User, UserCheck, Shield, KeyRound, Lock, Building2, 
  BadgeCheck, Phone, Mail, Calendar, MapPin, CreditCard, 
  Sparkles, Save, RefreshCw, CheckCircle2, AlertCircle, 
  Eye, EyeOff, Award, FileText, Gem, Scale, Palette,
  Fingerprint, Clock, Check, Layers, ChevronLeft
} from 'lucide-react';
import { AuthUser, authService } from '../services/authService';
import { StoreSettings, SaleInvoice } from '../types';

interface ProfileViewProps {
  currentUser: AuthUser | null;
  settings: StoreSettings;
  invoices?: SaleInvoice[];
  onUpdateUser: (updatedUser: AuthUser) => void;
  onUpdateSettings: (updatedSettings: StoreSettings) => void;
  onNavigate?: (view: any) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  settings,
  invoices = [],
  onUpdateUser,
  onUpdateSettings,
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState<'personal' | 'store' | 'security' | 'permissions'>('personal');

  // Personal Info Form State
  const [name, setName] = useState<string>(currentUser?.name || 'علی حاجی‌زاده');
  const [username] = useState<string>(currentUser?.username || 'AliHZ@jew');
  const [role, setRole] = useState<string>(currentUser?.role || 'مدیر ارشد طلافروشی');
  const [phone, setPhone] = useState<string>(currentUser?.phone || '۰۹۱۲۳۴۵۶۷۸۹');
  const [email, setEmail] = useState<string>(currentUser?.email || 'hajizadeh.gold@gmail.com');
  const [nationalCode, setNationalCode] = useState<string>(currentUser?.nationalCode || '۰۰۱۴۵۸۹۶۲۱');
  const [bio, setBio] = useState<string>(
    currentUser?.bio || 'مدیریت ارشد گالری طلا و جواهر حاجی‌زاده، کارشناس رسمی ارزش‌گذاری مصنوعات طلا و جواهرات'
  );
  const [avatarColor, setAvatarColor] = useState<string>(currentUser?.avatarColor || 'amber');

  // Store & License Info Form State (synced with StoreSettings)
  const [storeName, setStoreName] = useState<string>(settings?.storeName || 'طلا و جواهر حاجی‌زاده');
  const [ownerName, setOwnerName] = useState<string>(settings?.ownerName || 'علی حاجی‌زاده');
  const [storePhone, setStorePhone] = useState<string>(settings?.storePhone || settings?.phone || '۰۲۱-۵۵۶۶۷۷۸۸');
  const [storeAddress, setStoreAddress] = useState<string>(
    settings?.storeAddress || settings?.address || 'تهران، بازار بزرگ، بازار زرگرها، پاساژ طلا، پلاک ۱۱۰'
  );
  const [tradeLicenseNumber, setTradeLicenseNumber] = useState<string>(
    settings?.tradeLicenseNumber || '۹۸/۲۱/۷۵۴۰۱'
  );
  const [storeEconomicCode, setStoreEconomicCode] = useState<string>(
    settings?.storeEconomicCode || '۴۱۱۵۶۸۹۳۴۱۲'
  );
  const [nationalTaxId, setNationalTaxId] = useState<string>(
    settings?.nationalTaxId || '۱۰۳۲۰۰۴۹۵۸۱'
  );

  // Security Form State
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showCurrentPassword, setShowCurrentPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [securityMessage, setSecurityMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Success notifications
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setToastMessage(null);
    }, 4000);
  };

  // Handle saving personal info
  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = authService.updateUserProfile({
      name: name.trim(),
      role: role.trim(),
      phone: phone.trim(),
      email: email.trim(),
      nationalCode: nationalCode.trim(),
      bio: bio.trim(),
      avatarColor,
    });
    onUpdateUser(updated);
    showToast('مشخصات فردی و کاربری با موفقیت به‌روزرسانی شد.');
  };

  // Handle saving store license info
  const handleSaveStoreProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedSettings: StoreSettings = {
      ...settings,
      storeName: storeName.trim(),
      ownerName: ownerName.trim(),
      storePhone: storePhone.trim(),
      phone: storePhone.trim(),
      storeAddress: storeAddress.trim(),
      address: storeAddress.trim(),
      tradeLicenseNumber: tradeLicenseNumber.trim(),
      storeEconomicCode: storeEconomicCode.trim(),
      nationalTaxId: nationalTaxId.trim(),
    };
    onUpdateSettings(updatedSettings);
    showToast('اطلاعات پروانه کسب و گالری طلا در تنظیمات ذخیره شد.');
  };

  // Handle changing password
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityMessage(null);

    if (!currentPassword) {
      setSecurityMessage({ type: 'error', text: 'لطفاً کلمه عبور فعلی خود را وارد کنید.' });
      return;
    }
    if (newPassword.length < 4) {
      setSecurityMessage({ type: 'error', text: 'رمز عبور جدید باید حداقل ۴ کاراکتر باشد.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecurityMessage({ type: 'error', text: 'تکرار رمز عبور جدید با رمز اصلی مطابقت ندارد.' });
      return;
    }

    const result = authService.changePassword(currentPassword, newPassword);
    if (result.success) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSecurityMessage({ type: 'success', text: 'رمز عبور با موفقیت تغییر یافت و نشست جاری ایمن شد.' });
      showToast('رمز عبور حساب کاربری با موفقیت تغییر یافت.');
    } else {
      setSecurityMessage({ type: 'error', text: result.error || 'خطا در تغییر رمز عبور.' });
    }
  };

  // Calculate password strength
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { label: 'وارد نشده', percent: 0, color: 'bg-slate-700' };
    let score = 0;
    if (pass.length >= 6) score += 25;
    if (pass.length >= 8) score += 25;
    if (/[0-9]/.test(pass)) score += 25;
    if (/[^A-Za-z0-9]/.test(pass) || /[A-Z]/.test(pass)) score += 25;

    if (score <= 25) return { label: 'ضعیف', percent: 25, color: 'bg-rose-500' };
    if (score <= 50) return { label: 'متوسط', percent: 50, color: 'bg-amber-500' };
    if (score <= 75) return { label: 'خوب', percent: 75, color: 'bg-blue-500' };
    return { label: 'بسیار قوی و ایمن', percent: 100, color: 'bg-emerald-500' };
  };

  const pwdStrength = getPasswordStrength(newPassword);

  // Avatar color themes
  const avatarColors: { id: string; name: string; bg: string; border: string; text: string }[] = [
    { id: 'amber', name: 'زرین سلطنتی', bg: 'bg-amber-500/20', border: 'border-amber-500/50', text: 'text-amber-400' },
    { id: 'emerald', name: 'زمرد خلیج', bg: 'bg-emerald-500/20', border: 'border-emerald-500/50', text: 'text-emerald-400' },
    { id: 'blue', name: 'یاقوت کبود', bg: 'bg-blue-500/20', border: 'border-blue-500/50', text: 'text-blue-400' },
    { id: 'purple', name: 'آمیتیست شاهی', bg: 'bg-purple-500/20', border: 'border-purple-500/50', text: 'text-purple-400' },
    { id: 'rose', name: 'یاقوت سرخ', bg: 'bg-rose-500/20', border: 'border-rose-500/50', text: 'text-rose-400' },
  ];

  const currentAvatarTheme = avatarColors.find(c => c.id === avatarColor) || avatarColors[0];

  // User Invoices Count
  const userInvoicesCount = invoices.filter(
    inv => !inv.operatorName || inv.operatorName.includes(name) || inv.operatorName.includes(currentUser?.name || '')
  ).length;

  return (
    <div className="space-y-6 pb-12 animate-fade-in" dir="rtl">
      {/* Toast Notification */}
      {savedSuccess && toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-emerald-950/95 border border-emerald-500 text-emerald-200 shadow-2xl flex items-center gap-2.5 text-xs font-bold animate-bounce backdrop-blur-md">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner & User Profile Hero Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        {/* Ambient Decorative Glow */}
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* User Avatar & Basic Info */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-right">
            {/* Big Avatar with Badge */}
            <div className="relative group shrink-0">
              <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl ${currentAvatarTheme.bg} border-2 ${currentAvatarTheme.border} flex items-center justify-center ${currentAvatarTheme.text} shadow-2xl transition-all duration-300 group-hover:scale-105`}>
                <User size={44} className="drop-shadow-md" />
              </div>
              <div 
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-emerald-500 text-slate-950 border-2 border-slate-900 flex items-center justify-center shadow-lg"
                title="حساب فعال و تایید شده"
              >
                <BadgeCheck size={16} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
                  {name || 'کاربر سیستم'}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1">
                  <Award size={13} />
                  <span>{role || 'مدیر ارشد'}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400 pt-1">
                <div className="flex items-center gap-1.5 font-mono text-slate-300">
                  <Fingerprint size={14} className="text-amber-400" />
                  <span dir="ltr">@{username}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 size={14} className="text-blue-400" />
                  <span>{storeName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={14} className="text-emerald-400" />
                  <span>عضویت: {currentUser?.joinedDate || '۱۴۰۱/۰۲/۱۵'}</span>
                </div>
              </div>

              <p className="text-xs text-slate-400 max-w-xl line-clamp-2 pt-1 font-light leading-relaxed">
                {bio}
              </p>
            </div>
          </div>

          {/* Quick Metrics & Actions */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-center md:justify-end gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800/80">
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-3 text-center min-w-[105px]">
              <div className="text-[11px] text-slate-400 mb-0.5">وضعیت نشست</div>
              <div className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>آنلاین و فعال</span>
              </div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl px-4 py-3 text-center min-w-[105px]">
              <div className="text-[11px] text-slate-400 mb-0.5">سطح دسترسی</div>
              <div className="text-xs font-bold text-amber-300 flex items-center justify-center gap-1">
                <Shield size={13} />
                <span>دسترسی کامل (Full)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-slate-800/80">
        <button
          onClick={() => setActiveTab('personal')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'personal'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 border border-amber-400'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <User size={15} />
          <span>مشخصات فردی و کاربری</span>
        </button>

        <button
          onClick={() => setActiveTab('store')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'store'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 border border-amber-400'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Building2 size={15} />
          <span>مشخصات واحد صنفی و پروانه طلافروشی</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'security'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 border border-amber-400'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <KeyRound size={15} />
          <span>امنیت و تغییر رمز عبور</span>
        </button>

        <button
          onClick={() => setActiveTab('permissions')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === 'permissions'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 border border-amber-400'
              : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
          }`}
        >
          <Shield size={15} />
          <span>ماتریس مجوزها و دسترسی‌ها</span>
        </button>
      </div>

      {/* TAB 1: PERSONAL INFO */}
      {activeTab === 'personal' && (
        <form onSubmit={handleSavePersonal} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info Inputs */}
          <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5 text-slate-100 font-bold text-sm">
                <UserCheck size={18} className="text-amber-400" />
                <span>اطلاعات هویتی و پرسنلی کاربر</span>
              </div>
              <span className="text-[11px] text-slate-400">شناسه سیستم: #{nationalCode || '1401'}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  نام و نام خانوادگی <span className="text-rose-400">*</span>:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  سمت سازمانی / نقش:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <Award size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  نام کاربری ورود (غیرقابل تغییر):
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    disabled
                    dir="ltr"
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-400 font-mono pl-10 cursor-not-allowed"
                  />
                  <Fingerprint size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  کد ملی:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={nationalCode}
                    onChange={(e) => setNationalCode(e.target.value)}
                    dir="ltr"
                    placeholder="۰۰۱۴۵۸۹۶۲۱"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <CreditCard size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  شماره تلفن همراه:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    dir="ltr"
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  پست الکترونیک (ایمیل):
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    dir="ltr"
                    placeholder="user@example.com"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                بیوگرافی، سوابق صنفی و توضیحات:
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="توضیحات کوتاه درباره تجربیات یا موقعیت شغلی..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-amber-500 transition-colors leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all cursor-pointer"
              >
                <Save size={15} />
                <span>ذخیره تغییرات کاربری</span>
              </button>
            </div>
          </div>

          {/* Profile Sidebar & Avatar Style Customizer */}
          <div className="space-y-6">
            {/* Color & Theme Customizer */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-slate-100 font-bold text-xs border-b border-slate-800 pb-3">
                <Palette size={16} className="text-amber-400" />
                <span>تم و رنگ نشان کاربری</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                رنگ اختصاصی حساب خود را جهت نمایش در فاکتورها، هدر و نشانگرهای سیستمی انتخاب کنید:
              </p>

              <div className="grid grid-cols-1 gap-2">
                {avatarColors.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setAvatarColor(color.id)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                      avatarColor === color.id
                        ? `${color.bg} ${color.border} ${color.text} font-bold shadow-md`
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-3.5 h-3.5 rounded-full ${color.border} ${color.bg}`}></span>
                      <span className="text-xs">{color.name}</span>
                    </div>
                    {avatarColor === color.id && <Check size={14} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Session Stats */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-3.5">
              <div className="flex items-center gap-2 text-slate-100 font-bold text-xs border-b border-slate-800 pb-3">
                <Clock size={16} className="text-blue-400" />
                <span>اطلاعات نشست و فعالیت</span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>آخرین ورود به سیستم:</span>
                  <span className="text-slate-200 font-mono">{currentUser?.lastLogin || 'امروز ۰۹:۳۰'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>فاکتورهای صادرشده با این نام:</span>
                  <span className="text-amber-400 font-mono font-bold">{userInvoicesCount} عدد</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>نوع احراز هویت:</span>
                  <span className="text-emerald-400 font-semibold">حساب محلی امن (Offline + Server)</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: STORE & LICENSE INFO */}
      {activeTab === 'store' && (
        <form onSubmit={handleSaveStoreProfile} className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5 text-slate-100 font-bold text-sm">
              <Building2 size={18} className="text-amber-400" />
              <span>مشخصات گالری، شناسه صنفی و اطلاعات فاکتور رسمی</span>
            </div>
            <span className="text-xs text-slate-400">اطلاعات سربرگ و پاورقی فاکتورها</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                نام رسمی گالری / طلافروشی <span className="text-rose-400">*</span>:
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  required
                  placeholder="مثلاً: طلا و جواهر حاجی‌زاده"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                />
                <Gem size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                نام صاحب امتیاز و پروانه کسب:
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="نام متصدی یا مالک واحد"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                />
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                شماره پروانه کسب اتحادیه طلا و جواهر:
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={tradeLicenseNumber}
                  onChange={(e) => setTradeLicenseNumber(e.target.value)}
                  dir="ltr"
                  placeholder="۹۸/۲۱/۷۵۴۰۱"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                />
                <BadgeCheck size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                کد اقتصادی (Economic Code):
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={storeEconomicCode}
                  onChange={(e) => setStoreEconomicCode(e.target.value)}
                  dir="ltr"
                  placeholder="۴۱۱۵۶۸۹۳۴۱۲"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                />
                <FileText size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                شناسه ملی مالیاتی (سازمان امور مالیاتی):
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={nationalTaxId}
                  onChange={(e) => setNationalTaxId(e.target.value)}
                  dir="ltr"
                  placeholder="۱۰۳۲۰۰۴۹۵۸۱"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                />
                <Shield size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                تلفن‌های تماس ثابت و همراه گالری:
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={storePhone}
                  onChange={(e) => setStorePhone(e.target.value)}
                  dir="ltr"
                  placeholder="۰۲۱-۵۵۶۶۷۷۸۸"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                />
                <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              نشانی دقیق واحد صنفی / بازار و پاساژ طلا:
            </label>
            <div className="relative">
              <input
                type="text"
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                placeholder="تهران، بازار بزرگ، بازار زرگرها، پاساژ طلا، پلاک ۱۱۰"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
              />
              <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <p className="text-xs text-slate-400">
              این مشخصات مستقیماً در سربرگ فاکتورهای چاپی و اسناد حسابداری درج می‌شود.
            </p>
            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Save size={15} />
              <span>ذخیره مشخصات گالری طلا</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: SECURITY & PASSWORD */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleChangePassword} className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5 text-slate-100 font-bold text-sm">
                <KeyRound size={18} className="text-amber-400" />
                <span>تغییر کلمه عبور حساب کاربری</span>
              </div>
              <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                <Shield size={13} />
                <span>نشست محافظت‌شده</span>
              </span>
            </div>

            {securityMessage && (
              <div className={`p-4 rounded-2xl flex items-center gap-2.5 text-xs ${
                securityMessage.type === 'success'
                  ? 'bg-emerald-950/80 border border-emerald-500/60 text-emerald-300'
                  : 'bg-rose-950/80 border border-rose-500/60 text-rose-300'
              }`}>
                {securityMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{securityMessage.text}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  کلمه عبور فعلی:
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="کلمه عبور فعلی را وارد کنید..."
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showCurrentPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  کلمه عبور جدید:
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="حداقل ۴ کاراکتر (ترکیب حروف و اعداد)..."
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">قدرت رمز عبور:</span>
                      <span className="font-bold text-slate-200">{pwdStrength.label}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${pwdStrength.color} transition-all duration-300`} 
                        style={{ width: `${pwdStrength.percent}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  تکرار کلمه عبور جدید:
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="تکرار رمز عبور جدید..."
                    required
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 pl-10 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all cursor-pointer"
              >
                <KeyRound size={15} />
                <span>بروزرسانی کلمه عبور</span>
              </button>
            </div>
          </form>

          {/* Security Recommendations Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-xs border-b border-slate-800 pb-3">
              <Shield size={16} className="text-amber-400" />
              <span>اصول امنیتی حساب‌های زرگری</span>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0"></span>
                <span>همواره در پایان ساعت کاری از حساب خود خارج شوید (دکمه خروج در هدر).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0"></span>
                <span>برای فایل‌های پشتیبان حسابداری، از گزینه **رمزنگاری AES-256** استفاده نمایید.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0"></span>
                <span>رمز ورود خود را در اختیار سایر همکاران یا افراد متفرقه قرار ندهید.</span>
              </li>
            </ul>

            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              <div className="font-bold flex items-center gap-1.5 mb-1">
                <Sparkles size={14} />
                <span>پشتیبان‌گیری منظم</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-normal">
                می‌توانید در صفحه داشبورد با یک کلیک نسخه پشتیبان رمزنگاری‌شده از پایگاه داده طلافروشی تهیه نمایید.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ROLE & PERMISSIONS MATRIX */}
      {activeTab === 'permissions' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5 text-slate-100 font-bold text-sm">
              <Layers size={18} className="text-amber-400" />
              <span>ماتریس دسترسی‌ها و مجوزهای عملیاتی</span>
            </div>
            <span className="text-xs text-amber-300 font-mono px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-xl">
              نقش کاربری: {role}
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            این کاربر به عنوان <strong>{role}</strong> دارای حداکثر مجوزهای مدیریتی و حسابداری در سامانه طلا و جواهر است:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
            {[
              { title: 'صدور و ابطال فاکتور فروش طلا', desc: 'محاسبه خودکار ارزش افزوده، اجرت، سود و بارکدخوان', status: 'مجاز' },
              { title: 'خرید طلا و آب‌شده انگ‌دار', desc: 'ثبت خرید طلای متفرقه، سکه و ری‌گیری با عیارسنجی', status: 'مجاز' },
              { title: 'مدیریت موجودی و ویترین طلا', desc: 'افزودن، ویرایش، چاپ تگ طلا و کسر خودکار موجودی', status: 'مجاز' },
              { title: 'دفتر حساب اشخاص و بنکداران', desc: 'مشاهده مانده وزنی (۷۵۰) و ریالی، تهاتر و صورتحساب', status: 'مجاز' },
              { title: 'خزانه‌داری، چک و کارتخوان پوز', desc: 'وصول چک، مدیریت صندوق‌های نقدی و حساب‌های بانکی', status: 'مجاز' },
              { title: 'سفارشات ساخت و کارگاه‌ها', desc: 'ارسال طلای خام، ثبت کسری، اجرت و تحویل کالا', status: 'مجاز' },
              { title: 'دفتر روزنامه و اسناد دوبل مالی', desc: 'ثبت و ویرایش اسناد حسابداری استاندارد دوطرفه', status: 'مجاز' },
              { title: 'تنظیمات سخت‌افزاری و ترازو', desc: 'پیکربندی پورت سریال، Baud Rate و پروتکل‌های ترازوی دیجیتال', status: 'مجاز' },
              { title: 'پشتیبان‌گیری و بازیابی داده‌ها', desc: 'دریافت خروجی JSON، اکسل ۶ ماژول و پشتیبان AES-256', status: 'مجاز' },
            ].map((perm, idx) => (
              <div 
                key={idx} 
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Check size={14} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-200">{perm.title}</div>
                  <div className="text-[11px] text-slate-400 mt-1 leading-relaxed">{perm.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
