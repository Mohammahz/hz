import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, ShoppingCart, ShoppingBag, Calculator, 
  Boxes, Users, Wallet, BookOpen, Hammer, BarChart3, 
  Settings, FileText, CreditCard, Landmark, Code, UserCheck,
  ChevronRight, ChevronLeft, Sparkles, Search, X,
  AlertTriangle
} from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  activeTab?: string;
  currentView?: AppView | string;
  onSelectTab?: (tab: string) => void;
  onSelectView?: (view: AppView) => void;
  quickCounts?: {
    invoicesCount?: number;
    productsCount?: number;
    contactsCount?: number;
    checksCount?: number;
    overdueDebtsCount?: number;
    debtsCount?: number;
    accountsCount?: number;
  };
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface MenuItem {
  id: AppView;
  label: string;
  icon: React.ElementType;
  badge?: number;
  badgeType?: 'default' | 'danger' | 'warning' | 'success';
  category: 'trading' | 'finance' | 'workshop' | 'system';
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  currentView,
  onSelectTab,
  onSelectView,
  quickCounts,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('zargari_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);

  const toggleCollapse = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('zargari_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const active = (currentView || activeTab || 'dashboard') as AppView;

  const handleSelect = (id: AppView) => {
    if (onSelectView) onSelectView(id);
    if (onSelectTab) onSelectTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  const safeCounts = {
    invoicesCount: quickCounts?.invoicesCount ?? 0,
    productsCount: quickCounts?.productsCount ?? 0,
    contactsCount: quickCounts?.contactsCount ?? 0,
    checksCount: quickCounts?.checksCount ?? 0,
    debtsCount: quickCounts?.debtsCount ?? 0,
    overdueDebtsCount: quickCounts?.overdueDebtsCount ?? 0,
    accountsCount: quickCounts?.accountsCount ?? 0,
  };

  const categories = [
    { id: 'trading', title: 'معاملات و ویترین طلا' },
    { id: 'finance', title: 'مالی، بانک‌ها و اشخاص' },
    { id: 'workshop', title: 'ابزار زرگری و کارگاه' },
    { id: 'system', title: 'حسابداری و تنظیمات' },
  ] as const;

  const menuItems: MenuItem[] = [
    // دسته ۱: معاملات و ویترین طلا
    { 
      id: 'dashboard', 
      label: 'میز کار و تابلوی مظنه', 
      icon: LayoutDashboard, 
      category: 'trading',
    },
    { 
      id: 'sales', 
      label: 'میز فروش و صدور فاکتور', 
      icon: ShoppingCart, 
      category: 'trading',
    },
    { 
      id: 'invoices', 
      label: 'بایگانی و دفتر فاکتورها', 
      icon: FileText, 
      category: 'trading',
      badge: safeCounts.invoicesCount > 0 ? safeCounts.invoicesCount : undefined, 
      badgeType: 'default',
    },
    { 
      id: 'purchases', 
      label: 'خرید طلا، کهنه و آب‌شده', 
      icon: ShoppingBag, 
      category: 'trading',
    },
    { 
      id: 'inventory', 
      label: 'موجودی ویترین و سینی‌گردانی', 
      icon: Boxes, 
      category: 'trading',
      badge: safeCounts.productsCount > 0 ? safeCounts.productsCount : undefined, 
      badgeType: 'default',
    },

    // دسته ۲: مالی، بانک‌ها و اشخاص
    { 
      id: 'debts', 
      label: 'حساب‌های دفتری و نسیه', 
      icon: CreditCard, 
      category: 'finance',
      badge: safeCounts.debtsCount > 0 ? safeCounts.debtsCount : undefined, 
      badgeType: safeCounts.overdueDebtsCount > 0 ? 'danger' : 'warning',
    },
    { 
      id: 'accounts', 
      label: 'بانک‌ها، پوزها و صندوق دخل', 
      icon: Landmark, 
      category: 'finance',
      badge: safeCounts.accountsCount > 0 ? safeCounts.accountsCount : undefined, 
      badgeType: 'default',
    },
    { 
      id: 'treasury', 
      label: 'خزانه‌داری و مدیریت چک‌ها', 
      icon: Wallet, 
      category: 'finance',
      badge: safeCounts.checksCount > 0 ? safeCounts.checksCount : undefined, 
      badgeType: 'default',
    },
    { 
      id: 'contacts', 
      label: 'دفتر اشخاص و طرف‌حساب‌ها', 
      icon: Users, 
      category: 'finance',
      badge: safeCounts.contactsCount > 0 ? safeCounts.contactsCount : undefined, 
      badgeType: 'default',
    },

    // دسته ۳: ابزار زرگری و کارگاه
    { 
      id: 'calculator', 
      label: 'ماشین‌حساب و تبدیل مظنه', 
      icon: Calculator, 
      category: 'workshop',
    },
    { 
      id: 'workshop', 
      label: 'سفارشات ساخت و کارگاه‌ها', 
      icon: Hammer, 
      category: 'workshop',
    },

    // دسته ۴: حسابداری و تحلیل سامانه
    { 
      id: 'accounting', 
      label: 'دفتر روزنامه و اسناد دوبل', 
      icon: BookOpen, 
      category: 'system',
    },
    { 
      id: 'reports', 
      label: 'گزارشات جامع و تراز مالی', 
      icon: BarChart3, 
      category: 'system',
    },
    { 
      id: 'settings', 
      label: 'تنظیمات سامانه و پشتیبان', 
      icon: Settings, 
      category: 'system',
    },
    { 
      id: 'profile', 
      label: 'پروفایل کاربر و زرگری', 
      icon: UserCheck, 
      category: 'system',
    },
    { 
      id: 'developer_info', 
      label: 'شناسنامه نرم‌افزار و پشتیبانی', 
      icon: Code, 
      category: 'system',
    },
  ];

  // Filtered menu items based on quick search
  const filteredMenuItems = useMemo(() => {
    if (!searchQuery.trim()) return menuItems;
    const q = searchQuery.toLowerCase().trim();
    return menuItems.filter(item => item.label.toLowerCase().includes(q));
  }, [searchQuery, menuItems]);

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <motion.aside 
        id="app-sidebar-navigation"
        initial={false}
        animate={{ width: isMobileOpen ? 280 : (isCollapsed ? 76 : 260) }}
        transition={{ type: 'spring', stiffness: 350, damping: 35 }}
        className={`h-full bg-slate-900/98 border-l border-slate-800 flex flex-col justify-between shrink-0 select-none shadow-2xl overflow-hidden backdrop-blur-md transition-all ${
          isMobileOpen
            ? 'fixed inset-y-0 right-0 z-50 w-72 flex'
            : 'hidden md:flex relative z-30'
        }`}
      >
        {/* 1. Top Header with Brand & Collapse Toggle Button */}
        <div className="p-3 border-b border-slate-800/90 bg-slate-950/40 shrink-0">
          <div className={`flex items-center ${isCollapsed && !isMobileOpen ? 'justify-center' : 'justify-between'} gap-2`}>
            <AnimatePresence mode="wait">
              {(!isCollapsed || isMobileOpen) && (
                <motion.div 
                  key="expanded-header"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center gap-2.5 overflow-hidden"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black text-sm shadow-md shadow-amber-500/20 shrink-0 border border-amber-300">
                    ح
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-amber-400 truncate tracking-tight">
                      سامانه زرگری و طلا
                    </div>
                    <div className="text-[10px] text-slate-400 truncate font-medium">
                      حسابداری حاجی‌زاده
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Mobile Close Button / Desktop Collapse Button */}
            {isMobileOpen ? (
              <button
                type="button"
                onClick={onCloseMobile}
                className="md:hidden p-2 rounded-xl bg-slate-800/90 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-slate-700 transition-all cursor-pointer flex items-center justify-center shrink-0"
                title="بستن منو"
              >
                <X size={18} />
              </button>
            ) : (
              <motion.button
                id="btn-toggle-sidebar"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={toggleCollapse}
                title={isCollapsed ? 'باز کردن منو' : 'بستن منو'}
                className={`p-2 rounded-xl bg-slate-800/90 hover:bg-amber-500 hover:text-slate-950 text-slate-300 border border-slate-700/80 hover:border-amber-400 transition-all duration-200 shadow-md cursor-pointer flex items-center justify-center shrink-0 ${
                  isCollapsed ? 'w-10 h-10' : ''
                }`}
              >
                {isCollapsed ? (
                  <ChevronLeft size={18} className="text-amber-400" />
                ) : (
                  <ChevronRight size={18} className="text-slate-300" />
                )}
              </motion.button>
            )}
          </div>

        {/* Quick Search Input (When Expanded) */}
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="mt-2.5 pt-1"
            >
              <div className="relative flex items-center">
                <Search size={13} className="absolute right-2.5 text-slate-400 pointer-events-none" />
                <input
                  id="sidebar-quick-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجوی بخش‌های سامانه..."
                  className="w-full pr-8 pl-7 py-1.5 bg-slate-950/70 border border-slate-800 hover:border-slate-700 focus:border-amber-500/80 rounded-xl text-[11px] text-slate-200 placeholder-slate-500 outline-none transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute left-2 text-slate-400 hover:text-slate-200 p-0.5 cursor-pointer rounded-full"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Navigation Links Area with Smooth Scrollbar & Category Grouping */}
      <div className="flex-1 py-2 px-2 overflow-y-auto overflow-x-hidden space-y-3 scrollbar-thin scrollbar-thumb-slate-800 hover:scrollbar-thumb-slate-700">
        {searchQuery.trim() ? (
          /* Search Results Mode */
          <div className="space-y-1">
            <div className="px-2 py-1 text-[10px] font-bold text-amber-400/90 flex items-center justify-between">
              <span>نتایج جستجو</span>
              <span className="font-mono text-slate-400 text-[10px]">{filteredMenuItems.length} مورد</span>
            </div>
            {filteredMenuItems.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                موردی یافت نشد.
              </div>
            ) : (
              filteredMenuItems.map((item) => renderMenuItem(item))
            )}
          </div>
        ) : (
          /* Structured Categorized Menu */
          categories.map((cat) => {
            const catItems = menuItems.filter(item => item.category === cat.id);
            if (catItems.length === 0) return null;

            return (
              <div key={cat.id} className="space-y-0.5">
                {!isCollapsed && (
                  <div className="px-2.5 pt-1.5 pb-1 text-[10px] font-bold text-slate-400/80 tracking-wider flex items-center justify-between border-b border-slate-800/30 mb-1">
                    <span>{cat.title}</span>
                  </div>
                )}
                {isCollapsed && (
                  <div className="w-8 h-[1px] bg-slate-800/80 mx-auto my-1.5" />
                )}

                <div className="space-y-0.5">
                  {catItems.map((item) => renderMenuItem(item))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3. Footer Branding, Technical Info & Status */}
      <div className="p-2.5 border-t border-slate-800/90 bg-slate-950/60 shrink-0">
        {isCollapsed ? (
          <div className="flex flex-col items-center justify-center py-1 group relative">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSelect('developer_info')}
              title="طلا و جواهری حاجی‌زاده"
              className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 flex items-center justify-center text-amber-400 font-black text-xs hover:border-amber-400 hover:text-amber-300 transition-colors shadow-sm cursor-pointer"
            >
              ح
            </motion.button>
            
            {/* Popover Tooltip for Brand */}
            <div className="fixed right-20 mr-2 px-3 py-2 bg-slate-900/98 text-slate-200 text-[11px] rounded-xl border border-slate-700/90 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50 pointer-events-none whitespace-nowrap backdrop-blur-md">
              <div className="font-bold text-amber-400">طلا و جواهری حاجی‌زاده</div>
              <div className="text-[10px] text-slate-400 mt-0.5">سیستم حسابداری تخصصی صنف طلا</div>
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-slate-900/80 border border-slate-800/90 rounded-xl p-2"
          >
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>سیستم فعال و آنلاین</span>
              </div>
              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded-lg border border-slate-700">
                v3.6
              </span>
            </div>
          </motion.div>
        )}
      </div>
    </motion.aside>
    </>
  );

  // Helper render function for each menu item button
  function renderMenuItem(item: MenuItem) {
    const Icon = item.icon;
    const isActive = active === item.id;

    return (
      <div 
        key={item.id} 
        className="relative group"
        onMouseEnter={() => setHoveredItemId(item.id)}
        onMouseLeave={() => setHoveredItemId(null)}
      >
        <motion.button
          id={`sidebar-item-${item.id}`}
          whileHover={{ x: isCollapsed ? 0 : -3 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleSelect(item.id)}
          className={`w-full flex items-center transition-all duration-150 cursor-pointer rounded-xl group relative overflow-hidden ${
            isCollapsed
              ? 'justify-center p-2.5 h-11'
              : 'justify-between px-3 py-2'
          } ${
            isActive
              ? 'text-amber-300 font-bold border border-amber-500/40 shadow-md shadow-amber-500/10 bg-amber-500/10'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
          }`}
        >
          {/* Active Accent Bar on the right edge */}
          {isActive && (
            <span 
              className="sidebarActiveBar absolute right-0 top-1 bottom-1 w-1 bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 rounded-l-full shadow-sm shadow-amber-500/50" 
            />
          )}

          {/* Icon & Label Container */}
          <div className={`relative z-10 flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5 min-w-0'}`}>
            <div className="relative flex items-center justify-center shrink-0">
              <Icon 
                size={isCollapsed ? 20 : 18} 
                className={`transition-all duration-150 ${
                  isActive 
                    ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)] scale-105' 
                    : 'text-slate-400 group-hover:text-amber-300 group-hover:scale-105'
                }`} 
              />

              {/* Collapsed Mode Notification Badge Dot/Pill */}
              {isCollapsed && item.badge !== undefined && item.badge > 0 && (
                <span className={`absolute -top-1.5 -left-2 min-w-[16px] h-3.5 px-1 rounded-full text-[8.5px] font-mono font-bold flex items-center justify-center ring-2 ring-slate-900 ${
                  item.badgeType === 'danger'
                    ? 'bg-rose-500 text-white animate-pulse shadow-sm shadow-rose-500/50'
                    : item.badgeType === 'warning'
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'bg-slate-700 text-slate-200 border border-slate-600'
                }`}>
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </div>

            {/* Expanded Mode Clean Title */}
            {!isCollapsed && (
              <span className={`text-xs truncate tracking-tight transition-colors ${
                isActive ? 'text-amber-300 font-bold' : 'text-slate-300 group-hover:text-white font-medium'
              }`}>
                {item.label}
              </span>
            )}
          </div>

          {/* Expanded Mode Numerical Badge Indicator */}
          {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
            <div className="relative z-10 flex items-center shrink-0 mr-1">
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full flex items-center gap-1 ${
                item.badgeType === 'danger'
                  ? 'bg-rose-500 text-white font-bold animate-pulse shadow-sm shadow-rose-500/30'
                  : item.badgeType === 'warning'
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : isActive 
                      ? 'bg-amber-400 text-slate-950 font-bold' 
                      : 'bg-slate-800 text-slate-300 border border-slate-700/60'
              }`}>
                {item.badgeType === 'danger' && <AlertTriangle size={10} />}
                <span>{item.badge}</span>
              </span>
            </div>
          )}
        </motion.button>

        {/* Floating Tooltip Popover in Collapsed Mode */}
        {isCollapsed && hoveredItemId === item.id && (
          <div
            className="fixed right-20 mr-2 px-3 py-1.5 bg-slate-900/98 text-slate-100 text-xs rounded-xl border border-slate-700/90 shadow-2xl backdrop-blur-md z-50 pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95 duration-100"
          >
            <div className="flex items-center gap-2">
              <span className={`font-bold ${isActive ? 'text-amber-400' : 'text-slate-100'}`}>
                {item.label}
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                  item.badgeType === 'danger' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-slate-800 text-amber-400 border border-slate-700'
                }`}>
                  {item.badge}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
};
