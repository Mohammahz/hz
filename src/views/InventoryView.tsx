import React, { useState, useRef, useMemo } from 'react';
import { 
  Boxes, Plus, Search, Filter, Trash2, Edit3, 
  QrCode, Scale, Tag, Sparkles, CheckCircle2, ShieldCheck, 
  X, Image as ImageIcon, Upload, Eye, AlertCircle, Copy,
  DollarSign, Gem, Coins, Flame, Layers, Award, Landmark, 
  RefreshCw, TrendingUp, Info, LayoutGrid, List, TableProperties,
  ArrowUpDown, ArrowUp, ArrowDown, CheckSquare, Square, Printer,
  MapPin, Check, SlidersHorizontal, EyeOff, FileSpreadsheet, ChevronDown
} from 'lucide-react';
import { Product, ProductCategory, GoldProductType } from '../types';
import { useCurrency } from '../utils/currencyHelper';
import { ShowcaseTrayAudit } from '../components/inventory/ShowcaseTrayAudit';
import { getStoredTrays } from '../services/storageService';

interface InventoryViewProps {
  products: Product[];
  onSaveProduct: (product: Product) => void;
  onSaveProductsBulk?: (products: Product[]) => void;
  onDeleteProduct: (id: string) => void;
  onOpenScaleForField: (callback: (w: number) => void) => void;
  onPrintTag?: (product: Product) => void;
  goldPrice18k?: number;
  operatorName?: string;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  onSaveProduct,
  onSaveProductsBulk,
  onDeleteProduct,
  onOpenScaleForField,
  onPrintTag,
  goldPrice18k = 45000000,
  operatorName = 'مدیریت طلافروشی',
}) => {
  const { formatCurrency, currencyLabel, currencySymbol } = useCurrency();

  // Sub-tab: 'products' (کاردکس و اقلام) | 'tray_audit' (سینی‌گردانی و تراز سریع ویترین)
  const [activeSubTab, setActiveSubTab] = useState<'products' | 'tray_audit'>('products');

  // Registered trays for tray assignment
  const registeredTrays = useMemo(() => getStoredTrays(), [products, activeSubTab]);

  // View mode: 'table' | 'grid' | 'compact'
  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'compact'>('table');
  const [showLocationColumn, setShowLocationColumn] = useState<boolean>(true);
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>('all');
  const [selectedDetailedCategory, setSelectedDetailedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('available');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedWeightRange, setSelectedWeightRange] = useState<string>('all');
  
  // Sorting
  const [sortBy, setSortBy] = useState<'date' | 'weight' | 'name' | 'makingFee' | 'purity'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Bulk Selection
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [bulkLocationModalOpen, setBulkLocationModalOpen] = useState<boolean>(false);
  const [newBulkLocation, setNewBulkLocation] = useState<string>('ویترین اصلی');
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState<boolean>(false);

  // Product Details Drawer / Modal
  const [selectedProductDetail, setSelectedProductDetail] = useState<Product | null>(null);

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [name, setName] = useState<string>('');
  const [category, setCategory] = useState<ProductCategory>('ring');
  const [goldType, setGoldType] = useState<GoldProductType>('manufactured');
  
  // Weight & Gold fields
  const [weight, setWeight] = useState<number>(3.500);
  const [stoneWeight, setStoneWeight] = useState<number>(0);
  const [purity, setPurity] = useState<number>(750);
  const [makingFee, setMakingFee] = useState<number>(12);
  const [makingFeeType, setMakingFeeType] = useState<'percent' | 'fixed_rial'>('percent');
  const [profitPercent, setProfitPercent] = useState<number>(7);
  const [taxPercent, setTaxPercent] = useState<number>(10);
  const [location, setLocation] = useState<string>('ویترین اصلی');

  // Melted Gold / Bullion / Assay fields
  const [assayCode, setAssayCode] = useState<string>('');
  const [laboratoryName, setLaboratoryName] = useState<string>('');
  const [brand, setBrand] = useState<string>('');
  const [serialNumber, setSerialNumber] = useState<string>('');

  // Currency specific fields
  const [currencyType, setCurrencyType] = useState<string>('USD');
  const [exchangeRate, setExchangeRate] = useState<number>(61850);
  const [currencyQuantity, setCurrencyQuantity] = useState<number>(1000);

  // Gemstone specific fields
  const [gemstoneType, setGemstoneType] = useState<string>('الماس تراش برلیانت');
  const [caratWeight, setCaratWeight] = useState<number>(1.00);
  const [stoneColor, setStoneColor] = useState<string>('F');
  const [stoneClarity, setStoneClarity] = useState<string>('VVS1');
  const [stoneCut, setStoneCut] = useState<string>('Round Brilliant');
  const [certificateNumber, setCertificateNumber] = useState<string>('');

  // Coin specific fields
  const [coinType, setCoinType] = useState<string>('سکه تمام بهار آزادی طرح جدید (امامی)');
  const [coinYear, setCoinYear] = useState<string>('۱۳۸۶ بانکی');
  const [coinQuantity, setCoinQuantity] = useState<number>(1);

  // Common quantity & Pricing
  const [quantity, setQuantity] = useState<number>(1);
  const [purchasePrice, setPurchasePrice] = useState<number>(0);
  const [salePrice, setSalePrice] = useState<number>(0);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [status, setStatus] = useState<'available' | 'sold' | 'reserved' | 'in_workshop'>('available');
  const [notes, setNotes] = useState<string>('');
  const [trayId, setTrayId] = useState<string>('');
  const [trayCode, setTrayCode] = useState<string>('');

  // Image Preview Modal
  const [previewImageModalUrl, setPreviewImageModalUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Extract unique locations from products
  const uniqueLocations = useMemo(() => {
    const locs = new Set<string>();
    products.forEach(p => {
      if (p.location && p.location.trim()) locs.add(p.location.trim());
    });
    return Array.from(locs);
  }, [products]);

  // Calculate overall inventory statistics
  const availableProducts = useMemo(() => products.filter(p => p.status === 'available'), [products]);
  const soldProducts = useMemo(() => products.filter(p => p.status === 'sold'), [products]);

  // Gold Total: only gold products (manufactured, melted, bullion, scrap)
  const totalGoldWeight750 = useMemo(() => {
    return availableProducts.reduce((sum, p) => {
      if (p.category === 'currency' || p.category === 'gemstone') return sum;
      if (p.category === 'silver') return sum;
      if (p.equivalent750Weight && p.equivalent750Weight > 0) return sum + p.equivalent750Weight;
      if (p.purity && p.purity !== 750 && p.weight) {
        return sum + ((p.weight * p.purity) / 750);
      }
      return sum + (p.netGoldWeight || p.weight || 0);
    }, 0);
  }, [availableProducts]);

  // Currency total
  const currencyTotals = useMemo(() => {
    const currItems = availableProducts.filter(p => p.category === 'currency');
    const usd = currItems.filter(p => p.currencyType === 'USD' || p.name.includes('دلار')).reduce((s, p) => s + (p.quantity || 0), 0);
    const eur = currItems.filter(p => p.currencyType === 'EUR' || p.name.includes('یورو')).reduce((s, p) => s + (p.quantity || 0), 0);
    const aed = currItems.filter(p => p.currencyType === 'AED' || p.name.includes('درهم')).reduce((s, p) => s + (p.quantity || 0), 0);
    const totalRialValue = currItems.reduce((s, p) => s + (p.purchasePrice || ((p.quantity || 0) * (p.exchangeRate || 0))), 0);
    return { count: currItems.length, usd, eur, aed, totalRialValue };
  }, [availableProducts]);

  // Coins & Bullion count
  const coinAndBullionCount = useMemo(() => {
    return availableProducts.filter(p => p.category === 'coin' || p.category === 'bullion').reduce((s, p) => s + (p.quantity || 1), 0);
  }, [availableProducts]);

  // Gemstones carats
  const gemstoneTotalCarats = useMemo(() => {
    return availableProducts.reduce((sum, p) => {
      if (p.stoneDetails?.caratWeight) return sum + p.stoneDetails.caratWeight;
      return sum;
    }, 0);
  }, [availableProducts]);

  // Subcategory Counts for precise item filtering
  const subCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: products.length,
      ring: 0,
      earring: 0,
      necklace: 0,
      bracelet: 0,
      bangle: 0,
      pendant: 0,
      set: 0,
      jewelry: 0,
      melted_gold: 0,
      bullion: 0,
      coin: 0,
      silver: 0,
      currency: 0,
      gemstone: 0,
      scrap: 0,
    };
    products.forEach(p => {
      if (p.goldType === 'scrap' || p.category === 'miscellaneous') {
        counts.scrap = (counts.scrap || 0) + 1;
      } else if (p.category === 'melted_gold' || p.goldType === 'melted') {
        counts.melted_gold = (counts.melted_gold || 0) + 1;
      } else if (p.category === 'bullion' || p.goldType === 'bullion') {
        counts.bullion = (counts.bullion || 0) + 1;
      } else if (p.category === 'coin' || p.goldType === 'coin') {
        counts.coin = (counts.coin || 0) + 1;
      } else if (p.category === 'silver' || p.goldType === 'silver') {
        counts.silver = (counts.silver || 0) + 1;
      } else if (p.category === 'currency' || p.goldType === 'currency') {
        counts.currency = (counts.currency || 0) + 1;
      } else if (p.category === 'gemstone' || p.goldType === 'gemstone') {
        counts.gemstone = (counts.gemstone || 0) + 1;
      } else if (counts[p.category] !== undefined) {
        counts[p.category] += 1;
      }
    });
    return counts;
  }, [products]);

  // Open Create Modal
  const openCreateModal = (defaultCat?: ProductCategory) => {
    setEditingProduct(null);
    const initialCat = defaultCat || 'ring';
    setCategory(initialCat);

    if (initialCat === 'currency') {
      setName('اسکناس ۱۰۰ دلاری آمریکا');
      setGoldType('currency');
      setCurrencyType('USD');
      setExchangeRate(61850);
      setCurrencyQuantity(1000);
      setWeight(0);
      setStoneWeight(0);
      setPurity(0);
      setLocation('گاوصندوق ارزی و اسناد');
    } else if (initialCat === 'melted_gold') {
      setName('طلای آب‌شده انگ دار');
      setGoldType('melted');
      setWeight(50.000);
      setStoneWeight(0);
      setPurity(750);
      setAssayCode('');
      setLaboratoryName('آزمایشگاه ری‌گیری تهران');
      setLocation('گاوصندوق آب‌شده');
    } else if (initialCat === 'gemstone') {
      setName('تک تخمه برلیان پاک');
      setGoldType('gemstone');
      setGemstoneType('الماس تراش برلیانت');
      setCaratWeight(1.50);
      setStoneColor('F');
      setStoneClarity('VVS1');
      setCertificateNumber('');
      setWeight(0.300);
      setStoneWeight(0.300);
      setLocation('خزانه سنگ و گوهر');
    } else if (initialCat === 'bullion') {
      setName('شمش طلا ۲۴ عیار');
      setGoldType('bullion');
      setWeight(100.000);
      setPurity(999.9);
      setBrand('پارس');
      setSerialNumber('');
      setLocation('گاوصندوق مرکزی');
    } else if (initialCat === 'coin') {
      setName('سکه تمام بهار آزادی طرح جدید (امامی)');
      setGoldType('coin');
      setCoinType('سکه تمام بهار آزادی طرح جدید (امامی)');
      setCoinYear('۱۳۸۶ بانکی');
      setCoinQuantity(1);
      setWeight(8.133);
      setPurity(900);
      setLocation('کشو سکه و نقدینگی');
    } else if (initialCat === 'silver') {
      setName('دستبند نقره ایتالیایی ۹۲۵');
      setGoldType('silver');
      setWeight(25.000);
      setPurity(925);
      setLocation('ویترین نقره‌جات');
    } else {
      setName('');
      setGoldType('manufactured');
      setWeight(3.500);
      setStoneWeight(0);
      setPurity(750);
      setMakingFee(12);
      setMakingFeeType('percent');
      setProfitPercent(7);
      setTaxPercent(10);
      setLocation('ویترین اصلی');
    }

    setAssayCode('');
    setQuantity(1);
    setImageUrl('');
    setStatus('available');
    setNotes('');
    setTrayId('');
    setTrayCode('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setCategory(p.category);
    setGoldType(p.goldType);
    setWeight(p.weight || 0);
    setStoneWeight(p.stoneWeight || 0);
    setPurity(p.purity || (p.category === 'silver' ? 925 : p.category === 'bullion' ? 999.9 : 750));
    setMakingFee(p.makingFee || 0);
    setMakingFeeType(p.makingFeeType || 'percent');
    setProfitPercent(p.profitPercent || 7);
    setTaxPercent(p.taxPercent || 10);
    setLocation(p.location || 'ویترین اصلی');
    setTrayId(p.trayId || '');
    setTrayCode(p.trayCode || '');

    // Specific fields
    setAssayCode(p.assayCode || '');
    setLaboratoryName(p.laboratoryName || '');
    setBrand(p.brand || '');
    setSerialNumber(p.serialNumber || '');
    setCurrencyType(p.currencyType || 'USD');
    setExchangeRate(p.exchangeRate || 61850);
    setCurrencyQuantity(p.quantity || 1000);
    
    if (p.stoneDetails) {
      setGemstoneType(p.stoneDetails.stoneType || 'الماس تراش برلیانت');
      setCaratWeight(p.stoneDetails.caratWeight || 1.00);
      setStoneColor(p.stoneDetails.stoneColor || 'F');
      setStoneClarity(p.stoneDetails.clarity || 'VVS1');
      setStoneCut(p.stoneDetails.cut || 'Round Brilliant');
      setCertificateNumber(p.stoneDetails.certificateNumber || '');
    } else {
      setCaratWeight(0);
      setCertificateNumber('');
    }

    setCoinType(p.coinType || p.name);
    setCoinYear(p.coinYear || '۱۳۸۶ بانکی');
    setCoinQuantity(p.quantity || 1);

    setQuantity(p.quantity || 1);
    setPurchasePrice(p.purchasePrice || 0);
    setSalePrice(p.salePrice || 0);
    setImageUrl(p.imageUrl || '');
    setStatus(p.status);
    setIsModalOpen(true);
  };

  // Handle Photo Upload
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      alert('حجم عکس انتخابی نباید بیشتر از ۳ مگابایت باشد.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64 = uploadEvent.target?.result as string;
      if (base64) {
        setImageUrl(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const isCurr = category === 'currency';
    const isGem = category === 'gemstone';
    const isCoin = category === 'coin';
    const isMelt = category === 'melted_gold';
    const isBull = category === 'bullion';

    // Calculate net weights & equivalent
    let finalWeight = weight;
    let finalNetGoldWeight = Math.max(0, weight - stoneWeight);
    let finalEquiv750 = 0;

    if (isCurr) {
      finalWeight = 0;
      finalNetGoldWeight = 0;
      finalEquiv750 = 0;
    } else if (isGem) {
      finalWeight = caratWeight ? caratWeight * 0.2 : 0;
      finalNetGoldWeight = 0;
      finalEquiv750 = 0;
    } else if (isMelt) {
      finalEquiv750 = purity ? (weight * purity) / 750 : weight;
      finalNetGoldWeight = finalEquiv750;
    } else if (isBull) {
      finalEquiv750 = purity ? (weight * purity) / 750 : (weight * 999.9) / 750;
      finalNetGoldWeight = finalEquiv750;
    } else if (isCoin) {
      finalWeight = weight > 0 ? weight : (coinQuantity * 8.133);
      finalEquiv750 = (finalWeight * (purity || 900)) / 750;
      finalNetGoldWeight = finalEquiv750;
    }

    const now = new Date().toLocaleDateString('fa-IR');
    const timestamp = Date.now();

    // If Editing an existing product
    if (editingProduct) {
      const updatedProduct: Product = {
        ...editingProduct,
        name: name.trim(),
        category,
        goldType,
        weight: finalWeight,
        stoneWeight: isGem ? finalWeight : stoneWeight,
        netGoldWeight: finalNetGoldWeight,
        purity: (isCurr || isGem) ? undefined : purity,
        equivalent750Weight: finalEquiv750,
        quantity: isCurr ? currencyQuantity : isCoin ? coinQuantity : quantity,
        unit: isCurr ? (currencyType || 'واحد') : isGem ? 'قیراط' : isCoin ? 'قطعه' : 'گرم',
        currencyType: isCurr ? currencyType : undefined,
        exchangeRate: isCurr ? exchangeRate : undefined,
        stoneDetails: isGem ? {
          stoneType: gemstoneType,
          caratWeight,
          stoneColor,
          clarity: stoneClarity,
          cut: stoneCut,
          certificateNumber: certificateNumber.trim() || undefined,
        } : undefined,
        assayCode: isMelt ? (assayCode.trim() || undefined) : undefined,
        laboratoryName: isMelt ? (laboratoryName.trim() || undefined) : undefined,
        brand: isBull ? (brand.trim() || undefined) : undefined,
        serialNumber: (isBull || isCurr) ? (serialNumber.trim() || undefined) : undefined,
        coinType: isCoin ? coinType : undefined,
        coinYear: isCoin ? coinYear : undefined,
        makingFee,
        makingFeeType,
        profitPercent,
        taxPercent,
        location: location.trim(),
        trayId: trayId || undefined,
        trayCode: trayCode || undefined,
        imageUrl: imageUrl.trim() || undefined,
        status,
        updatedAt: now,
      };
      onSaveProduct(updatedProduct);
      setIsModalOpen(false);
      return;
    }

    // Creating new product(s)
    const qty = quantity || 1;
    if (qty === 1 || isCurr || isCoin) {
      const newBarcode = `62601${timestamp.toString().slice(-5)}`;
      const newSku = `GLD-${timestamp.toString().slice(-4)}`;

      const newProduct: Product = {
        id: `prod-${timestamp}`,
        sku: newSku,
        barcode: newBarcode,
        name: name.trim(),
        category,
        goldType,
        weight: finalWeight,
        stoneWeight: isGem ? finalWeight : stoneWeight,
        netGoldWeight: finalNetGoldWeight,
        purity: (isCurr || isGem) ? undefined : purity,
        equivalent750Weight: finalEquiv750,
        quantity: isCurr ? currencyQuantity : isCoin ? coinQuantity : 1,
        unit: isCurr ? (currencyType || 'واحد') : isGem ? 'قیراط' : isCoin ? 'قطعه' : 'گرم',
        currencyType: isCurr ? currencyType : undefined,
        exchangeRate: isCurr ? exchangeRate : undefined,
        stoneDetails: isGem ? {
          stoneType: gemstoneType,
          caratWeight,
          stoneColor,
          clarity: stoneClarity,
          cut: stoneCut,
          certificateNumber: certificateNumber.trim() || undefined,
        } : undefined,
        assayCode: isMelt ? (assayCode.trim() || undefined) : undefined,
        laboratoryName: isMelt ? (laboratoryName.trim() || undefined) : undefined,
        brand: isBull ? (brand.trim() || undefined) : undefined,
        serialNumber: (isBull || isCurr) ? (serialNumber.trim() || undefined) : undefined,
        coinType: isCoin ? coinType : undefined,
        coinYear: isCoin ? coinYear : undefined,
        makingFee,
        makingFeeType,
        profitPercent,
        taxPercent,
        purchasePrice: 0,
        salePrice: 0,
        status: 'available',
        location: location.trim(),
        trayId: trayId || undefined,
        trayCode: trayCode || undefined,
        imageUrl: imageUrl.trim() || undefined,
        createdAt: now,
        updatedAt: now,
      };
      onSaveProduct(newProduct);
    } else {
      // Multiple items
      const createdItems: Product[] = [];
      for (let i = 1; i <= qty; i++) {
        const itemBarcode = `62601${timestamp.toString().slice(-3)}${i.toString().padStart(2, '0')}`;
        createdItems.push({
          id: `prod-${timestamp}-${i}`,
          sku: `GLD-${timestamp.toString().slice(-4)}-${i}`,
          barcode: itemBarcode,
          name: `${name.trim()} (قلم شماره ${i})`,
          category,
          goldType,
          weight: finalWeight,
          stoneWeight,
          netGoldWeight: finalNetGoldWeight,
          purity: (isCurr || isGem) ? undefined : purity,
          equivalent750Weight: finalEquiv750,
          quantity: 1,
          unit: 'گرم',
          makingFee,
          makingFeeType,
          profitPercent,
          taxPercent,
          purchasePrice: 0,
          salePrice: 0,
          status: 'available',
          location: location.trim(),
          trayId: trayId || undefined,
          trayCode: trayCode || undefined,
          imageUrl: imageUrl.trim() || undefined,
          createdAt: now,
          updatedAt: now,
        });
      }

      if (onSaveProductsBulk) {
        onSaveProductsBulk(createdItems);
      } else {
        createdItems.forEach(item => onSaveProduct(item));
      }
    }

    setIsModalOpen(false);
  };

  // Filter & Sort products
  const filteredAndSortedProducts = useMemo(() => {
    let result = products.filter((p) => {
      if (!p) return false;
      const q = searchQuery.trim().toLowerCase();
      const pName = (p.name || '').toLowerCase();
      const pSku = (p.sku || '').toLowerCase();
      const pBarcode = (p.barcode || '').toLowerCase();
      const pLoc = (p.location || '').toLowerCase();
      const pAssay = (p.assayCode || '').toLowerCase();
      const pBrand = (p.brand || '').toLowerCase();
      const pCurr = (p.currencyType || '').toLowerCase();
      const pSerial = (p.serialNumber || '').toLowerCase();

      const matchesSearch = 
        !q ||
        pName.includes(q) || 
        pSku.includes(q) || 
        pBarcode.includes(q) ||
        pLoc.includes(q) ||
        pAssay.includes(q) ||
        pBrand.includes(q) ||
        pCurr.includes(q) ||
        pSerial.includes(q);

      let matchesCategory = true;
      if (selectedCategoryTab === 'all') {
        matchesCategory = true;
      } else if (selectedCategoryTab === 'manufactured') {
        matchesCategory = ['ring', 'necklace', 'bracelet', 'bangle', 'earring', 'pendant', 'set', 'jewelry'].includes(p.category) && p.goldType !== 'scrap';
      } else if (selectedCategoryTab === 'melted') {
        matchesCategory = p.category === 'melted_gold' || p.goldType === 'melted';
      } else if (selectedCategoryTab === 'currency') {
        matchesCategory = p.category === 'currency' || p.goldType === 'currency';
      } else if (selectedCategoryTab === 'gemstone') {
        matchesCategory = p.category === 'gemstone' || p.goldType === 'gemstone';
      } else if (selectedCategoryTab === 'bullion') {
        matchesCategory = p.category === 'bullion' || p.goldType === 'bullion';
      } else if (selectedCategoryTab === 'coin') {
        matchesCategory = p.category === 'coin' || p.goldType === 'coin';
      } else if (selectedCategoryTab === 'silver') {
        matchesCategory = p.category === 'silver' || p.goldType === 'silver';
      } else if (selectedCategoryTab === 'scrap') {
        matchesCategory = p.goldType === 'scrap' || p.category === 'miscellaneous';
      }

      let matchesDetailedCategory = true;
      if (selectedDetailedCategory !== 'all') {
        if (selectedDetailedCategory === 'scrap') {
          matchesDetailedCategory = p.goldType === 'scrap' || p.category === 'miscellaneous';
        } else if (selectedDetailedCategory === 'melted_gold') {
          matchesDetailedCategory = p.category === 'melted_gold' || p.goldType === 'melted';
        } else if (selectedDetailedCategory === 'bullion') {
          matchesDetailedCategory = p.category === 'bullion' || p.goldType === 'bullion';
        } else if (selectedDetailedCategory === 'coin') {
          matchesDetailedCategory = p.category === 'coin' || p.goldType === 'coin';
        } else if (selectedDetailedCategory === 'silver') {
          matchesDetailedCategory = p.category === 'silver' || p.goldType === 'silver';
        } else if (selectedDetailedCategory === 'currency') {
          matchesDetailedCategory = p.category === 'currency' || p.goldType === 'currency';
        } else if (selectedDetailedCategory === 'gemstone') {
          matchesDetailedCategory = p.category === 'gemstone' || p.goldType === 'gemstone';
        } else {
          matchesDetailedCategory = p.category === selectedDetailedCategory;
        }
      }

      const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;
      const matchesLocation = selectedLocation === 'all' || p.location === selectedLocation;

      let matchesWeight = true;
      const w = p.weight || 0;
      if (selectedWeightRange === 'under_3') matchesWeight = w > 0 && w < 3;
      else if (selectedWeightRange === '3_to_10') matchesWeight = w >= 3 && w <= 10;
      else if (selectedWeightRange === '10_to_50') matchesWeight = w > 10 && w <= 50;
      else if (selectedWeightRange === 'above_50') matchesWeight = w > 50;

      return matchesSearch && matchesCategory && matchesDetailedCategory && matchesStatus && matchesLocation && matchesWeight;
    });

    // Sorting
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'weight') {
        comparison = (a.weight || 0) - (b.weight || 0);
      } else if (sortBy === 'makingFee') {
        comparison = (a.makingFee || 0) - (b.makingFee || 0);
      } else if (sortBy === 'purity') {
        comparison = (a.purity || 750) - (b.purity || 750);
      } else if (sortBy === 'name') {
        comparison = (a.name || '').localeCompare(b.name || '', 'fa');
      } else {
        // Date / Registration time
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        comparison = timeA - timeB;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [products, searchQuery, selectedCategoryTab, selectedDetailedCategory, selectedStatus, selectedLocation, selectedWeightRange, sortBy, sortOrder]);


  // Filtered statistics summary
  const filteredStats = useMemo(() => {
    const count = filteredAndSortedProducts.length;
    const totalWeight = filteredAndSortedProducts.reduce((sum, p) => sum + (p.weight || 0), 0);
    const totalGold750 = filteredAndSortedProducts.reduce((sum, p) => {
      if (p.category === 'currency' || p.category === 'gemstone') return sum;
      return sum + (p.equivalent750Weight || p.netGoldWeight || p.weight || 0);
    }, 0);
    const avgMakingFee = count > 0 
      ? filteredAndSortedProducts.reduce((sum, p) => sum + (p.makingFee || 0), 0) / count 
      : 0;

    return { count, totalWeight, totalGold750, avgMakingFee };
  }, [filteredAndSortedProducts]);

  // Bulk Selection Handlers
  const handleToggleSelectAll = () => {
    if (selectedProductIds.length === filteredAndSortedProducts.length) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(filteredAndSortedProducts.map(p => p.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedProductIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (selectedProductIds.length === 0) return;
    setShowBulkDeleteConfirm(true);
  };

  const handleConfirmBulkDelete = () => {
    selectedProductIds.forEach(id => onDeleteProduct(id));
    setSelectedProductIds([]);
    setShowBulkDeleteConfirm(false);
  };

  const handleBulkApplyLocation = () => {
    if (selectedProductIds.length === 0 || !newBulkLocation.trim()) return;
    selectedProductIds.forEach(id => {
      const p = products.find(prod => prod.id === id);
      if (p) {
        onSaveProduct({ ...p, location: newBulkLocation.trim() });
      }
    });
    setBulkLocationModalOpen(false);
    setSelectedProductIds([]);
  };

  // Toggle sort order or field
  const handleSortClick = (field: 'date' | 'weight' | 'name' | 'makingFee' | 'purity') => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Boxes className="text-amber-400" size={20} />
            <span>انبارداری و مدیریت ویترین</span>
          </h2>

          {/* Sub-tab Switcher: Products vs Tray Audit */}
          <div className="flex p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveSubTab('products')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'products'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid size={14} />
              <span>فهرست و کاردکس کالاها</span>
            </button>
            <button
              onClick={() => setActiveSubTab('tray_audit')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'tray_audit'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Scale size={14} className={activeSubTab === 'tray_audit' ? 'text-slate-950' : 'text-amber-400'} />
              <span>سینی‌گردانی و انبارگردانی سریع ویترین</span>
              <span className="px-1.5 py-0.2 bg-amber-400/20 text-amber-300 rounded text-[10px] font-mono">جدید</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveSubTab(activeSubTab === 'products' ? 'tray_audit' : 'products')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              activeSubTab === 'tray_audit'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-500/30'
            }`}
          >
            <Scale size={16} />
            <span>{activeSubTab === 'tray_audit' ? 'مشاهده کاردکس اقلام' : 'سینی‌گردانی سریع ویترین'}</span>
          </button>

          <button
            onClick={() => openCreateModal('ring')}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95 cursor-pointer"
          >
            <Plus size={16} />
            <span>افزودن مصنوع طلا</span>
          </button>

          <button
            onClick={() => openCreateModal('currency')}
            className="flex items-center gap-1.5 px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
          >
            <DollarSign size={15} />
            <span>ثبت ارز</span>
          </button>

          <button
            onClick={() => openCreateModal('melted_gold')}
            className="flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
          >
            <Flame size={15} />
            <span>طلای آب‌شده</span>
          </button>
        </div>
      </div>

      {activeSubTab === 'tray_audit' ? (
        <ShowcaseTrayAudit
          products={products}
          onUpdateProduct={onSaveProduct}
          goldPrice18k={goldPrice18k}
          operatorName={operatorName}
          onOpenScaleForField={onOpenScaleForField}
        />
      ) : (
        <>
      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Gold Weight 18k */}
        <div className="bg-slate-900/90 border border-amber-500/30 p-4 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-[11px] text-amber-300/90 font-bold block flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-400" />
              <span>موجودی طلای ۱۸ عیار خالص</span>
            </span>
            <div className="text-xl font-black text-amber-300 font-mono">
              {totalGoldWeight750.toFixed(3)} <span className="text-xs font-normal text-slate-400">گرم</span>
            </div>
            <span className="text-[10px] text-slate-400 block">
              مصنوعات ویترین، آب‌شده و شمش معادل ۷۵۰
            </span>
          </div>
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
            <Scale size={22} />
          </div>
        </div>

        {/* Card 2: Currency Vault */}
        <div className="bg-slate-900/90 border border-emerald-500/30 p-4 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-[11px] text-emerald-400 font-bold block flex items-center gap-1.5">
              <DollarSign size={14} className="text-emerald-400" />
              <span>موجودی خزانه ارزی (اسکناس)</span>
            </span>
            <div className="text-lg font-black text-emerald-300 font-mono">
              {currencyTotals.usd > 0 && <span>${currencyTotals.usd.toLocaleString()} </span>}
              {currencyTotals.aed > 0 && <span className="text-xs text-emerald-400 mr-1">({currencyTotals.aed.toLocaleString()} AED)</span>}
              {currencyTotals.usd === 0 && currencyTotals.aed === 0 && <span>۰ دلار</span>}
            </div>
            <span className="text-[10px] text-slate-400 block">
              ارزش برآوردی: <span className="font-mono text-emerald-400 font-bold">{formatCurrency(currencyTotals.totalRialValue)} {currencyLabel}</span>
            </span>
          </div>
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
            <Landmark size={22} />
          </div>
        </div>

        {/* Card 3: Coins & Bullion */}
        <div className="bg-slate-900/90 border border-indigo-500/30 p-4 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-[11px] text-indigo-300 font-bold block flex items-center gap-1.5">
              <Coins size={14} className="text-indigo-400" />
              <span>مسکوکات بانکی و شمش</span>
            </span>
            <div className="text-xl font-black text-indigo-200 font-mono">
              {coinAndBullionCount} <span className="text-xs font-normal text-slate-400">قطعه و قالب</span>
            </div>
            <span className="text-[10px] text-slate-400 block">
              سکه بهار آزادی، امامی و شمش‌های پلمپ
            </span>
          </div>
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
            <Award size={22} />
          </div>
        </div>

        {/* Card 4: Gemstones */}
        <div className="bg-slate-900/90 border border-cyan-500/30 p-4 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-[11px] text-cyan-300 font-bold block flex items-center gap-1.5">
              <Gem size={14} className="text-cyan-400" />
              <span>گنجینه سنگ‌ها و گوهرها</span>
            </span>
            <div className="text-xl font-black text-cyan-200 font-mono">
              {gemstoneTotalCarats.toFixed(2)} <span className="text-xs font-normal text-slate-400">قیراط (ct)</span>
            </div>
            <span className="text-[10px] text-slate-400 block">
              برلیان، الماس پاک و سنگ‌های شناسنامه‌دار
            </span>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-xl">
            <Gem size={22} />
          </div>
        </div>
      </div>

      {/* 9 Category Grid Navigation (No horizontal scrollbar, matching Purchases / Melted Gold style) */}
      <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-2xl shadow-sm space-y-2">
        <div className="flex items-center justify-between px-2 py-0.5">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <Layers size={15} className="text-amber-400" />
            <span>دسته‌بندی و فیلتر اقلام انبار:</span>
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            مجموع موجودی: {products.length} قلم
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-1.5">
          {[
            { id: 'all', label: 'همه اقلام', icon: Boxes, count: products.length },
            { id: 'manufactured', label: 'طلای ساخته‌شده', icon: Sparkles, count: products.filter(p => ['ring', 'necklace', 'bracelet', 'bangle', 'earring', 'pendant', 'set', 'jewelry'].includes(p.category) && p.goldType !== 'scrap').length },
            { id: 'melted', label: 'طلای آب‌شده', icon: Flame, count: products.filter(p => p.category === 'melted_gold' || p.goldType === 'melted').length },
            { id: 'currency', label: 'ارز و اسکناس', icon: DollarSign, count: products.filter(p => p.category === 'currency' || p.goldType === 'currency').length },
            { id: 'gemstone', label: 'سنگ و جواهر', icon: Gem, count: products.filter(p => p.category === 'gemstone' || p.goldType === 'gemstone').length },
            { id: 'bullion', label: 'شمش طلا', icon: ShieldCheck, count: products.filter(p => p.category === 'bullion' || p.goldType === 'bullion').length },
            { id: 'coin', label: 'سکه و مسکوکات', icon: Coins, count: products.filter(p => p.category === 'coin' || p.goldType === 'coin').length },
            { id: 'silver', label: 'نقره‌جات', icon: Tag, count: products.filter(p => p.category === 'silver' || p.goldType === 'silver').length },
            { id: 'scrap', label: 'طلای کهنه / متفرقه', icon: RefreshCw, count: products.filter(p => p.goldType === 'scrap').length },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = selectedCategoryTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setSelectedCategoryTab(tab.id);
                  if (tab.id !== 'all' && tab.id !== 'manufactured') {
                    setSelectedDetailedCategory('all');
                  }
                }}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer relative ${
                  isActive
                    ? 'bg-gradient-to-b from-amber-500/25 to-amber-600/15 border-amber-500/60 text-amber-300 shadow-sm scale-102'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-amber-400 mb-1' : 'text-slate-500 mb-1'} />
                <span className="text-[11px] text-center leading-tight line-clamp-1 mb-1">{tab.label}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none font-bold ${
                  isActive 
                    ? 'bg-amber-500/30 text-amber-300 border border-amber-500/40' 
                    : 'bg-slate-800/90 text-slate-400 border border-slate-700/60'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subcategories Filter Chips for Jewelry & Manufactured Items */}
        {(selectedCategoryTab === 'all' || selectedCategoryTab === 'manufactured') && (
          <div className="pt-2 border-t border-slate-800/80">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none flex-wrap">
              <span className="text-[11px] text-slate-400 font-bold shrink-0 ml-1">
                فیلتر سریع مدل طلا:
              </span>
              {[
                { id: 'all', label: 'همه مدل‌ها', count: products.filter(p => ['ring', 'necklace', 'bracelet', 'bangle', 'earring', 'pendant', 'set', 'jewelry'].includes(p.category) && p.goldType !== 'scrap').length },
                { id: 'earring', label: 'گوشواره', count: subCategoryCounts.earring || 0 },
                { id: 'ring', label: 'انگشتر', count: subCategoryCounts.ring || 0 },
                { id: 'necklace', label: 'گردنبند', count: subCategoryCounts.necklace || 0 },
                { id: 'bracelet', label: 'دستبند', count: subCategoryCounts.bracelet || 0 },
                { id: 'bangle', label: 'النگو', count: subCategoryCounts.bangle || 0 },
                { id: 'pendant', label: 'مدال و آویز', count: subCategoryCounts.pendant || 0 },
                { id: 'set', label: 'سرویس و نیم‌ست', count: subCategoryCounts.set || 0 },
                { id: 'jewelry', label: 'جواهرات نگین‌دار', count: subCategoryCounts.jewelry || 0 },
              ].map(sub => {
                const isSubActive = selectedDetailedCategory === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => {
                      setSelectedDetailedCategory(sub.id);
                      if (sub.id !== 'all' && selectedCategoryTab !== 'all' && selectedCategoryTab !== 'manufactured') {
                        setSelectedCategoryTab('manufactured');
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 border ${
                      isSubActive
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-black shadow-sm'
                        : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <span>{sub.label}</span>
                    <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono leading-none ${
                      isSubActive ? 'bg-slate-950/20 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {sub.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Prominent Search Bar (Always Large & Responsive on Mobile, Tablet, and Desktop) */}
      <div className="bg-slate-900 border-2 border-slate-800 focus-within:border-amber-500/80 p-3 sm:p-4 rounded-2xl shadow-xl transition-all space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs sm:text-sm font-bold text-amber-400 flex items-center gap-2">
            <Search size={18} className="text-amber-400 shrink-0" />
            <span>جستجوی هوشمند در انبار طلا و جواهر:</span>
          </label>

          {/* Quick Result Counter */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono shrink-0">
            <span className="text-slate-400 font-sans hidden sm:inline">تعداد نتایج:</span>
            <span className="font-bold text-amber-300">
              {filteredAndSortedProducts.length.toLocaleString('fa-IR')}
            </span>
            <span className="text-slate-400 font-sans">کالا</span>
          </div>
        </div>

        {/* Large Main Search Input */}
        <div className="relative w-full">
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none flex items-center text-amber-400">
            <Search size={22} className="text-amber-400" />
          </div>

          <input
            type="text"
            placeholder="جستجو با نام کالا، بارکد، کد انگ، سرتیفیکیت سنگ، سریال شمش، محل نگهداری..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[54px] h-14 bg-slate-950 border-2 border-slate-700 hover:border-slate-600 focus:border-amber-400 text-sm sm:text-base text-slate-100 font-bold rounded-xl pr-12 pl-24 focus:outline-none focus:ring-4 focus:ring-amber-500/20 placeholder:text-slate-500 shadow-inner transition-all block"
          />

          {/* Clear Search & Action Button */}
          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-slate-700 shadow-sm"
                title="پاک کردن متن جستجو"
              >
                <X size={15} />
                <span className="hidden sm:inline">پاک کردن</span>
              </button>
            ) : (
              <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-500 font-mono bg-slate-900/80 px-2 py-1 rounded-md border border-slate-800">
                <QrCode size={14} className="text-amber-400/80" />
                <span>بارکدخوان / متن</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Filter Status Indicator when Searching */}
        {searchQuery.trim() && (
          <div className="flex items-center justify-between text-xs px-2 pt-1 text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>درحال فیلتر با عبارت: <strong className="text-amber-300">«{searchQuery}»</strong></span>
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs text-rose-400 hover:text-rose-300 underline cursor-pointer"
            >
              حذف فیلتر جستجو
            </button>
          </div>
        )}
      </div>

      {/* Advanced Filter Toolbar & View Switcher */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-3">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          {/* Quick Filters */}
          <div className="flex items-center gap-2 w-full flex-wrap">
            {/* Detailed Category Filter Dropdown */}
            <select
              value={selectedDetailedCategory}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedDetailedCategory(val);
                if (['ring', 'earring', 'necklace', 'bracelet', 'bangle', 'pendant', 'set', 'jewelry'].includes(val)) {
                  if (selectedCategoryTab !== 'all' && selectedCategoryTab !== 'manufactured') {
                    setSelectedCategoryTab('manufactured');
                  }
                } else if (val === 'melted_gold') {
                  setSelectedCategoryTab('melted');
                } else if (val === 'bullion') {
                  setSelectedCategoryTab('bullion');
                } else if (val === 'coin') {
                  setSelectedCategoryTab('coin');
                } else if (val === 'silver') {
                  setSelectedCategoryTab('silver');
                } else if (val === 'currency') {
                  setSelectedCategoryTab('currency');
                } else if (val === 'gemstone') {
                  setSelectedCategoryTab('gemstone');
                } else if (val === 'scrap') {
                  setSelectedCategoryTab('scrap');
                }
              }}
              className="bg-slate-950 border border-slate-700 text-xs text-amber-300 font-bold rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
            >
              <option value="all">همه مدل‌ها و دسته‌ها ({products.length})</option>
              <optgroup label="مدل‌های طلا و مصنوعات">
                <option value="earring">گوشواره ({subCategoryCounts.earring || 0})</option>
                <option value="ring">انگشتر ({subCategoryCounts.ring || 0})</option>
                <option value="necklace">گردنبند ({subCategoryCounts.necklace || 0})</option>
                <option value="bracelet">دستبند ({subCategoryCounts.bracelet || 0})</option>
                <option value="bangle">النگو ({subCategoryCounts.bangle || 0})</option>
                <option value="pendant">مدال و آویز ({subCategoryCounts.pendant || 0})</option>
                <option value="set">سرویس و نیم‌ست ({subCategoryCounts.set || 0})</option>
                <option value="jewelry">جواهرات نگین‌دار ({subCategoryCounts.jewelry || 0})</option>
              </optgroup>
              <optgroup label="سایر اقلام انبار">
                <option value="melted_gold">طلای آب‌شده ({subCategoryCounts.melted_gold || 0})</option>
                <option value="bullion">شمش طلا ({subCategoryCounts.bullion || 0})</option>
                <option value="coin">سکه و مسکوکات ({subCategoryCounts.coin || 0})</option>
                <option value="silver">نقره‌جات ({subCategoryCounts.silver || 0})</option>
                <option value="currency">ارز و اسکناس ({subCategoryCounts.currency || 0})</option>
                <option value="gemstone">سنگ و گوهر ({subCategoryCounts.gemstone || 0})</option>
                <option value="scrap">طلای کهنه / متفرقه ({subCategoryCounts.scrap || 0})</option>
              </optgroup>
            </select>

            {/* Status filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
            >
              <option value="all">همه وضعیت‌ها</option>
              <option value="available">موجود ({availableProducts.length})</option>
              <option value="sold">ناموجود / فروخته‌شده ({soldProducts.length})</option>
              <option value="in_workshop">نزد کارگاه</option>
              <option value="reserved">رزرو مشتری</option>
            </select>

            {/* Location filter */}
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
            >
              <option value="all">همه محل‌ها</option>
              {uniqueLocations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>

            {/* Weight range filter */}
            <select
              value={selectedWeightRange}
              onChange={(e) => setSelectedWeightRange(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
            >
              <option value="all">همه اوزان</option>
              <option value="under_3">سبک (زیر ۳ گرم)</option>
              <option value="3_to_10">متوسط (۳ تا ۱۰ گرم)</option>
              <option value="10_to_50">سنگین (۱۰ تا ۵۰ گرم)</option>
              <option value="above_50">شمش و آب‌شده (بالای ۵۰ گرم)</option>
            </select>

            {/* Display & Sorting Filter: Date, Name, Weight, Making Fee */}
            <div className="flex items-center bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1 gap-1.5 shadow-sm">
              <SlidersHorizontal size={13} className="text-amber-400 shrink-0" />
              <span className="text-[11px] text-slate-400 font-medium shrink-0">نمایش بر اساس:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'name' | 'weight' | 'makingFee' | 'purity')}
                className="bg-transparent text-xs text-amber-300 font-bold focus:outline-none cursor-pointer py-1"
              >
                <option value="date" className="bg-slate-900 text-slate-200">تاریخ ثبت (جدید/قدیم)</option>
                <option value="name" className="bg-slate-900 text-slate-200">نام کالا (الفبا)</option>
                <option value="weight" className="bg-slate-900 text-slate-200">وزن کالا (گرم)</option>
                <option value="makingFee" className="bg-slate-900 text-slate-200">اجرت ساخت (درصد/مبلغ)</option>
                <option value="purity" className="bg-slate-900 text-slate-200">عیار طلا</option>
              </select>

              <button
                type="button"
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                title={
                  sortOrder === 'desc' 
                    ? (sortBy === 'name' ? 'ترتیب: ی تا الف (نزولی)' : sortBy === 'date' ? 'ترتیب: جدیدترین به قدیمی‌ترین' : 'ترتیب: بیشترین به کمترین')
                    : (sortBy === 'name' ? 'ترتیب: الف تا ی (صعودی)' : sortBy === 'date' ? 'ترتیب: قدیمی‌ترین به جدیدترین' : 'ترتیب: کمترین به بیشترین')
                }
                className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-amber-400 transition-colors cursor-pointer border-r border-slate-800"
              >
                {sortOrder === 'asc' ? (
                  <>
                    <ArrowUp size={13} className="text-emerald-400" />
                    <span className="text-[10px] font-bold text-emerald-400 hidden sm:inline">صعودی</span>
                  </>
                ) : (
                  <>
                    <ArrowDown size={13} className="text-amber-400" />
                    <span className="text-[10px] font-bold text-amber-400 hidden sm:inline">نزولی</span>
                  </>
                )}
              </button>
            </div>

            {/* View Mode & Column Visibility Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              {viewMode === 'table' && (
                <button
                  type="button"
                  onClick={() => setShowLocationColumn(!showLocationColumn)}
                  title={showLocationColumn ? 'مخفی کردن ستون محل نگهداری' : 'نمایش ستون محل نگهداری'}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    showLocationColumn 
                      ? 'bg-amber-500/10 text-amber-300 border-amber-500/40 hover:bg-amber-500/20' 
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Tag size={13} className={showLocationColumn ? 'text-amber-400' : 'text-slate-500'} />
                  <span>ستون محل نگهداری:</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${showLocationColumn ? 'bg-amber-400/20 text-amber-300' : 'bg-slate-800 text-slate-400'}`}>
                    {showLocationColumn ? 'نمایش' : 'مخفی'}
                  </span>
                </button>
              )}

              {/* View Mode Switcher */}
              <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setViewMode('table')}
                  title="نمای جدول تفصیلی"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    viewMode === 'table' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <TableProperties size={16} />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  title="نمای کارت‌های گالری ویترین"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    viewMode === 'grid' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  onClick={() => setViewMode('compact')}
                  title="نمای فشرده و کاردکس بارکد"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    viewMode === 'compact' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Summary Bar of Currently Filtered Items & Bulk Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex items-center gap-4 flex-wrap text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="text-slate-500">تعداد اقلام فیلترشده:</span>
              <strong className="text-amber-400 font-mono">{filteredStats.count}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-slate-500">مجموع وزن:</span>
              <strong className="text-slate-100 font-mono">{filteredStats.totalWeight.toFixed(3)}g</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-slate-500">معادل طلای ۷۵۰:</span>
              <strong className="text-emerald-400 font-mono">{filteredStats.totalGold750.toFixed(3)}g</strong>
            </span>
            {filteredStats.avgMakingFee > 0 && (
              <span className="flex items-center gap-1.5">
                <span className="text-slate-500">میانگین اجرت:</span>
                <strong className="text-amber-300 font-mono">{filteredStats.avgMakingFee.toFixed(1)}%</strong>
              </span>
            )}
          </div>

          {/* Bulk Selection Actions */}
          {selectedProductIds.length > 0 && (
            <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl">
              <span className="text-amber-300 font-bold text-[11px]">
                {selectedProductIds.length} کالا انتخاب شده:
              </span>
              <button
                onClick={() => setBulkLocationModalOpen(true)}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <MapPin size={12} className="text-amber-400" />
                <span>تغییر محل</span>
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-2 py-1 bg-rose-950/80 hover:bg-rose-900 text-rose-300 rounded-lg text-[11px] font-semibold border border-rose-800 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} />
                <span>حذف گروهی</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* -------------------- VIEW MODE 1: DETAILED TABLE -------------------- */}
      {viewMode === 'table' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-bold select-none">
                  <th className="p-2.5 text-center w-8">
                    <button onClick={handleToggleSelectAll} className="cursor-pointer text-slate-400 hover:text-white">
                      {selectedProductIds.length > 0 && selectedProductIds.length === filteredAndSortedProducts.length ? (
                        <CheckSquare size={15} className="text-amber-400" />
                      ) : (
                        <Square size={15} />
                      )}
                    </button>
                  </th>
                  <th className="p-2.5 text-center w-8">#</th>
                  <th className="p-2.5 text-center w-12">عکس</th>
                  <th className="p-2.5 cursor-pointer hover:text-amber-400" onClick={() => handleSortClick('name')}>
                    <div className="flex items-center gap-1">
                      <span>نام و مشخصات کالا</span>
                      {sortBy === 'name' && (sortOrder === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}
                    </div>
                  </th>
                  <th className="p-2.5 text-center">دسته‌بندی</th>
                  <th className="p-2.5 text-center cursor-pointer hover:text-amber-400" onClick={() => handleSortClick('purity')}>
                    <div className="flex items-center justify-center gap-1">
                      <span>عیار</span>
                      {sortBy === 'purity' && (sortOrder === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}
                    </div>
                  </th>
                  <th className="p-2.5 text-center cursor-pointer hover:text-amber-400" onClick={() => handleSortClick('weight')}>
                    <div className="flex items-center justify-center gap-1">
                      <span>وزن ناخالص</span>
                      {sortBy === 'weight' && (sortOrder === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}
                    </div>
                  </th>
                  <th className="p-2.5 text-center">معادل ۷۵۰ / تعداد</th>
                  <th className="p-2.5 text-center cursor-pointer hover:text-amber-400" onClick={() => handleSortClick('makingFee')}>
                    <div className="flex items-center justify-center gap-1">
                      <span>اجرت / نرخ</span>
                      {sortBy === 'makingFee' && (sortOrder === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}
                    </div>
                  </th>
                  {showLocationColumn && (
                    <th className="p-2.5 text-center">محل نگهداری</th>
                  )}
                  <th className="p-2.5 text-center">وضعیت</th>
                  <th className="p-2.5 text-center w-24">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredAndSortedProducts.map((prod, idx) => {
                  const isSelected = selectedProductIds.includes(prod.id);
                  const isCurr = prod.category === 'currency' || prod.goldType === 'currency';
                  const isGem = prod.category === 'gemstone' || prod.goldType === 'gemstone';
                  const isMelt = prod.category === 'melted_gold' || prod.goldType === 'melted';
                  const isBull = prod.category === 'bullion' || prod.goldType === 'bullion';
                  const isCoin = prod.category === 'coin' || prod.goldType === 'coin';
                  const isSlv = prod.category === 'silver' || prod.goldType === 'silver';

                  return (
                    <tr 
                      key={prod.id} 
                      className={`hover:bg-slate-800/50 transition-colors ${isSelected ? 'bg-amber-500/5' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="p-2.5 text-center">
                        <button 
                          onClick={() => handleToggleSelect(prod.id)} 
                          className="cursor-pointer text-slate-400 hover:text-white"
                        >
                          {isSelected ? (
                            <CheckSquare size={15} className="text-amber-400" />
                          ) : (
                            <Square size={15} />
                          )}
                        </button>
                      </td>

                      <td className="p-2.5 text-center font-mono text-slate-500">{idx + 1}</td>
                      
                      {/* Photo thumbnail */}
                      <td className="p-2.5 text-center">
                        {prod.imageUrl ? (
                          <div 
                            onClick={() => setPreviewImageModalUrl(prod.imageUrl || null)}
                            className="w-9 h-9 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 cursor-pointer hover:border-amber-400 transition-all mx-auto relative group shadow-sm"
                            title="مشاهده عکس بزرگ"
                          >
                            <img 
                              src={prod.imageUrl} 
                              alt={prod.name} 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <Eye size={12} className="text-white" />
                            </div>
                          </div>
                        ) : (
                          <div className={`w-9 h-9 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center mx-auto shadow-inner ${
                            isCurr ? 'text-emerald-400' : isGem ? 'text-cyan-400' : isMelt ? 'text-amber-400' : isBull ? 'text-indigo-400' : isCoin ? 'text-amber-300' : 'text-slate-600'
                          }`}>
                            {isCurr && <DollarSign size={16} />}
                            {isGem && <Gem size={16} />}
                            {isMelt && <Flame size={16} />}
                            {isBull && <Layers size={16} />}
                            {isCoin && <Coins size={16} />}
                            {!isCurr && !isGem && !isMelt && !isBull && !isCoin && <ImageIcon size={15} />}
                          </div>
                        )}
                      </td>

                      {/* Name & Specific Attributes - allows clean 2-line wrapping */}
                      <td className="p-2.5 font-medium text-slate-200">
                        <div 
                          onClick={() => setSelectedProductDetail(prod)}
                          className="font-bold flex items-center gap-1.5 cursor-pointer hover:text-amber-400 transition-colors flex-wrap"
                        >
                          <span className="line-clamp-2 break-words leading-snug">{prod.name}</span>
                          {isCurr && <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-mono font-bold shrink-0">{prod.currencyType || 'USD'}</span>}
                          {isGem && <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-800 px-1.5 py-0.5 rounded font-bold shrink-0">گوهر</span>}
                        </div>

                        <div className="text-[10px] text-slate-500 font-mono mt-0.5 flex items-center gap-1.5 flex-wrap leading-tight">
                          <span>بارکد: <strong className="text-slate-400">{prod.barcode}</strong></span>
                          <span>|</span>
                          <span>کد: {prod.sku}</span>
                          {prod.assayCode && (
                            <span className="text-amber-400/90 font-bold bg-amber-500/10 px-1.5 rounded">
                              انگ: {prod.assayCode}
                            </span>
                          )}
                          {prod.laboratoryName && (
                            <span className="text-slate-400">({prod.laboratoryName})</span>
                          )}
                          {prod.stoneDetails?.certificateNumber && (
                            <span className="text-cyan-400 bg-cyan-950/80 px-1.5 rounded border border-cyan-800">
                              شناسنامه: {prod.stoneDetails.certificateNumber}
                            </span>
                          )}
                        </div>
                      </td>
                      
                      {/* Category badge */}
                      <td className="p-2.5 text-center text-slate-400">
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border inline-block leading-snug break-words ${
                          isCurr ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800' :
                          isGem ? 'bg-cyan-950/80 text-cyan-300 border-cyan-800' :
                          isMelt ? 'bg-amber-950/80 text-amber-300 border-amber-800' :
                          isBull ? 'bg-indigo-950/80 text-indigo-300 border-indigo-800' :
                          isCoin ? 'bg-amber-950/80 text-amber-400 border-amber-700' :
                          isSlv ? 'bg-slate-800 text-slate-300 border-slate-700' :
                          'bg-slate-800 text-slate-300 border-slate-700'
                        }`}>
                          {prod.category === 'ring' && 'انگشتر طلا'}
                          {prod.category === 'necklace' && 'گردنبند طلا'}
                          {prod.category === 'bracelet' && 'دستبند طلا'}
                          {prod.category === 'bangle' && 'النگو طلا'}
                          {prod.category === 'earring' && 'گوشواره طلا'}
                          {prod.category === 'set' && 'سرویس طلا'}
                          {prod.category === 'melted_gold' && 'طلای آب‌شده'}
                          {prod.category === 'bullion' && 'شمش طلا ۲۴ع'}
                          {prod.category === 'coin' && 'سکه بانکی'}
                          {prod.category === 'jewelry' && 'جواهر سنگ‌دار'}
                          {prod.category === 'currency' && 'ارز و اسکناس'}
                          {prod.category === 'gemstone' && 'سنگ و گوهر'}
                          {prod.category === 'silver' && 'نقره‌جات ۹۲۵'}
                          {prod.category === 'miscellaneous' && 'متفرقه'}
                        </span>
                      </td>

                      {/* Carat / Purity */}
                      <td className="p-2.5 text-center font-mono">
                        {isCurr ? (
                          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-900 inline-block">
                            ارز
                          </span>
                        ) : isGem ? (
                          <span className="text-[10px] text-cyan-300 font-bold bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-900 inline-block leading-tight">
                            {prod.stoneDetails?.stoneColor ? `رنگ ${prod.stoneDetails.stoneColor}` : 'گوهر'}
                          </span>
                        ) : isBull ? (
                          <span className="font-black text-indigo-300 bg-indigo-950 px-1.5 py-0.5 rounded border border-indigo-800 inline-block">
                            {prod.purity || 999.9}
                          </span>
                        ) : isCoin ? (
                          <span className="font-bold text-amber-400 inline-block">
                            {prod.purity || 900}
                          </span>
                        ) : isSlv ? (
                          <span className="font-bold text-slate-300 inline-block">
                            ۹۲۵
                          </span>
                        ) : (
                          <span className="font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 inline-block">
                            {prod.purity || 750}
                          </span>
                        )}
                      </td>

                      {/* Gross Weight */}
                      <td className="p-2.5 text-center font-mono">
                        {isCurr ? (
                          <span className="text-slate-500 text-[10px]">غیروزنی</span>
                        ) : isGem ? (
                          <span className="text-cyan-300 font-black text-xs bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800 inline-block">
                            {prod.stoneDetails?.caratWeight || 0} ct
                          </span>
                        ) : (
                          <span className="text-slate-200 font-bold">
                            {(prod.weight || 0).toFixed(3)}g
                          </span>
                        )}
                      </td>

                      {/* Quantity or Equivalent 750 (2-line layout supported) */}
                      <td className="p-2.5 text-center font-mono">
                        {isCurr ? (
                          <div className="flex flex-col items-center justify-center leading-tight">
                            <span className="text-emerald-400 font-black text-xs">{(prod.quantity || 0).toLocaleString('fa-IR')}</span>
                            <span className="text-[10px] text-emerald-300 font-sans">{prod.unit || prod.currencyType || ''}</span>
                          </div>
                        ) : isCoin ? (
                          <span className="text-amber-300 font-black text-xs bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-800 inline-block leading-tight">
                            {prod.quantity || 1} قطعه
                          </span>
                        ) : isGem ? (
                          <span className="text-cyan-200 font-bold text-[11px] line-clamp-2 leading-tight">
                            {prod.stoneDetails?.stoneType || 'الماس / برلیان'}
                          </span>
                        ) : isSlv ? (
                          <div className="flex flex-col items-center justify-center leading-tight">
                            <span className="text-slate-200 font-bold text-xs">{(prod.weight || 0).toFixed(3)}g</span>
                            <span className="text-[9px] text-slate-400 font-sans">نقره ۹۲۵</span>
                          </div>
                        ) : (
                          <span className="font-black text-amber-300 text-xs bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 inline-block">
                            {(prod.equivalent750Weight || prod.netGoldWeight || prod.weight || 0).toFixed(3)}g
                          </span>
                        )}
                      </td>

                      {/* Making fee or Exchange rate (2-line layout supported) */}
                      <td className="p-2.5 text-center font-mono text-slate-300">
                        {isCurr ? (
                          <div className="flex flex-col items-center justify-center leading-tight text-emerald-400 text-[11px]">
                            <span className="font-bold">{formatCurrency(prod.exchangeRate || 0)}</span>
                            <span className="text-[9px] text-slate-400 font-sans">{currencyLabel}</span>
                          </div>
                        ) : isGem ? (
                          <div className="flex flex-col items-center justify-center leading-tight text-cyan-300 text-[11px]">
                            <span>{prod.purchasePrice ? formatCurrency(prod.purchasePrice) : '-'}</span>
                            <span className="text-[9px] text-slate-500 font-sans">{currencyLabel}</span>
                          </div>
                        ) : (
                          <div>
                            <span className="font-bold text-amber-300">{prod.makingFee || 0}{prod.makingFeeType === 'fixed_rial' ? ` ${currencySymbol}` : '%'}</span>
                          </div>
                        )}
                      </td>

                      {/* Location (conditional on user selection) */}
                      {showLocationColumn && (
                        <td className="p-2.5 text-slate-300 text-center">
                          <span className="inline-flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-800/80 text-[11px] leading-tight break-words max-w-[120px]">
                            <Tag size={11} className="text-amber-400/80 shrink-0" />
                            <span className="line-clamp-2">{prod.location || 'ویترین اصلی'}</span>
                          </span>
                        </td>
                      )}
                      
                      {/* Status Badge */}
                      <td className="p-2.5 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-block leading-tight ${
                          prod.status === 'available'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : prod.status === 'sold'
                            ? 'bg-rose-950 text-rose-400 border border-rose-800'
                            : prod.status === 'in_workshop'
                            ? 'bg-blue-950 text-blue-400 border border-blue-800'
                            : 'bg-amber-950 text-amber-400 border border-amber-800'
                        }`}>
                          {prod.status === 'available' && 'موجود'}
                          {prod.status === 'sold' && 'فروخته‌شده'}
                          {prod.status === 'in_workshop' && 'نزد کارگاه'}
                          {prod.status === 'reserved' && 'رزرو'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-2.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setSelectedProductDetail(prod)}
                            title="شناسنامه و جزئیات کالا"
                            className="p-1 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                          >
                            <Eye size={14} />
                          </button>
                          {onPrintTag && (
                            <button
                              onClick={() => onPrintTag(prod)}
                              title="چاپ اتیکت و بارکد"
                              className="p-1 text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                            >
                              <QrCode size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => openEditModal(prod)}
                            title="ویرایش مشخصات"
                            className="p-1 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => setProductToDelete(prod)}
                            title="حذف کالا"
                            className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredAndSortedProducts.length === 0 && (
                  <tr>
                    <td colSpan={showLocationColumn ? 12 : 11} className="py-14 text-center text-slate-500">
                      <Boxes size={36} className="mx-auto mb-2 opacity-40 text-slate-600" />
                      هیچ کالایی با فیلترهای انتخابی در انبار یافت نشد.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* -------------------- VIEW MODE 2: SHOWCASE GALLERY GRID -------------------- */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAndSortedProducts.map((prod) => {
            const isCurr = prod.category === 'currency' || prod.goldType === 'currency';
            const isGem = prod.category === 'gemstone' || prod.goldType === 'gemstone';
            const isMelt = prod.category === 'melted_gold' || prod.goldType === 'melted';
            const isBull = prod.category === 'bullion' || prod.goldType === 'bullion';
            const isCoin = prod.category === 'coin' || prod.goldType === 'coin';

            return (
              <div 
                key={prod.id}
                className="bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col group"
              >
                {/* Image / Header Thumbnail Box */}
                <div className="h-44 bg-slate-950 relative overflow-hidden border-b border-slate-800 flex items-center justify-center">
                  {prod.imageUrl ? (
                    <img 
                      src={prod.imageUrl} 
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-600 gap-1.5">
                      {isCurr && <DollarSign size={40} className="text-emerald-500/40" />}
                      {isGem && <Gem size={40} className="text-cyan-500/40" />}
                      {isMelt && <Flame size={40} className="text-amber-500/40" />}
                      {isBull && <Layers size={40} className="text-indigo-500/40" />}
                      {isCoin && <Coins size={40} className="text-amber-400/40" />}
                      {!isCurr && !isGem && !isMelt && !isBull && !isCoin && <ImageIcon size={40} className="opacity-40" />}
                      <span className="text-[10px] text-slate-500 font-mono">بدون عکس</span>
                    </div>
                  )}

                  {/* Top Status & Purity Overlay Badges */}
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shadow-md ${
                      prod.status === 'available' ? 'bg-emerald-950/90 text-emerald-400 border border-emerald-700' :
                      prod.status === 'sold' ? 'bg-rose-950/90 text-rose-400 border border-rose-700' :
                      'bg-amber-950/90 text-amber-400 border border-amber-700'
                    }`}>
                      {prod.status === 'available' ? 'موجود' : prod.status === 'sold' ? 'فروخته‌شده' : 'رزرو'}
                    </span>
                  </div>

                  <div className="absolute top-2.5 left-2.5">
                    <span className="px-2 py-0.5 bg-slate-950/90 border border-amber-500/40 text-amber-300 font-mono font-bold text-[10px] rounded-lg shadow-md">
                      عیار {prod.purity || 750}
                    </span>
                  </div>

                  {/* Barcode Strip */}
                  <div className="absolute bottom-2 right-2.5 left-2.5 flex items-center justify-between bg-slate-950/80 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-400">
                    <span>{prod.barcode}</span>
                    <span className="text-amber-400 font-bold">{prod.sku}</span>
                  </div>
                </div>

                {/* Card Content Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 
                      onClick={() => setSelectedProductDetail(prod)}
                      className="font-bold text-sm text-slate-100 line-clamp-1 cursor-pointer hover:text-amber-400 transition-colors"
                    >
                      {prod.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
                      <Tag size={12} className="text-amber-400/80" />
                      <span>{prod.location || 'ویترین اصلی'}</span>
                    </div>
                  </div>

                  {/* Weight and Details Matrix */}
                  <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-sans">وزن ناخالص:</span>
                      <strong className="text-slate-100">{(prod.weight || 0).toFixed(3)} گرم</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-sans">طلای خالص ۷۵۰:</span>
                      <strong className="text-amber-400 font-black">
                        {(prod.equivalent750Weight || prod.netGoldWeight || prod.weight || 0).toFixed(3)} گرم
                      </strong>
                    </div>
                    {prod.makingFee !== undefined && prod.makingFee > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-sans">اجرت ساخت:</span>
                        <span className="text-emerald-400 font-bold">
                          {prod.makingFee}{prod.makingFeeType === 'fixed_rial' ? ' ت' : '%'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Action Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <button
                      onClick={() => setSelectedProductDetail(prod)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-xl font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Eye size={13} className="text-cyan-400" />
                      <span>شناسنامه</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {onPrintTag && (
                        <button
                          onClick={() => onPrintTag(prod)}
                          title="چاپ اتیکت طلا"
                          className="p-1.5 bg-amber-500/10 hover:bg-amber-500 hover:text-slate-950 text-amber-400 rounded-xl transition-all cursor-pointer border border-amber-500/20"
                        >
                          <QrCode size={14} />
                        </button>
                      )}
                      <button
                        onClick={() => openEditModal(prod)}
                        title="ویرایش"
                        className="p-1.5 bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 rounded-xl transition-all cursor-pointer"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => setProductToDelete(prod)}
                        title="حذف"
                        className="p-1.5 bg-slate-800 hover:bg-rose-600 hover:text-white text-slate-400 rounded-xl transition-all cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredAndSortedProducts.length === 0 && (
            <div className="col-span-full py-16 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-500">
              <Boxes size={36} className="mx-auto mb-2 opacity-40 text-slate-600" />
              هیچ کالایی در این بخش یافت نشد.
            </div>
          )}
        </div>
      )}

      {/* -------------------- VIEW MODE 3: COMPACT CARDS & AUDIT SCANNER -------------------- */}
      {viewMode === 'compact' && (
        <div className="space-y-2">
          {filteredAndSortedProducts.map((prod) => (
            <div 
              key={prod.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-3 rounded-xl flex items-center justify-between gap-4 transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs text-amber-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 shrink-0">
                  {prod.barcode}
                </span>
                <div className="min-w-0">
                  <div 
                    onClick={() => setSelectedProductDetail(prod)}
                    className="font-bold text-xs text-slate-200 truncate cursor-pointer hover:text-amber-400"
                  >
                    {prod.name}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-2">
                    <span>{prod.sku}</span>
                    <span>•</span>
                    <span>{prod.location || 'ویترین اصلی'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
                <div className="text-left hidden sm:block">
                  <div className="text-slate-400 text-[10px]">وزن ناخالص</div>
                  <div className="font-bold text-slate-200">{(prod.weight || 0).toFixed(3)}g</div>
                </div>

                <div className="text-left">
                  <div className="text-amber-400/80 text-[10px]">معادل ۷۵۰</div>
                  <div className="font-black text-amber-300">
                    {(prod.equivalent750Weight || prod.netGoldWeight || prod.weight || 0).toFixed(3)}g
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {onPrintTag && (
                    <button
                      onClick={() => onPrintTag(prod)}
                      title="چاپ اتیکت"
                      className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg cursor-pointer"
                    >
                      <QrCode size={14} />
                    </button>
                  )}
                  <button
                    onClick={() => openEditModal(prod)}
                    title="ویرایش"
                    className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => setProductToDelete(prod)}
                    title="حذف"
                    className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filteredAndSortedProducts.length === 0 && (
            <div className="py-14 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-500 text-xs">
              کالایی یافت نشد.
            </div>
          )}
        </div>
      )}
      </>
      )}

      {/* -------------------- PRODUCT DETAIL & TECH PASSPORT MODAL -------------------- */}
      {selectedProductDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 flex flex-col">
            <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Award size={18} />
                <span>شناسنامه فنی و کاردکس طلا</span>
              </div>
              <button onClick={() => setSelectedProductDetail(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto max-h-[80vh]">
              {/* Product Header Card */}
              <div className="flex items-start gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
                {selectedProductDetail.imageUrl ? (
                  <img 
                    src={selectedProductDetail.imageUrl} 
                    alt={selectedProductDetail.name} 
                    className="w-16 h-16 rounded-xl object-cover border border-slate-700"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-amber-400">
                    <Boxes size={24} />
                  </div>
                )}
                <div className="space-y-1 min-w-0 flex-1">
                  <h4 className="font-bold text-sm text-slate-100">{selectedProductDetail.name}</h4>
                  <div className="font-mono text-slate-400 text-[11px]">
                    بارکد: <span className="text-amber-400 font-bold">{selectedProductDetail.barcode}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    شناسه سیستمی: {selectedProductDetail.sku} | ثبت: {selectedProductDetail.createdAt || '—'}
                  </div>
                </div>
              </div>

              {/* Technical Specifications Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-500 text-[10px]">وزن ناخالص کالا:</span>
                  <div className="font-mono text-slate-100 font-bold text-sm">
                    {(selectedProductDetail.weight || 0).toFixed(3)} <span className="text-xs font-normal">گرم</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-500 text-[10px]">عیار استاندارد:</span>
                  <div className="font-mono text-amber-400 font-bold text-sm">
                    {selectedProductDetail.purity || 750}
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-500 text-[10px]">معادل طلای ۱۸ عیار (۷۵۰):</span>
                  <div className="font-mono text-emerald-400 font-bold text-sm">
                    {(selectedProductDetail.equivalent750Weight || selectedProductDetail.netGoldWeight || selectedProductDetail.weight || 0).toFixed(3)} <span className="text-xs font-normal">گرم</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-500 text-[10px]">اجرت ساخت و خدمات:</span>
                  <div className="font-mono text-amber-300 font-bold text-sm">
                    {selectedProductDetail.makingFee || 0} {selectedProductDetail.makingFeeType === 'fixed_rial' ? currencyLabel : 'درصد'}
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-500 text-[10px]">محل نگهداری فیزیکی:</span>
                  <div className="text-slate-200 font-bold">
                    {selectedProductDetail.location || 'ویترین اصلی'}
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-slate-500 text-[10px]">وضعیت دسترسی:</span>
                  <div className="text-emerald-400 font-bold">
                    {selectedProductDetail.status === 'available' ? 'موجود' : 'ناموجود / فروخته‌شده'}
                  </div>
                </div>
              </div>

              {/* Special Assay / Lab / Stone info if exists */}
              {(selectedProductDetail.assayCode || selectedProductDetail.stoneDetails?.certificateNumber) && (
                <div className="bg-amber-950/20 border border-amber-500/30 p-3 rounded-xl space-y-1.5">
                  <div className="font-bold text-amber-400 text-[11px] flex items-center gap-1">
                    <ShieldCheck size={14} />
                    <span>تأییدیه‌ها و شناسنامه‌های آزمایشگاهی</span>
                  </div>
                  {selectedProductDetail.assayCode && (
                    <div className="text-slate-300 font-mono">
                      کد ری‌گیری و انگ: <strong>{selectedProductDetail.assayCode}</strong>
                      {selectedProductDetail.laboratoryName && ` (${selectedProductDetail.laboratoryName})`}
                    </div>
                  )}
                  {selectedProductDetail.stoneDetails?.certificateNumber && (
                    <div className="text-cyan-300 font-mono">
                      سرتیفیکیت سنگ: <strong>{selectedProductDetail.stoneDetails.certificateNumber}</strong>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons in Passport Modal */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                {onPrintTag && (
                  <button
                    type="button"
                    onClick={() => {
                      onPrintTag(selectedProductDetail);
                      setSelectedProductDetail(null);
                    }}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <QrCode size={14} />
                    <span>چاپ بارکد و برچسب</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    openEditModal(selectedProductDetail);
                    setSelectedProductDetail(null);
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold cursor-pointer"
                >
                  ویرایش مشخصات
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- BULK LOCATION CHANGE MODAL -------------------- */}
      {bulkLocationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-sm rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <MapPin size={18} />
              <span>تغییر دسته‌جمعی محل نگهداری</span>
            </div>
            <p className="text-xs text-slate-400">
              تعداد <strong className="text-amber-400">{selectedProductIds.length}</strong> قلم کالا به محل جدید منتقل خواهند شد.
            </p>
            <div>
              <label className="text-xs text-slate-300 mb-1 block">نام ویترین یا گاوصندوق جدید:</label>
              <input
                type="text"
                value={newBulkLocation}
                onChange={(e) => setNewBulkLocation(e.target.value)}
                placeholder="مثلاً ویترین ۲ یا گاوصندوق اصلی..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setBulkLocationModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-800 text-slate-300 rounded-xl text-xs"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleBulkApplyLocation}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs shadow-md"
              >
                اعمال تغییرات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- ADD / EDIT MODAL -------------------- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-amber-400 flex items-center gap-2">
                <Boxes size={18} />
                <span>{editingProduct ? `ویرایش مشخصات کالا: ${editingProduct.name}` : 'افزودن و ثبت کالای جدید در انبار و ویترین'}</span>
              </span>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs overflow-y-auto">
              {/* Category Selector */}
              <div>
                <label className="text-amber-300 font-bold mb-1.5 block">دسته‌بندی و نوع موجودی انبار:</label>
                <select
                  value={category}
                  onChange={(e) => {
                    const newCat = e.target.value as ProductCategory;
                    setCategory(newCat);
                    if (newCat === 'currency') {
                      setGoldType('currency');
                      setWeight(0);
                      setPurity(0);
                    } else if (newCat === 'gemstone') {
                      setGoldType('gemstone');
                    } else if (newCat === 'melted_gold') {
                      setGoldType('melted');
                      setPurity(750);
                    } else if (newCat === 'bullion') {
                      setGoldType('bullion');
                      setPurity(999.9);
                    } else if (newCat === 'coin') {
                      setGoldType('coin');
                      setPurity(900);
                    } else if (newCat === 'silver') {
                      setGoldType('silver');
                      setPurity(925);
                    } else {
                      setGoldType('manufactured');
                      setPurity(750);
                    }
                  }}
                  className="w-full bg-slate-950 border border-amber-500/50 rounded-xl px-3 py-2.5 text-slate-100 font-bold focus:outline-none focus:border-amber-400"
                >
                  <option value="ring">انگشتر طلا</option>
                  <option value="necklace">گردنبند طلا</option>
                  <option value="bracelet">دستبند طلا</option>
                  <option value="bangle">النگو طلا</option>
                  <option value="earring">گوشواره طلا</option>
                  <option value="set">سرویس و نیم‌ست طلا</option>
                  <option value="melted_gold">طلای آب‌شده (انگ دار و ری‌گیری)</option>
                  <option value="currency">ارز و اسکناس خارجی (دلار، یورو، درهم و...)</option>
                  <option value="gemstone">سنگ و گوهر قیمتی (الماس، برلیان، یاقوت، زمرد)</option>
                  <option value="bullion">شمش طلا استاندارد ۲۴ عیار</option>
                  <option value="coin">سکه و مسکوکات بهار آزادی و امامی</option>
                  <option value="silver">نقره‌جات و شمش نقره ۹۲۵</option>
                  <option value="jewelry">جواهرات سنگ‌دار ترکیبی</option>
                  <option value="miscellaneous">طلای متفرقه / کهنه</option>
                </select>
              </div>

              {/* Title / Name */}
              <div>
                <label className="text-slate-300 font-bold mb-1 block">نام و شرح کالا / مدل:</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={category === 'currency' ? 'مثلاً اسکناس ۱۰۰ دلاری آمریکا نو...' : 'مثلاً دستبند فیوژن لوکس...'}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>

              {/* Specific fields based on category */}
              {category === 'currency' && (
                <div className="bg-emerald-950/30 border border-emerald-500/30 p-4 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold mb-1">
                    <DollarSign size={16} />
                    <span>مشخصات اختصاصی ارز و اسکناس خارجی</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-400 mb-1 block">نوع ارز:</label>
                      <select
                        value={currencyType}
                        onChange={(e) => setCurrencyType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                      >
                        <option value="USD">دلار آمریکا (USD)</option>
                        <option value="EUR">یورو اروپا (EUR)</option>
                        <option value="AED">درهم امارات (AED)</option>
                        <option value="GBP">پوند انگلیس (GBP)</option>
                        <option value="TRY">لیر ترکیه (TRY)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-400 mb-1 block">تعداد / مقدار:</label>
                      <input
                        type="number"
                        value={currencyQuantity}
                        onChange={(e) => setCurrencyQuantity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 mb-1 block">نرخ تبدیل ({currencyLabel}):</label>
                      <input
                        type="number"
                        value={exchangeRate}
                        onChange={(e) => setExchangeRate(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Standard Gold Fields */}
              {category !== 'currency' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-400 mb-1 block">وزن کالا (گرم):</label>
                      <div className="flex gap-1">
                        <input
                          type="number"
                          step="0.001"
                          required
                          value={weight || ''}
                          onChange={(e) => setWeight(Number(e.target.value))}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2 font-mono text-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => onOpenScaleForField(w => setWeight(w))}
                          className="px-2 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-400 rounded-xl cursor-pointer"
                          title="خواندن وزن از ترازو"
                        >
                          <Scale size={13} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-400 mb-1 block">وزن سنگ/نگین (گرم):</label>
                      <input
                        type="number"
                        step="0.001"
                        value={stoneWeight || ''}
                        onChange={(e) => setStoneWeight(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2 font-mono text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 mb-1 block">عیار:</label>
                      <input
                        type="number"
                        value={purity}
                        onChange={(e) => setPurity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-2 font-mono text-amber-400 font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-400 mb-1 block">اجرت ساخت (% یا {currencyLabel}):</label>
                      <input
                        type="number"
                        value={makingFee}
                        onChange={(e) => setMakingFee(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 mb-1 block">تعداد قلم مشابه:</label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        disabled={!!editingProduct}
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 font-mono text-slate-200"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Location & Tray Assignment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-slate-400 mb-1 block">انتساب به سینی ویترین:</label>
                  <select
                    value={trayId || ''}
                    onChange={(e) => {
                      const selectedT = registeredTrays.find(t => t.id === e.target.value);
                      setTrayId(e.target.value);
                      setTrayCode(selectedT ? selectedT.code : '');
                      if (selectedT && (!location || location === 'ویترین اصلی')) {
                        setLocation(selectedT.locationZone);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  >
                    <option value="">-- بدون سینی خاص (انبار کل / گاوصندوق) --</option>
                    {registeredTrays.map(t => (
                      <option key={t.id} value={t.id}>{t.code} - {t.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 mb-1 block">محل نگهداری / قفسه / ویترین:</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="مثلا ویترین ۱ یا گاوصندوق اصلی..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                  />
                </div>

                {editingProduct && (
                  <div>
                    <label className="text-slate-400 mb-1 block">وضعیت کالا:</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-bold"
                    >
                      <option value="available">موجود</option>
                      <option value="sold">ناموجود / فروخته‌شده</option>
                      <option value="in_workshop">نزد کارگاه</option>
                      <option value="reserved">رزرو شده</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Image Upload section */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <label className="text-slate-400 mb-1.5 block flex items-center gap-1.5">
                  <ImageIcon size={13} className="text-amber-400" />
                  <span>عکس کالا (اختیاری):</span>
                </label>
                <div className="flex items-center gap-3">
                  {imageUrl ? (
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-amber-500/50 group shrink-0">
                      <img src={imageUrl} alt="پیش‌نمایش" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="absolute inset-0 bg-rose-950/80 text-rose-300 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold cursor-pointer"
                      >
                        حذف
                      </button>
                    </div>
                  ) : (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-14 h-14 rounded-xl border border-dashed border-slate-700 hover:border-amber-400 bg-slate-900/50 flex flex-col items-center justify-center text-slate-500 hover:text-amber-400 cursor-pointer transition-colors shrink-0"
                    >
                      <Upload size={14} />
                      <span className="text-[9px] mt-0.5">آپلود</span>
                    </div>
                  )}

                  <div className="flex-1 space-y-1">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload size={12} />
                      <span>انتخاب فایل تصویر</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl cursor-pointer font-semibold"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl shadow-md cursor-pointer"
                >
                  {editingProduct ? 'ذخیره تغییرات' : 'ثبت قطعی در انبار'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Single Product Delete Modal */}
      {productToDelete && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-800/60 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">تأیید حذف کالا از ویترین و انبار</h3>
                <p className="text-xs text-rose-300/80 mt-0.5">این عملیات غیرقابل بازگشت است</p>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-2 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">نام کالا:</span>
                <span className="font-bold text-slate-100">{productToDelete.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">کد کالا (SKU):</span>
                <span className="font-mono font-bold text-amber-400">{productToDelete.sku}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">بارکد:</span>
                <span className="font-mono text-slate-300">{productToDelete.barcode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">وزن ناخالص:</span>
                <span className="font-mono font-bold text-slate-200">{(productToDelete.weight || 0).toFixed(3)} گرم</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              آیا از حذف دائم این کالا از پایگاه داده و ویترین اطمینان دارید؟
            </p>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  if (productToDelete) {
                    onDeleteProduct(productToDelete.id);
                    setProductToDelete(null);
                  }
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-rose-600/30 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={14} />
                <span>بله، حذف کالا</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Products Delete Modal */}
      {showBulkDeleteConfirm && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-800/60 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">تأیید حذف گروهی اقلام</h3>
                <p className="text-xs text-rose-300/80 mt-0.5">{selectedProductIds.length} کالا انتخاب شده است</p>
              </div>
            </div>

            <div className="bg-rose-950/30 border border-rose-900/50 p-3.5 rounded-xl text-xs text-rose-200 leading-relaxed">
              ⚠️ هشدار: با تأیید این عملیات، تمام <strong>{selectedProductIds.length}</strong> کالای علامت‌خورده به‌صورت گروهی و دائم از سیستم حذف خواهند شد.
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowBulkDeleteConfirm(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleConfirmBulkDelete}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-rose-600/30 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={14} />
                <span>بله، حذف گروهی</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enlarged Photo Modal */}
      {previewImageModalUrl && (
        <div 
          onClick={() => setPreviewImageModalUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 cursor-pointer"
        >
          <div className="relative max-w-xl max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl border border-slate-700 bg-slate-900">
            <button
              onClick={() => setPreviewImageModalUrl(null)}
              className="absolute top-3 left-3 bg-slate-950/80 text-white p-2 rounded-full hover:bg-rose-600 transition-colors z-10 cursor-pointer"
            >
              <X size={18} />
            </button>
            <img 
              src={previewImageModalUrl} 
              alt="عکس بزرگ کالا" 
              className="w-full h-auto max-h-[80vh] object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
