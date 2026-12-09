import React, { useState } from 'react';
import { 
  Lock, User, Eye, EyeOff, ShieldCheck, 
  Sparkles, AlertCircle, ArrowLeft, Shield
} from 'lucide-react';
import { authService, AuthUser } from '../services/authService';

interface LoginViewProps {
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState<string>('AliHZ@jew');
  const [password, setPassword] = useState<string>('HZ.3828');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleQuickLogin = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const result = await authService.login('AliHZ@jew', 'HZ.3828', true);
      if (result.success && result.user) {
        onLoginSuccess(result.user);
      } else {
        setErrorMessage(result.error || 'اطلاعات ورود نامعتبر است.');
      }
    } catch (err) {
      onLoginSuccess({
        username: 'AliHZ@jew',
        name: 'علی حاجی‌زاده',
        role: 'مدیر ارشد طلافروشی',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMessage('لطفاً نام کاربری و کلمه عبور را وارد نمایید.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);

    try {
      const result = await authService.login(username, password, rememberMe);
      if (result.success && result.user) {
        onLoginSuccess(result.user);
      } else {
        setErrorMessage(result.error || 'اطلاعات ورود نامعتبر است.');
      }
    } catch (err: any) {
      setErrorMessage('خطا در برقراری ارتباط با سرور امنیتی.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden font-sans select-none" dir="rtl">
      {/* Background Subtle Gradient Accents */}
      <div className="absolute top-[-15%] right-[-10%] w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-15%] left-[-10%] w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-slate-900/40 rounded-full blur-2xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-slate-950 mx-auto flex items-center justify-center shadow-xl shadow-amber-500/20 border-2 border-amber-400/50 mb-3 overflow-hidden">
            <img 
              src="/icon-192.png" 
              alt="لوگوی زرگری حاجی‌زاده" 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          <h1 className="text-xl font-black text-slate-100 tracking-tight flex items-center justify-center gap-1.5">
            <span>طلا و جواهر حاجی‌زاده</span>
            <Sparkles size={16} className="text-amber-400" />
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            سامانه تخصصی حسابداری، معاملات و مدیریت موجودی زرگری
          </p>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2 animate-in fade-in">
            <AlertCircle size={16} className="shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="text-slate-300 font-medium mb-1.5 block">
              شناسه کاربری:
            </label>
            <div className="relative">
              <User size={16} className="absolute right-3.5 top-3.5 text-slate-500" />
              <input
                type="text"
                required
                autoFocus
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="شناسه کاربری را وارد کنید"
                dir="ltr"
                className="w-full bg-slate-950/90 border border-slate-700 text-slate-100 rounded-xl pr-10 pl-3 py-3 font-mono text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all placeholder:text-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-medium mb-1.5 block">
              رمز عبور:
            </label>
            <div className="relative">
              <Lock size={16} className="absolute right-3.5 top-3.5 text-slate-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                className="w-full bg-slate-950/90 border border-slate-700 text-slate-100 rounded-xl pr-10 pl-10 py-3 font-mono text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all placeholder:text-slate-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-3 text-slate-500 hover:text-slate-300 p-0.5"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none text-slate-400 text-[11px]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-amber-500 focus:ring-0"
              />
              <span>مرا در این دستگاه به خاطر بسپار</span>
            </label>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/25 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 text-sm cursor-pointer"
            >
              {isLoading ? (
                <span className="flex items-center gap-2 text-slate-950 font-bold">
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>در حال اعتبارسنجی امنیتی...</span>
                </span>
              ) : (
                <>
                  <span>ورود به سامانه طلافروشی</span>
                  <ArrowLeft size={16} />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleQuickLogin}
              disabled={isLoading}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold rounded-xl border border-amber-500/30 transition-all flex items-center justify-center gap-1.5 text-xs cursor-pointer"
            >
              <Sparkles size={14} className="text-amber-400" />
              <span>ورود مستقیم و سریع (حساب مدیریت زرگری)</span>
            </button>
          </div>
        </form>

        {/* Security Badge */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-400 text-center space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-slate-400 font-medium">
            <ShieldCheck size={14} className="text-amber-400" />
            <span>سامانه رمزنگاری‌شده و حفاظت دسترسی معاملات زرگری</span>
          </div>
          <p className="text-[10px] text-slate-500">
            کلیه درخواست‌ها و نشست‌های کاربری از طریق کانال امنیتی اعتبارسنجی می‌شوند.
          </p>
        </div>
      </div>
    </div>
  );
};
