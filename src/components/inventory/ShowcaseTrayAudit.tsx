import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Scale,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  Boxes,
  Plus,
  Edit2,
  Trash2,
  Printer,
  FileSpreadsheet,
  RefreshCw,
  Search,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Layers,
  ArrowLeftRight,
  Clock,
  Calendar,
  Check,
  X,
  Volume2,
  FileText,
  Sliders,
  ChevronDown,
  Info
} from 'lucide-react';
import { Product, GoldRate } from '../../types';
import { TrayDefinition, TrayAuditSession, TrayAuditItemResult, ShowcaseAuditSummary } from '../../types/trayAudit';
import {
  getStoredTrays,
  saveTray,
  deleteTray,
  getStoredTrayAudits,
  saveTrayAudit,
  deleteTrayAudit,
  saveAccountingDocument,
  getStoredAccountingDocs
} from '../../services/storageService';
import { generateInventoryAdjustmentAccountingDocument } from '../../services/accountingService';
import { sounds } from '../../utils/soundEffects';
import { TrayAuditPrintModal } from './TrayAuditPrintModal';

interface ShowcaseTrayAuditProps {
  products: Product[];
  onUpdateProduct: (product: Product) => void;
  goldPrice18k: number;
  operatorName?: string;
  onOpenScaleForField?: (onApply: (w: number) => void) => void;
}

export const ShowcaseTrayAudit: React.FC<ShowcaseTrayAuditProps> = ({
  products,
  onUpdateProduct,
  goldPrice18k,
  operatorName = 'مدیریت طلافروشی',
  onOpenScaleForField,
}) => {
  // Trays & Audit Sessions state
  const [trays, setTrays] = useState<TrayDefinition[]>([]);
  const [auditSessions, setAuditSessions] = useState<TrayAuditSession[]>([]);
  const [selectedTrayId, setSelectedTrayId] = useState<string>('');

  // Active Audit Workbench States
  const [auditMethod, setAuditMethod] = useState<'rapid_weight_only' | 'item_by_item_barcode'>('rapid_weight_only');
  const [grossScaleWeight, setGrossScaleWeight] = useState<number>(0);
  const [toleranceThreshold, setToleranceThreshold] = useState<number>(0.05); // 5 soot = 0.05g
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [scannedProductIds, setScannedProductIds] = useState<string[]>([]);
  const [alienScannedProducts, setAlienScannedProducts] = useState<Product[]>([]);
  const [auditNotes, setAuditNotes] = useState<string>('');
  const [showToastMessage, setShowToastMessage] = useState<string | null>(null);

  // Modals
  const [isTrayModalOpen, setIsTrayModalOpen] = useState<boolean>(false);
  const [editingTray, setEditingTray] = useState<TrayDefinition | null>(null);
  const [trayFormName, setTrayFormName] = useState<string>('');
  const [trayFormCode, setTrayFormCode] = useState<string>('');
  const [trayFormCategory, setTrayFormCategory] = useState<string>('ring');
  const [trayFormTareWeight, setTrayFormTareWeight] = useState<number>(280.0);
  const [trayFormMaxCapacity, setTrayFormMaxCapacity] = useState<number>(24);
  const [trayFormLocation, setTrayFormLocation] = useState<string>('ویترین اصلی');
  const [trayFormDescription, setTrayFormDescription] = useState<string>('');

  // Assign / Transfer Items Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [assignSearch, setAssignSearch] = useState<string>('');
  const [selectedProductIdsToAssign, setSelectedProductIdsToAssign] = useState<string[]>([]);

  // Print Session Modal
  const [printingSession, setPrintingSession] = useState<TrayAuditSession | null>(null);

  // Tab: Active Workbench vs History
  const [activeTab, setActiveTab] = useState<'workbench' | 'history'>('workbench');
  const [historySearch, setHistorySearch] = useState<string>('');

  const barcodeInputRef = useRef<HTMLInputElement>(null);

  // Load Initial Trays and Audits
  useEffect(() => {
    const loadedTrays = getStoredTrays();
    setTrays(loadedTrays);
    if (loadedTrays.length > 0 && !selectedTrayId) {
      setSelectedTrayId(loadedTrays[0].id);
    }
    const loadedAudits = getStoredTrayAudits();
    setAuditSessions(loadedAudits);
  }, []);

  const showToast = (msg: string) => {
    setShowToastMessage(msg);
    setTimeout(() => setShowToastMessage(null), 3500);
  };

  // Get selected Tray object
  const activeTray = useMemo(() => {
    return trays.find(t => t.id === selectedTrayId) || trays[0] || null;
  }, [trays, selectedTrayId]);

  // Determine products belonging to a tray:
  // 1. If explicit `p.trayId === tray.id`
  // 2. Or fallback by matching category if not explicitly assigned elsewhere
  const getProductsForTray = (tray: TrayDefinition) => {
    const available = products.filter(p => p.status === 'available');
    return available.filter(p => {
      if (p.trayId) {
        return p.trayId === tray.id;
      }
      if (tray.category && p.category === tray.category) {
        return true;
      }
      return false;
    });
  };

  const activeTrayProducts = useMemo(() => {
    if (!activeTray) return [];
    return getProductsForTray(activeTray);
  }, [activeTray, products]);

  // Calculate Book Weight of Active Tray
  const activeTrayBookWeight = useMemo(() => {
    return activeTrayProducts.reduce((sum, p) => sum + (p.netGoldWeight || p.weight || 0), 0);
  }, [activeTrayProducts]);

  // When switching tray, pre-fill expected gross scale weight if not set
  useEffect(() => {
    if (activeTray) {
      const tare = activeTray.tareWeightGrams || 0;
      setGrossScaleWeight(Number((tare + activeTrayBookWeight).toFixed(3)));
      setScannedProductIds([]);
      setAlienScannedProducts([]);
      setAuditNotes('');
    }
  }, [selectedTrayId, activeTrayBookWeight]);

  // Calculations for Active Audit
  const activeTareWeight = activeTray ? activeTray.tareWeightGrams : 0;
  const netScaleWeight = Math.max(0, grossScaleWeight - activeTareWeight);
  const weightDiscrepancy = Number((netScaleWeight - activeTrayBookWeight).toFixed(3));
  const isWithinTolerance = Math.abs(weightDiscrepancy) <= toleranceThreshold;
  
  const currentStatus: 'balanced' | 'shortage' | 'excess' = isWithinTolerance
    ? 'balanced'
    : weightDiscrepancy < 0
      ? 'shortage'
      : 'excess';

  // Barcode scanning logic
  const handleBarcodeSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanCode = barcodeInput.trim();
    if (!cleanCode) return;

    // Search in active tray products first
    const matchedInTray = activeTrayProducts.find(
      p => (p.barcode && p.barcode.toLowerCase() === cleanCode.toLowerCase()) ||
           (p.sku && p.sku.toLowerCase() === cleanCode.toLowerCase())
    );

    if (matchedInTray) {
      if (!scannedProductIds.includes(matchedInTray.id)) {
        setScannedProductIds(prev => [...prev, matchedInTray.id]);
        sounds.playBarcodeBeep();
        showToast(`✓ مصنوع «${matchedInTray.name}» اسکن و تطبیق داده شد.`);
      } else {
        showToast(`کالای «${matchedInTray.name}» قبلاً اسکن شده است.`);
      }
    } else {
      // Check if product belongs to another tray or general inventory
      const alienProduct = products.find(
        p => (p.barcode && p.barcode.toLowerCase() === cleanCode.toLowerCase()) ||
             (p.sku && p.sku.toLowerCase() === cleanCode.toLowerCase())
      );
      if (alienProduct) {
        sounds.playCashBeep();
        if (!alienScannedProducts.some(p => p.id === alienProduct.id)) {
          setAlienScannedProducts(prev => [...prev, alienProduct]);
        }
        showToast(`⚠ هشدار: مصنوع «${alienProduct.name}» متعلق به سینی دیگری است (مازاد)!`);
      } else {
        showToast(`❌ هیچ کالایی با بارکد ${cleanCode} در انبار یافت نشد.`);
      }
    }
    setBarcodeInput('');
    barcodeInputRef.current?.focus();
  };

  // Quick helper: Scan all items
  const handleScanAll = () => {
    setScannedProductIds(activeTrayProducts.map(p => p.id));
    sounds.playSuccessChime();
    showToast(`همه ${activeTrayProducts.length} قطعه سینی به صورت خودکار اسکن شدند.`);
  };

  // Quick helper: Reset scan
  const handleResetScan = () => {
    setScannedProductIds([]);
    setAlienScannedProducts([]);
    showToast('وضعیت اسکن اقلام ریست شد.');
  };

  // Finalize and Save Audit Session
  const handleSaveAuditSession = () => {
    if (!activeTray) return;

    const now = new Date();
    const faDate = now.toLocaleDateString('fa-IR');
    const faTime = now.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    const sessionNum = `AUD-${faDate.replace(/\//g, '').slice(2)}-${now.getMinutes()}${now.getSeconds()}`;

    // Itemized results
    const itemsResults: TrayAuditItemResult[] = activeTrayProducts.map(p => {
      const isScanned = scannedProductIds.includes(p.id);
      return {
        productId: p.id,
        productName: p.name,
        barcode: p.barcode || p.sku,
        sku: p.sku,
        bookWeight: p.netGoldWeight || p.weight || 0,
        status: isScanned ? 'matched' : 'missing',
        scannedAt: isScanned ? faTime : undefined,
      };
    });

    // Add alien products as surplus
    alienScannedProducts.forEach(p => {
      itemsResults.push({
        productId: p.id,
        productName: p.name,
        barcode: p.barcode || p.sku,
        sku: p.sku,
        bookWeight: p.netGoldWeight || p.weight || 0,
        status: 'surplus',
        scannedAt: faTime,
      });
    });

    const newSession: TrayAuditSession = {
      id: `audit-${Date.now()}`,
      sessionNumber: sessionNum,
      trayId: activeTray.id,
      trayName: activeTray.name,
      trayTareWeight: activeTareWeight,
      auditDate: faDate,
      auditTime: faTime,
      operatorName: operatorName,
      grossScaleWeight: Number(grossScaleWeight.toFixed(3)),
      netScaleWeight: Number(netScaleWeight.toFixed(3)),
      bookTotalWeight: Number(activeTrayBookWeight.toFixed(3)),
      weightDiscrepancyGrams: weightDiscrepancy,
      toleranceThresholdGrams: toleranceThreshold,
      bookItemCount: activeTrayProducts.length,
      scannedItemCount: scannedProductIds.length,
      countDiscrepancy: activeTrayProducts.length - scannedProductIds.length,
      status: currentStatus,
      auditMethod,
      itemsResults,
      notes: auditNotes.trim() || undefined,
      createdAt: now.toISOString(),
    };

    const updated = saveTrayAudit(newSession);
    setAuditSessions(updated);
    sounds.playSuccessChime();
    showToast(`صورتجلسه انبارگردانی سینی «${activeTray.name}» با موفقیت ثبت شد.`);
    setPrintingSession(newSession);
  };

  // Issue Accounting Adjustment Voucher
  const handleIssueAccountingAdjustment = () => {
    if (!activeTray || weightDiscrepancy === 0) return;

    const docs = getStoredAccountingDocs();
    const nextDocNum = (docs.length > 0 ? Math.max(...docs.map(d => Number(d.documentNumber) || 0)) : 1000) + 1;
    const now = new Date();
    const faDate = now.toLocaleDateString('fa-IR');

    const adjDoc = generateInventoryAdjustmentAccountingDocument(nextDocNum, {
      trayName: activeTray.name,
      weightDiscrepancyGrams: weightDiscrepancy,
      goldPricePerGram: goldPrice18k,
      auditSessionNumber: `AUD-ADJ-${now.getTime().toString().slice(-5)}`,
      operatorName,
      date: faDate,
      notes: auditNotes || `تعدیل اتوماتیک اختلاف وزنی سینی ${activeTray.name}`,
    });

    saveAccountingDocument(adjDoc);
    sounds.playSuccessChime();
    showToast(`سند حسابداری #${nextDocNum} تعدیل ${weightDiscrepancy < 0 ? 'کسری' : 'فزونی'} در دفاتر صادر گردید.`);
  };

  // Tray Definitions CRUD Handlers
  const handleOpenCreateTray = () => {
    setEditingTray(null);
    setTrayFormName(`سینی ${trays.length + 1}: `);
    setTrayFormCode(`TRAY-0${trays.length + 1}`);
    setTrayFormCategory('ring');
    setTrayFormTareWeight(280.0);
    setTrayFormMaxCapacity(24);
    setTrayFormLocation('ویترین اصلی');
    setTrayFormDescription('');
    setIsTrayModalOpen(true);
  };

  const handleOpenEditTray = (tray: TrayDefinition) => {
    setEditingTray(tray);
    setTrayFormName(tray.name);
    setTrayFormCode(tray.code);
    setTrayFormCategory(tray.category || 'ring');
    setTrayFormTareWeight(tray.tareWeightGrams);
    setTrayFormMaxCapacity(tray.maxCapacity || 24);
    setTrayFormLocation(tray.locationZone);
    setTrayFormDescription(tray.description || '');
    setIsTrayModalOpen(true);
  };

  const handleSaveTrayModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trayFormName.trim()) return;

    const trayToSave: TrayDefinition = {
      id: editingTray ? editingTray.id : `tray-${Date.now()}`,
      name: trayFormName.trim(),
      code: trayFormCode.trim() || `TRAY-${Date.now().toString().slice(-4)}`,
      category: trayFormCategory,
      tareWeightGrams: Number(trayFormTareWeight) || 0,
      maxCapacity: Number(trayFormMaxCapacity) || 24,
      locationZone: trayFormLocation.trim() || 'ویترین اصلی',
      description: trayFormDescription.trim() || undefined,
    };

    const updated = saveTray(trayToSave);
    setTrays(updated);
    if (!selectedTrayId || editingTray?.id === selectedTrayId) {
      setSelectedTrayId(trayToSave.id);
    }
    setIsTrayModalOpen(false);
    showToast(`سینی «${trayToSave.name}» با موفقیت ذخیره شد.`);
  };

  const handleDeleteTray = (id: string, name: string) => {
    if (confirm(`آیا از حذف سینی «${name}» اطمینان دارید؟ (کالاهای داخل سینی از انبار حذف نمی‌شوند)`)) {
      const updated = deleteTray(id);
      setTrays(updated);
      if (selectedTrayId === id && updated.length > 0) {
        setSelectedTrayId(updated[0].id);
      }
      showToast(`سینی با موفقیت حذف گردید.`);
    }
  };

  // Assign/Transfer items handler
  const handleOpenAssignModal = () => {
    if (!activeTray) return;
    const currentInTrayIds = activeTrayProducts.map(p => p.id);
    setSelectedProductIdsToAssign(currentInTrayIds);
    setIsAssignModalOpen(true);
  };

  const handleSaveAssignModal = () => {
    if (!activeTray) return;

    // Apply trayId to selected, and remove from unselected that previously had this trayId
    products.forEach(p => {
      const shouldBeInTray = selectedProductIdsToAssign.includes(p.id);
      const isCurrentlyInTray = p.trayId === activeTray.id;

      if (shouldBeInTray && !isCurrentlyInTray) {
        onUpdateProduct({
          ...p,
          trayId: activeTray.id,
          trayCode: activeTray.code,
          location: activeTray.locationZone,
        });
      } else if (!shouldBeInTray && isCurrentlyInTray) {
        onUpdateProduct({
          ...p,
          trayId: undefined,
          trayCode: undefined,
        });
      }
    });

    setIsAssignModalOpen(false);
    showToast(`تخصیص کالاها به سینی «${activeTray.name}» ذخیره شد.`);
  };

  // Showcase Summary Metrics across all trays
  const showcaseSummary: ShowcaseAuditSummary = useMemo(() => {
    let totalBookWeight = 0;
    let auditedCount = 0;
    let totalActualWeight = 0;
    let discrepancies = 0;

    const todayStr = new Date().toLocaleDateString('fa-IR');

    trays.forEach(t => {
      const tProducts = getProductsForTray(t);
      const tBookWeight = tProducts.reduce((sum, p) => sum + (p.netGoldWeight || p.weight || 0), 0);
      totalBookWeight += tBookWeight;

      // Find latest audit for this tray today
      const latestAudit = auditSessions.find(a => a.trayId === t.id);
      if (latestAudit) {
        auditedCount++;
        totalActualWeight += latestAudit.netScaleWeight;
        if (latestAudit.status !== 'balanced') {
          discrepancies++;
        }
      } else {
        totalActualWeight += tBookWeight;
      }
    });

    return {
      totalTrays: trays.length,
      auditedTraysCount: auditedCount,
      totalBookGoldWeight: totalBookWeight,
      totalActualGoldWeight: totalActualWeight,
      netWeightDifference: totalActualWeight - totalBookWeight,
      discrepancyCount: discrepancies,
    };
  }, [trays, products, auditSessions]);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {showToastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 border border-amber-500/50 text-amber-300 px-5 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-bold animate-bounce backdrop-blur-md">
          <Sparkles size={16} className="text-amber-400" />
          <span>{showToastMessage}</span>
        </div>
      )}

      {/* Top Banner / Showcase Health Meter */}
      <div className="bg-gradient-to-l from-slate-900 via-slate-900 to-amber-950/40 border border-amber-500/30 p-5 rounded-2xl shadow-lg relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                <Scale size={24} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <span>سیستم هوشمند سینی‌گردانی و انبارگردانی سریع ویترین</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono">
                    Showcase Balance v2.5
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  توزین سرعتی سینی به سینی با کسر خودکار وزن تار مخمل، اسکن بارکدی و تطبیق لحظه‌ای تراز طلا
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab(activeTab === 'workbench' ? 'history' : 'workbench')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                activeTab === 'history'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
            >
              <Clock size={15} />
              <span>تاریخچه صورتجلسات ({auditSessions.length})</span>
            </button>

            <button
              onClick={handleOpenCreateTray}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
            >
              <Plus size={16} />
              <span>تعریف سینی ویترین</span>
            </button>
          </div>
        </div>

        {/* 4 Key Showcase Status Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-800/80">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block mb-1">پیشرفت سینی‌گردانی:</span>
            <div className="text-base font-black text-slate-200 font-mono flex items-center justify-between">
              <span>{showcaseSummary.auditedTraysCount} از {showcaseSummary.totalTrays} سینی</span>
              <span className="text-xs text-amber-400 font-sans">
                {Math.round((showcaseSummary.auditedTraysCount / (showcaseSummary.totalTrays || 1)) * 100)}٪
              </span>
            </div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block mb-1">وزن طلای دفتری کل ویترین:</span>
            <div className="text-base font-black text-amber-300 font-mono">
              {showcaseSummary.totalBookGoldWeight.toFixed(3)} <span className="text-xs font-normal text-slate-400">گرم</span>
            </div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block mb-1">خالص اختلاف کل ویترین:</span>
            <div className={`text-base font-black font-mono ${
              Math.abs(showcaseSummary.netWeightDifference) <= 0.05
                ? 'text-emerald-400'
                : showcaseSummary.netWeightDifference < 0
                  ? 'text-rose-400'
                  : 'text-amber-400'
            }`}>
              {showcaseSummary.netWeightDifference > 0 ? '+' : ''}
              {showcaseSummary.netWeightDifference.toFixed(3)} <span className="text-xs font-normal text-slate-400">گرم</span>
            </div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-[11px] text-slate-400 block mb-1">وضعیت سلامت ویترین:</span>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              {showcaseSummary.discrepancyCount === 0 ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 size={15} />
                  <span>تراز و بدون مغایرت</span>
                </span>
              ) : (
                <span className="text-rose-400 flex items-center gap-1">
                  <AlertTriangle size={15} />
                  <span>{showcaseSummary.discrepancyCount} سینی مغایرت دارد</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Mode View: Workbench or History */}
      {activeTab === 'history' ? (
        /* History of Past Audits */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Clock className="text-amber-400" size={18} />
              <h4 className="text-sm font-bold text-slate-100">
                تاریخچه و آرشیو صورتجلسات سینی‌گردانی ویترین
              </h4>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute right-3 top-2.5 text-slate-400" size={15} />
              <input
                type="text"
                placeholder="جستجو در سینی، تاریخ، اپراتور..."
                value={historySearch}
                onChange={e => setHistorySearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-9 pl-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {auditSessions.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              هنوز هیچ صورتجلسه سینی‌گردانی ثبت نشده است. از تب انبارگردانی، اولین سینی را تراز کنید.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right border-collapse">
                <thead className="bg-slate-950/80 text-slate-400 text-[11px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">شماره جلسه</th>
                    <th className="p-3">نام سینی</th>
                    <th className="p-3 text-center">تاریخ و ساعت</th>
                    <th className="p-3 text-center">وزن ناخالص / تار</th>
                    <th className="p-3 text-center">وزن دفتری</th>
                    <th className="p-3 text-center">وزن خالص ترازو</th>
                    <th className="p-3 text-center">اختلاف وزنی</th>
                    <th className="p-3 text-center">وضعیت تراز</th>
                    <th className="p-3 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {auditSessions
                    .filter(s =>
                      s.trayName.toLowerCase().includes(historySearch.toLowerCase()) ||
                      s.sessionNumber.toLowerCase().includes(historySearch.toLowerCase()) ||
                      s.auditDate.includes(historySearch)
                    )
                    .map(session => (
                      <tr key={session.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3 font-mono text-slate-300 font-bold">{session.sessionNumber}</td>
                        <td className="p-3 font-bold text-slate-100">{session.trayName}</td>
                        <td className="p-3 text-center font-mono text-slate-400">
                          {session.auditDate} - {session.auditTime}
                        </td>
                        <td className="p-3 text-center font-mono text-slate-400">
                          {session.grossScaleWeight.toFixed(3)} / -{session.trayTareWeight.toFixed(3)}
                        </td>
                        <td className="p-3 text-center font-mono text-slate-300 font-bold">
                          {session.bookTotalWeight.toFixed(3)} گرم
                        </td>
                        <td className="p-3 text-center font-mono text-amber-300 font-bold">
                          {session.netScaleWeight.toFixed(3)} گرم
                        </td>
                        <td className={`p-3 text-center font-mono font-black ${
                          session.status === 'balanced'
                            ? 'text-emerald-400'
                            : session.weightDiscrepancyGrams < 0
                              ? 'text-rose-400'
                              : 'text-amber-400'
                        }`}>
                          {session.weightDiscrepancyGrams > 0 ? '+' : ''}
                          {session.weightDiscrepancyGrams.toFixed(3)} گرم
                        </td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            session.status === 'balanced'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : session.status === 'shortage'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}>
                            {session.status === 'balanced' ? 'تراز کامل' : session.status === 'shortage' ? 'کسری طلا' : 'اضافه وزن'}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setPrintingSession(session)}
                              title="چاپ صورتجلسه رسمی"
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-lg transition-colors cursor-pointer"
                            >
                              <Printer size={15} />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('آیا از حذف این رکورد انبارگردانی اطمینان دارید؟')) {
                                  setAuditSessions(deleteTrayAudit(session.id));
                                }
                              }}
                              title="حذف رکورد"
                              className="p-1.5 bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Active Audit Workbench */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column (4 cols on lg): Trays Selector & Management */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Boxes size={16} className="text-amber-400" />
                  <span>سینی‌ها و استندهای ویترین:</span>
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {trays.length} سینی تعریف‌شده
                </span>
              </div>

              {/* Tray Card Selector List */}
              <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                {trays.map(tray => {
                  const tProds = getProductsForTray(tray);
                  const tBookW = tProds.reduce((sum, p) => sum + (p.netGoldWeight || p.weight || 0), 0);
                  const isSelected = tray.id === selectedTrayId;
                  const latestAudit = auditSessions.find(a => a.trayId === tray.id);

                  return (
                    <div
                      key={tray.id}
                      onClick={() => setSelectedTrayId(tray.id)}
                      className={`p-3 rounded-xl border text-right transition-all cursor-pointer relative ${
                        isSelected
                          ? 'bg-gradient-to-r from-amber-500/20 to-slate-900 border-amber-500/60 shadow-md'
                          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-slate-800 text-amber-300 rounded">
                            {tray.code}
                          </span>
                          <h4 className="text-xs font-bold text-slate-100">{tray.name}</h4>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEditTray(tray);
                            }}
                            className="p-1 text-slate-400 hover:text-amber-400 rounded transition-colors"
                            title="ویرایش مشخصات سینی"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTray(tray.id, tray.name);
                            }}
                            className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors"
                            title="حذف سینی"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 mt-2 font-mono">
                        <div>
                          <span>موجودی دفتری: </span>
                          <strong className="text-slate-200">{tProds.length} قطعه</strong>
                        </div>
                        <div className="text-left">
                          <span>وزن طلا: </span>
                          <strong className="text-amber-300 font-black">{tBookW.toFixed(3)}g</strong>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-800/60">
                        <span>وزن تار مخمل: {tray.tareWeightGrams.toFixed(2)} گرم</span>
                        {latestAudit ? (
                          <span className={`font-bold ${
                            latestAudit.status === 'balanced' ? 'text-emerald-400' : 'text-rose-400'
                          }`}>
                            {latestAudit.status === 'balanced' ? '✓ تراز شده' : '⚠ دارای مغایرت'}
                          </span>
                        ) : (
                          <span className="text-slate-500">بررسی‌نشده</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={handleOpenCreateTray}
                className="w-full py-2.5 bg-slate-800/80 hover:bg-slate-700 text-amber-300 border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus size={15} />
                <span>افزودن سینی جدید به ویترین</span>
              </button>
            </div>
          </div>

          {/* Right Column (8 cols on lg): Active Tray Weighing & Audit Workbench */}
          {activeTray ? (
            <div className="lg:col-span-8 space-y-4">
              {/* Active Tray Header & Controls */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg">
                        {activeTray.code}
                      </span>
                      <h3 className="text-sm font-bold text-slate-100">{activeTray.name}</h3>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                      <span>موقعیت: {activeTray.locationZone}</span>
                      <span>•</span>
                      <span>ظرفیت: {activeTrayProducts.length} از {activeTray.maxCapacity || 24} قطعه</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleOpenAssignModal}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all border border-slate-700 cursor-pointer"
                    >
                      <ArrowLeftRight size={14} className="text-amber-400" />
                      <span>تخصیص / انتقال مصنوعات</span>
                    </button>

                    {/* Method Toggle: Rapid Scale vs Barcode */}
                    <div className="flex p-0.5 bg-slate-950 rounded-xl border border-slate-800">
                      <button
                        onClick={() => setAuditMethod('rapid_weight_only')}
                        className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          auditMethod === 'rapid_weight_only'
                            ? 'bg-amber-500 text-slate-950 shadow'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Scale size={13} />
                        <span>توزین سرعتی</span>
                      </button>
                      <button
                        onClick={() => setAuditMethod('item_by_item_barcode')}
                        className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          auditMethod === 'item_by_item_barcode'
                            ? 'bg-amber-500 text-slate-950 shadow'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <QrCode size={13} />
                        <span>اسکن بارکد</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Digital Scale Display & Weight Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                  {/* Tare Weight Card */}
                  <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[11px] text-slate-400 flex items-center justify-between">
                      <span>وزن تار مخمل (پوست سینی):</span>
                      <Sliders size={13} className="text-slate-500" />
                    </span>
                    <div className="text-lg font-black text-slate-200 font-mono">
                      {activeTareWeight.toFixed(3)} <span className="text-xs font-normal text-slate-500">گرم</span>
                    </div>
                    <span className="text-[10px] text-slate-500 block">
                      کسر خودکار از وزن کل ترازو
                    </span>
                  </div>

                  {/* Expected Book Gold Weight */}
                  <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[11px] text-amber-400/90 font-bold flex items-center justify-between">
                      <span>وزن دفتری مورد انتظار:</span>
                      <FileText size={13} className="text-amber-400" />
                    </span>
                    <div className="text-lg font-black text-amber-300 font-mono">
                      {activeTrayBookWeight.toFixed(3)} <span className="text-xs font-normal text-slate-400">گرم</span>
                    </div>
                    <span className="text-[10px] text-slate-500 block">
                      مجموع {activeTrayProducts.length} قطعه طلای منتسب
                    </span>
                  </div>

                  {/* Net Calculated Gold Weight */}
                  <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[11px] text-cyan-400 font-bold flex items-center justify-between">
                      <span>وزن خالص طلای توزین:</span>
                      <Scale size={13} className="text-cyan-400" />
                    </span>
                    <div className="text-lg font-black text-cyan-300 font-mono">
                      {netScaleWeight.toFixed(3)} <span className="text-xs font-normal text-slate-400">گرم</span>
                    </div>
                    <span className="text-[10px] text-slate-500 block">
                      = وزن ناخالص منهای تار مخمل
                    </span>
                  </div>
                </div>

                {/* Scale Weight Input Bar & Tolerance */}
                <div className="bg-slate-950/90 border border-amber-500/30 rounded-2xl p-4 mt-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Scale size={16} className="text-amber-400" />
                      <span>وزن ناخالص خوانده شده از ترازوی زرگری (سینی + طلا):</span>
                    </label>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">تلورانس مجاز:</span>
                      <select
                        value={toleranceThreshold}
                        onChange={e => setToleranceThreshold(Number(e.target.value))}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200 font-mono"
                      >
                        <option value={0.02}>۰.۰۲ گرم (۲ سوت)</option>
                        <option value={0.05}>۰.۰۵ گرم (۵ سوت)</option>
                        <option value={0.10}>۰.۱۰ گرم (۱۰ سوت)</option>
                        <option value={0.20}>۰.۲۰ گرم (۲۰ سوت)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        step="0.001"
                        value={grossScaleWeight || ''}
                        onChange={e => setGrossScaleWeight(parseFloat(e.target.value) || 0)}
                        placeholder="وزن کل را وارد کنید..."
                        className="w-full bg-slate-900 border-2 border-slate-700 focus:border-amber-500 rounded-xl px-4 py-2.5 text-base font-black text-amber-300 font-mono tracking-wider focus:outline-none"
                      />
                      <span className="absolute left-3 top-3 text-xs text-slate-400 font-mono">گرم</span>
                    </div>

                    {onOpenScaleForField && (
                      <button
                        type="button"
                        onClick={() => onOpenScaleForField((w) => setGrossScaleWeight(w))}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                      >
                        <Scale size={16} />
                        <span>خواندن از پورت ترازو</span>
                      </button>
                    )}

                    {/* Quick Simulation Buttons */}
                    <button
                      type="button"
                      onClick={() => {
                        setGrossScaleWeight(Number((activeTareWeight + activeTrayBookWeight).toFixed(3)));
                        sounds.playScaleStableBeep();
                      }}
                      className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0"
                      title="تنظیم دقیق بر وزن دفتری"
                    >
                      تراز ۱۰۰٪
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGrossScaleWeight(Number((activeTareWeight + activeTrayBookWeight - 0.25).toFixed(3)));
                        sounds.playCashBeep();
                      }}
                      className="px-2.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-rose-400 border border-rose-500/30 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer shrink-0"
                      title="تست کسری ۲۵۰ سوت"
                    >
                      -۰.۲۵g
                    </button>
                  </div>

                  {/* Discrepancy Alert Banner */}
                  <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
                    isWithinTolerance
                      ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                      : weightDiscrepancy < 0
                        ? 'bg-rose-950/40 border-rose-500/50 text-rose-300'
                        : 'bg-amber-950/40 border-amber-500/50 text-amber-300'
                  }`}>
                    <div className="flex items-center gap-2">
                      {isWithinTolerance ? (
                        <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle size={20} className={weightDiscrepancy < 0 ? 'text-rose-400 shrink-0' : 'text-amber-400 shrink-0'} />
                      )}
                      <div>
                        <div className="text-xs font-bold">
                          {isWithinTolerance
                            ? '✓ سینی کاملاً تراز است (اختلاف در محدوده مجاز تلورانس زرگری)'
                            : weightDiscrepancy < 0
                              ? '⚠ هشدار: کسری وزن طلا در این سینی تشخیص داده شد!'
                              : '⚠ هشدار: فزونی و اضافه وزن طلا در این سینی وجود دارد!'}
                        </div>
                        <span className="text-[11px] opacity-80">
                          {isWithinTolerance
                            ? `اختلاف ${Math.abs(weightDiscrepancy).toFixed(3)} گرم (کمتر از ${toleranceThreshold}g مجاز)`
                            : `مقدار مغایرت: ${weightDiscrepancy > 0 ? '+' : ''}${weightDiscrepancy.toFixed(3)} گرم (${Math.round(weightDiscrepancy * 1000)} سوت)`}
                        </span>
                      </div>
                    </div>

                    <div className="text-left font-mono font-black text-sm">
                      {weightDiscrepancy > 0 ? '+' : ''}{weightDiscrepancy.toFixed(3)} گرم
                    </div>
                  </div>
                </div>

                {/* Mode 2: Item-by-Item Barcode Scanning Section */}
                {auditMethod === 'item_by_item_barcode' && (
                  <div className="mt-4 p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <QrCode size={15} className="text-amber-400" />
                        <span>اسکن تگ / بارکد تک تک مصنوعات سینی:</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleScanAll}
                          className="text-[11px] text-amber-400 hover:text-amber-300 underline font-bold cursor-pointer"
                        >
                          اسکن خودکار همه
                        </button>
                        <span>•</span>
                        <button
                          onClick={handleResetScan}
                          className="text-[11px] text-slate-400 hover:text-rose-400 underline cursor-pointer"
                        >
                          بازنشانی
                        </button>
                      </div>
                    </div>

                    {/* Barcode input form */}
                    <form onSubmit={handleBarcodeSubmit} className="flex items-center gap-2">
                      <input
                        ref={barcodeInputRef}
                        type="text"
                        placeholder="بارکد کالا را اسکن کنید یا بنویسید (Enter)..."
                        value={barcodeInput}
                        onChange={e => setBarcodeInput(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        ثبت بارکد
                      </button>
                    </form>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>پیشرفت شمارش: {scannedProductIds.length} از {activeTrayProducts.length} قطعه</span>
                        <span className="font-mono text-amber-300 font-bold">
                          {Math.round((scannedProductIds.length / (activeTrayProducts.length || 1)) * 100)}٪
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, (scannedProductIds.length / (activeTrayProducts.length || 1)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Items in Tray Table */}
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span>اقلام منتسب به سینی ({activeTrayProducts.length} مصنوع):</span>
                    <span className="text-[11px] text-slate-500 font-normal">
                      کلیک روی هر سطر برای اسکن دستی
                    </span>
                  </div>

                  <div className="border border-slate-800 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                    <table className="w-full text-xs text-right border-collapse">
                      <thead className="bg-slate-950 text-slate-400 text-[11px] sticky top-0">
                        <tr>
                          <th className="p-2.5">ردیف</th>
                          <th className="p-2.5">نام و مشخصات طلا</th>
                          <th className="p-2.5 text-center">بارکد</th>
                          <th className="p-2.5 text-center">وزن طلا</th>
                          <th className="p-2.5 text-center">اجرت</th>
                          <th className="p-2.5 text-center">وضعیت انبارگردانی</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                        {activeTrayProducts.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center py-6 text-slate-500 text-xs">
                              هیچ کالایی به این سینی اختصاص نیافته است. با دکمه «تخصیص / انتقال مصنوعات» اقلام را به این سینی اضافه کنید.
                            </td>
                          </tr>
                        ) : (
                          activeTrayProducts.map((p, idx) => {
                            const isScanned = scannedProductIds.includes(p.id);
                            return (
                              <tr
                                key={p.id}
                                onClick={() => {
                                  if (auditMethod === 'item_by_item_barcode') {
                                    setScannedProductIds(prev =>
                                      prev.includes(p.id) ? prev.filter(x => x !== p.id) : [...prev, p.id]
                                    );
                                    sounds.playBarcodeBeep();
                                  }
                                }}
                                className={`transition-colors cursor-pointer ${
                                  isScanned ? 'bg-emerald-950/20 text-emerald-300' : 'hover:bg-slate-800/40'
                                }`}
                              >
                                <td className="p-2.5 text-slate-500 font-mono text-[11px]">{idx + 1}</td>
                                <td className="p-2.5 font-bold text-slate-100 flex items-center gap-1.5">
                                  <span>{p.name}</span>
                                </td>
                                <td className="p-2.5 text-center font-mono text-slate-400 text-[11px]">
                                  {p.barcode || p.sku}
                                </td>
                                <td className="p-2.5 text-center font-mono text-amber-300 font-bold">
                                  {(p.netGoldWeight || p.weight || 0).toFixed(3)}g
                                </td>
                                <td className="p-2.5 text-center text-slate-400 font-mono text-[11px]">
                                  {p.makingFee}{p.makingFeeType === 'percent' ? '٪' : ' ت'}
                                </td>
                                <td className="p-2.5 text-center">
                                  {auditMethod === 'item_by_item_barcode' ? (
                                    isScanned ? (
                                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 w-fit mx-auto">
                                        <Check size={11} />
                                        <span>تطبیق</span>
                                      </span>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1 w-fit mx-auto">
                                        <X size={11} />
                                        <span>ناپیدا / عدم اسکن</span>
                                      </span>
                                    )
                                  ) : (
                                    <span className="text-slate-500 text-[10px]">آماده توزین</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}

                        {/* Alien / Surplus Scanned Items */}
                        {alienScannedProducts.map(alien => (
                          <tr key={alien.id} className="bg-amber-950/30 text-amber-300 border-t border-amber-500/30">
                            <td className="p-2.5 font-mono text-[11px]">مازاد</td>
                            <td className="p-2.5 font-bold text-amber-200">
                              {alien.name} (متعلق به سینی دیگر)
                            </td>
                            <td className="p-2.5 text-center font-mono text-[11px]">{alien.barcode}</td>
                            <td className="p-2.5 text-center font-mono font-bold">{(alien.netGoldWeight || alien.weight).toFixed(3)}g</td>
                            <td className="p-2.5 text-center">-</td>
                            <td className="p-2.5 text-center">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/30 text-amber-300 border border-amber-500/40">
                                مازاد بر سینی
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Audit Notes Input */}
                <div className="mt-4 space-y-1">
                  <label className="text-[11px] text-slate-400 block font-bold">
                    توضیحات و دستور اقدام مدیر فروشگاه (اختیاری):
                  </label>
                  <input
                    type="text"
                    value={auditNotes}
                    onChange={e => setAuditNotes(e.target.value)}
                    placeholder="مثال: کنترل شد و کلیه پایه‌های انگشتر سالم هستند، بدون کسری فیزیکی..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Action Bar Footer */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-5 pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-2">
                    {!isWithinTolerance && (
                      <button
                        onClick={handleIssueAccountingAdjustment}
                        className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600/90 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all shadow cursor-pointer"
                        title="صدور سند خودکار در دفتر روزنامه جهت تطبیق حساب‌ها"
                      >
                        <FileText size={15} />
                        <span>صدور سند تعدیل {weightDiscrepancy < 0 ? 'کسری' : 'فزونی'} در حسابداری</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      onClick={handleSaveAuditSession}
                      className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
                    >
                      <CheckCircle2 size={16} />
                      <span>ثبت و نهایی‌سازی صورتجلسه سینی</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-8 flex items-center justify-center p-12 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 text-xs">
              لطفاً یک سینی از لیست انتخاب کنید یا سینی جدیدی تعریف نمایید.
            </div>
          )}
        </div>
      )}

      {/* Modal: Create / Edit Tray */}
      {isTrayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 my-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-amber-400">
                <Boxes size={18} />
                <h3 className="text-sm font-bold text-slate-100">
                  {editingTray ? 'ویرایش مشخصات سینی ویترین' : 'تعریف سینی و استند جدید در ویترین'}
                </h3>
              </div>
              <button
                onClick={() => setIsTrayModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTrayModal} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">نام یا عنوان سینی:</label>
                <input
                  type="text"
                  required
                  placeholder="مثلاً: سینی ۱ انگشترهای تک‌نگین"
                  value={trayFormName}
                  onChange={e => setTrayFormName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold block">کد شناسه سینی:</label>
                  <input
                    type="text"
                    required
                    placeholder="TRAY-01"
                    value={trayFormCode}
                    onChange={e => setTrayFormCode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-bold block">دسته‌بندی طلا:</label>
                  <select
                    value={trayFormCategory}
                    onChange={e => setTrayFormCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="ring">انگشتر</option>
                    <option value="bangle">النگو</option>
                    <option value="bracelet">دستبند</option>
                    <option value="necklace">گردنبند</option>
                    <option value="earring">گوشواره</option>
                    <option value="pendant">مدال و آویز</option>
                    <option value="set">سرویس و نیم‌ست</option>
                    <option value="bullion">شمش و سکه</option>
                    <option value="jewelry">جواهرات متفرقه</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold block">
                    وزن تار مخمل خالی (پوست سینی):
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.001"
                      required
                      placeholder="280.000"
                      value={trayFormTareWeight}
                      onChange={e => setTrayFormTareWeight(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-amber-300 font-mono focus:outline-none focus:border-amber-500"
                    />
                    <span className="absolute left-3 top-2 text-slate-500 text-[10px]">گرم</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-bold block">ظرفیت قطعات طلا:</label>
                  <input
                    type="number"
                    value={trayFormMaxCapacity}
                    onChange={e => setTrayFormMaxCapacity(parseInt(e.target.value) || 24)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">موقعیت در ویترین یا قفسه:</label>
                <input
                  type="text"
                  placeholder="مثال: ویترین اصلی - ردیف جلو سمت راست"
                  value={trayFormLocation}
                  onChange={e => setTrayFormLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">توضیحات و ابعاد:</label>
                <textarea
                  rows={2}
                  placeholder="مشخصات رنگ مخمل، ابعاد سینی یا مدل قطعات..."
                  value={trayFormDescription}
                  onChange={e => setTrayFormDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsTrayModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition-all shadow-md cursor-pointer"
                >
                  ذخیره مشخصات سینی
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Assign / Reassign Products to Tray */}
      {isAssignModalOpen && activeTray && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-4 my-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-amber-400">
                <ArrowLeftRight size={18} />
                <h3 className="text-sm font-bold text-slate-100">
                  مدیریت و تخصیص مصنوعات به «{activeTray.name}»
                </h3>
              </div>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute right-3 top-2.5 text-slate-400" size={15} />
                <input
                  type="text"
                  placeholder="جستجو در مصنوعات انبار (نام، بارکد، عیار)..."
                  value={assignSearch}
                  onChange={e => setAssignSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-9 pl-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="border border-slate-800 rounded-xl overflow-hidden max-h-80 overflow-y-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead className="bg-slate-950 text-slate-400 text-[11px] sticky top-0">
                    <tr>
                      <th className="p-2.5 w-10 text-center">انتخاب</th>
                      <th className="p-2.5">نام مصنوع</th>
                      <th className="p-2.5 text-center">کد / بارکد</th>
                      <th className="p-2.5 text-center">وزن طلا</th>
                      <th className="p-2.5 text-center">سینی فعلی</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                    {products
                      .filter(p => p.status === 'available')
                      .filter(p =>
                        p.name.toLowerCase().includes(assignSearch.toLowerCase()) ||
                        (p.barcode && p.barcode.includes(assignSearch)) ||
                        (p.sku && p.sku.includes(assignSearch))
                      )
                      .map(p => {
                        const isChecked = selectedProductIdsToAssign.includes(p.id);
                        return (
                          <tr
                            key={p.id}
                            onClick={() => {
                              setSelectedProductIdsToAssign(prev =>
                                prev.includes(p.id) ? prev.filter(x => x !== p.id) : [...prev, p.id]
                              );
                            }}
                            className={`transition-colors cursor-pointer ${
                              isChecked ? 'bg-amber-500/10' : 'hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="p-2.5 text-center">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {}}
                                className="accent-amber-500 cursor-pointer"
                              />
                            </td>
                            <td className="p-2.5 font-bold text-slate-100">{p.name}</td>
                            <td className="p-2.5 text-center font-mono text-slate-400 text-[11px]">
                              {p.barcode || p.sku}
                            </td>
                            <td className="p-2.5 text-center font-mono text-amber-300 font-bold">
                              {(p.netGoldWeight || p.weight || 0).toFixed(3)}g
                            </td>
                            <td className="p-2.5 text-center text-[10px] text-slate-400">
                              {p.trayCode || p.location || '-'}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
                <span>تعداد انتخاب‌شده: <strong>{selectedProductIdsToAssign.length} قلم</strong></span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsAssignModalOpen(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    onClick={handleSaveAssignModal}
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition-all shadow-md cursor-pointer"
                  >
                    ذخیره تخصیص‌ها
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print Official Audit Sheet Modal */}
      {printingSession && (
        <TrayAuditPrintModal
          session={printingSession}
          tray={trays.find(t => t.id === printingSession.trayId)}
          productsInTray={activeTrayProducts}
          onClose={() => setPrintingSession(null)}
        />
      )}
    </div>
  );
};
