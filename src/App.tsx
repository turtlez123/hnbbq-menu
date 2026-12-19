import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Phone,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  LanguageSwitcher,
  QuickLanguageRail,
} from './components/LanguageSwitcher';
import { MenuItemCard } from './components/MenuItemCard';
import { OrderSummaryPanel } from './components/OrderSummaryPanel';
import { OrderTypeSelector } from './components/OrderTypeSelector';
import { TableSpiceSelector } from './components/SpiceSelector';
import { StickyBottomBar } from './components/StickyBottomBar';
import { MENU_ITEMS } from './data/menuItems';
import {
  LANGUAGES,
  RESTAURANT_INFO,
  SPICE_LEVEL_ORDER,
  UI_TRANSLATIONS,
} from './data/translations';
import type {
  CategoryId,
  LanguageCode,
  MenuItem,
  OrderDetails,
  OrderType,
  SpiceLevel,
} from './types/menu';
import { priceToCents, type SelectedLineItem } from './utils/orderFormat';

const STORAGE_KEYS = {
  lang: 'bbq_menu_lang_v1',
  quantities: 'bbq_menu_quantities_v1',
  details: 'bbq_menu_order_details_v1',
  orderType: 'bbq_menu_order_type_v1',
  tableSpice: 'bbq_menu_table_spice_v1',
  itemSpices: 'bbq_menu_item_spices_v1',
} as const;

const CATEGORY_ORDER: CategoryId[] = [
  'all',
  'meat_skewers',
  'seafood_bbq',
  'veggies_buns',
  'tin_foil',
  'mains_hot',
  'drinks_beer',
];

const DISPLAY_CATEGORIES: Exclude<CategoryId, 'all'>[] = [
  'meat_skewers',
  'seafood_bbq',
  'veggies_buns',
  'tin_foil',
  'mains_hot',
  'drinks_beer',
];

function loadSavedLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.lang);
    if (saved && LANGUAGES.some((l) => l.code === saved)) {
      return saved as LanguageCode;
    }
  } catch {
    // Ignore storage read errors in restricted environments
  }
  return 'en';
}

function loadSavedQuantities(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.quantities);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const validIds = new Set(MENU_ITEMS.map((item) => item.id));
    const clean: Record<string, number> = {};
    for (const [id, val] of Object.entries(parsed)) {
      if (validIds.has(id) && typeof val === 'number' && val > 0 && Number.isFinite(val)) {
        clean[id] = Math.floor(val);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function loadSavedDetails(): OrderDetails {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.details);
    if (!raw) {
      return { customerName: '', customerPhone: '', tableNumber: '', notes: '' };
    }
    const parsed = JSON.parse(raw) as Partial<OrderDetails>;
    return {
      customerName: typeof parsed.customerName === 'string' ? parsed.customerName : '',
      customerPhone: typeof parsed.customerPhone === 'string' ? parsed.customerPhone : '',
      tableNumber: typeof parsed.tableNumber === 'string' ? parsed.tableNumber : '',
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
    };
  } catch {
    return { customerName: '', customerPhone: '', tableNumber: '', notes: '' };
  }
}

function loadSavedOrderType(): OrderType {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.orderType);
    if (saved === 'table' || saved === 'online') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'table';
}

function loadSavedTableSpice(): SpiceLevel {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.tableSpice);
    if (saved && SPICE_LEVEL_ORDER.includes(saved as SpiceLevel)) {
      return saved as SpiceLevel;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'medium';
}

function loadSavedItemSpices(): Record<string, SpiceLevel> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.itemSpices);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const validIds = new Set(MENU_ITEMS.map((item) => item.id));
    const clean: Record<string, SpiceLevel> = {};
    for (const [id, val] of Object.entries(parsed)) {
      if (
        validIds.has(id) &&
        typeof val === 'string' &&
        SPICE_LEVEL_ORDER.includes(val as SpiceLevel)
      ) {
        clean[id] = val as SpiceLevel;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(loadSavedLanguage);
  const [quantities, setQuantities] = useState<Record<string, number>>(loadSavedQuantities);
  const [details, setDetails] = useState<OrderDetails>(loadSavedDetails);
  const [orderType, setOrderType] = useState<OrderType>(loadSavedOrderType);
  const [tableSpice, setTableSpice] = useState<SpiceLevel>(loadSavedTableSpice);
  const [itemSpiceOverrides, setItemSpiceOverrides] = useState<
    Record<string, SpiceLevel>
  >(loadSavedItemSpices);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);

  const desktopOrderRef = useRef<HTMLElement>(null);

  const t = UI_TRANSLATIONS[lang];

  // Persist language, order quantities, and customer notes locally
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.quantities, JSON.stringify(quantities));
    } catch {
      // Ignore storage write errors
    }
  }, [quantities]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.details, JSON.stringify(details));
    } catch {
      // Ignore storage write errors
    }
  }, [details]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orderType, orderType);
    } catch {
      // Ignore storage write errors
    }
  }, [orderType]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tableSpice, tableSpice);
    } catch {
      // Ignore storage write errors
    }
  }, [tableSpice]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.itemSpices,
        JSON.stringify(itemSpiceOverrides)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [itemSpiceOverrides]);

  // Lock background scroll and allow Escape to close mobile order sheet
  useEffect(() => {
    if (!isDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isDrawerOpen]);

  function handleIncrement(id: string) {
    setQuantities((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) + 1,
    }));
  }

  function handleDecrement(id: string) {
    setQuantities((prev) => {
      const current = prev[id] ?? 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[id];
        setItemSpiceOverrides((prevOverrides) => {
          if (!(id in prevOverrides)) return prevOverrides;
          const nextOverrides = { ...prevOverrides };
          delete nextOverrides[id];
          return nextOverrides;
        });
        return next;
      }
      return { ...prev, [id]: current - 1 };
    });
  }

  function handleChangeItemSpice(id: string, level: SpiceLevel | null) {
    setItemSpiceOverrides((prev) => {
      if (level === null) {
        if (!(id in prev)) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: level };
    });
  }

  function handleClearItemSpice(id: string) {
    handleChangeItemSpice(id, null);
  }

  function handleClearOrder() {
    setQuantities({});
    setItemSpiceOverrides({});
    setPaymentScreenshot(null);
    setSelectedOnly(false);
  }

  function handleUpdateDetails(patch: Partial<OrderDetails>) {
    setDetails((prev) => ({ ...prev, ...patch }));
  }

  function handleOpenOrderFromBar() {
    if (window.innerWidth >= 1024 && desktopOrderRef.current) {
      desktopOrderRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setIsDrawerOpen(true);
    }
  }

  // Compute selected items & totals using exact integer cents math
  const { selectedItems, totalCount, totalCents } = useMemo(() => {
    const items: SelectedLineItem[] = [];
    let count = 0;
    let cents = 0;

    for (const item of MENU_ITEMS) {
      const qty = quantities[item.id] ?? 0;
      if (qty > 0) {
        const lineTotalCents = priceToCents(item.priceUsd) * qty;
        items.push({
          item,
          quantity: qty,
          lineTotalCents,
          spiceOverride: itemSpiceOverrides[item.id],
        });
        count += qty;
        cents += lineTotalCents;
      }
    }

    return { selectedItems: items, totalCount: count, totalCents: cents };
  }, [itemSpiceOverrides, quantities]);

  // Filter menu items across category, selected-only toggle, and multilingual search
  const filteredItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return MENU_ITEMS.filter((item) => {
      if (selectedOnly && !(quantities[item.id] > 0)) {
        return false;
      }
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      if (!normalizedQuery) return true;

      if (item.originalName.toLowerCase().includes(normalizedQuery)) {
        return true;
      }
      return Object.values(item.names).some((name) =>
        name.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activeCategory, quantities, searchQuery, selectedOnly]);

  // Group items by category when viewing All without search/selected-only filter
  const groupedSections = useMemo(() => {
    const showGrouped =
      activeCategory === 'all' && !searchQuery.trim() && !selectedOnly;

    if (!showGrouped) {
      return null;
    }

    const map = new Map<Exclude<CategoryId, 'all'>, MenuItem[]>();
    for (const cat of DISPLAY_CATEGORIES) {
      map.set(cat, []);
    }
    for (const item of filteredItems) {
      map.get(item.category)?.push(item);
    }
    return DISPLAY_CATEGORIES.map((cat) => ({
      category: cat,
      items: map.get(cat) ?? [],
    })).filter((section) => section.items.length > 0);
  }, [activeCategory, filteredItems, searchQuery, selectedOnly]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryId, number> = {
      all: MENU_ITEMS.length,
      meat_skewers: 0,
      seafood_bbq: 0,
      veggies_buns: 0,
      tin_foil: 0,
      mains_hot: 0,
      drinks_beer: 0,
    };
    for (const item of MENU_ITEMS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  return (
    <div className="relative min-h-screen bg-[#06070d] text-slate-100 pb-28">
      {/* Ambient Gemini Neon + BBQ Night-Market Ember Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="animate-ambient-drift absolute -top-36 -left-24 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.28)_0%,rgba(6,7,13,0)_70%)] blur-2xl" />
        <div className="animate-ambient-drift absolute top-12 right-[-120px] h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(192,38,211,0.22)_0%,rgba(6,7,13,0)_70%)] blur-2xl [animation-delay:3s]" />
        <div className="animate-ember-breath absolute top-[340px] left-1/3 h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.14)_0%,rgba(6,7,13,0)_72%)] blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.15)_0%,rgba(6,7,13,0)_72%)] blur-3xl" />
      </div>

      {/* Top Navigation Bar (clean 3-zone structure, non-sticky for spacious mobile viewport) */}
      <header className="relative z-30 border-b border-white/[0.08] bg-[#080a16]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 py-3">
          {/* Zone 1: Single-line brand mark */}
          <a
            href="#top"
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {RESTAURANT_INFO.khmerName}
          </a>

          {/* Zone 2: Direct contact links on medium+ screens */}
          <nav
            aria-label="Restaurant contact"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            <a
              href={`tel:${RESTAURANT_INFO.phoneTel}`}
              className="inline-flex items-center gap-2 transition-colors hover:text-orange-300 whitespace-nowrap shrink-0"
            >
              <Phone className="h-4 w-4 text-orange-400" aria-hidden="true" />
              <span className="font-price">{RESTAURANT_INFO.phoneDisplay}</span>
            </a>
            <a
              href={RESTAURANT_INFO.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-cyan-300 whitespace-nowrap shrink-0"
            >
              <Send className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              <span>{RESTAURANT_INFO.telegramHandle}</span>
            </a>
          </nav>

          {/* Zone 3: Language Switcher */}
          <LanguageSwitcher
            currentLang={lang}
            onSelect={setLang}
            ariaLabel={t.languageLabel}
          />
        </div>
      </header>

      {/* Main Content Container */}
      <main id="top" className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Hero Banner — Gemini Neon + Night-Market Ember */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d1124]/80 p-5 sm:p-7 backdrop-blur-2xl shadow-[0_16px_60px_rgba(0,0,0,0.5)]">
          {/* Subtle top neon/ember edge accent */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-violet-500 via-fuchsia-500 to-orange-400"
          />

          <div className="flex flex-col gap-5">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-orange-300/95">
                  <Flame className="h-4 w-4 text-orange-400 shrink-0" aria-hidden="true" />
                  <span>{RESTAURANT_INFO.khmerName}</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-slate-300">{MENU_ITEMS.length} {t.itemCountPlural}</span>
                </div>

                <h1 className="font-display animate-neon-text mt-2 bg-gradient-to-r from-cyan-300 via-blue-400 via-violet-300 to-fuchsia-400 bg-clip-text text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.12] tracking-tight text-transparent [text-wrap:balance]">
                  {lang === 'km'
                    ? RESTAURANT_INFO.khmerName
                    : t.restaurantTitle}
                </h1>

                <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {t.restaurantSubtitle}
                </p>
              </div>

              {/* Direct Call & Telegram handles prominently reachable on phones */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={`tel:${RESTAURANT_INFO.phoneTel}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-orange-500/15 px-3.5 py-2 text-sm font-semibold text-orange-200 ring-1 ring-orange-400/35 transition-all hover:bg-orange-500/25 hover:text-white whitespace-nowrap shrink-0"
                >
                  <Phone className="h-4 w-4 text-orange-400 shrink-0" aria-hidden="true" />
                  <span className="font-price">{RESTAURANT_INFO.phoneDisplay}</span>
                </a>

                <a
                  href={RESTAURANT_INFO.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-cyan-500/15 px-3.5 py-2 text-sm font-semibold text-cyan-200 ring-1 ring-cyan-400/35 transition-all hover:bg-cyan-500/25 hover:text-white whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
                  <span>{RESTAURANT_INFO.telegramHandle}</span>
                </a>
              </div>
            </div>

            {/* One-tap 10 Tourist Languages Quick Rail */}
            <div className="border-t border-white/[0.08] pt-3.5">
              <QuickLanguageRail
                currentLang={lang}
                onSelect={setLang}
                ariaLabel={t.languageLabel}
              />
            </div>

            {/* Order Type + Table Number & Whole-Table Spice Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 border-t border-white/[0.08] pt-4">
              <div className="lg:col-span-5 flex flex-col gap-3">
                <OrderTypeSelector
                  value={orderType}
                  onChange={setOrderType}
                  t={t}
                />
                {orderType === 'table' && (
                  <div className="flex items-center gap-2.5">
                    <label
                      htmlFor="hero-table-number"
                      className="text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
                    >
                      {t.tableNumberLabel}
                    </label>
                    <input
                      id="hero-table-number"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={details.tableNumber}
                      onChange={(e) =>
                        handleUpdateDetails({ tableNumber: e.target.value })
                      }
                      placeholder={t.tableNumberPlaceholder}
                      className="min-h-[42px] w-full max-w-[160px] rounded-xl border border-white/15 bg-[#090c1a]/90 px-3 py-1.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
                    />
                  </div>
                )}
              </div>

              <div className="lg:col-span-7">
                <TableSpiceSelector
                  value={tableSpice}
                  onChange={setTableSpice}
                  t={t}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Column Responsive Workspace (Menu Grid Left + Sticky Order Summary Right on lg+) */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Search, Category Filters, and Menu Items */}
          <section className="lg:col-span-8 flex flex-col gap-5">
            {/* Search + Category Filter Toolbar */}
            <div className="flex flex-col gap-3.5 rounded-2xl border border-white/[0.09] bg-[#0c1022]/80 p-3.5 sm:p-4 backdrop-blur-xl">
              {/* Search bar */}
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="min-h-[46px] w-full rounded-xl border border-white/10 bg-[#080b18]/90 pl-10 pr-12 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.clearSearch}
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Menu categories"
                className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
              >
                {CATEGORY_ORDER.map((catId) => {
                  const isActive = !selectedOnly && activeCategory === catId;
                  return (
                    <button
                      key={catId}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setSelectedOnly(false);
                        setActiveCategory(catId);
                      }}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-600 text-white shadow-[0_0_20px_rgba(124,58,237,0.4)]'
                          : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/[0.08] hover:bg-white/[0.09] hover:text-white'
                      }`}
                    >
                      <span>{t.categories[catId]}</span>
                      <span
                        className={`font-price text-xs ${
                          isActive ? 'text-cyan-200' : 'text-slate-500'
                        }`}
                      >
                        {categoryCounts[catId]}
                      </span>
                    </button>
                  );
                })}

                {totalCount > 0 && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedOnly}
                    onClick={() => setSelectedOnly((prev) => !prev)}
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                      selectedOnly
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_20px_rgba(34,211,238,0.35)]'
                        : 'bg-cyan-500/12 text-cyan-200 ring-1 ring-cyan-400/35 hover:bg-cyan-500/22'
                    }`}
                  >
                    <span>{t.selectedOnly}</span>
                    <span className="font-price text-xs">{totalCount}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Menu List / Grouped Sections */}
            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0d1124]/75 px-6 py-12 text-center backdrop-blur-xl">
                <p className="font-display text-lg font-semibold text-white">
                  {t.noResultsTitle}
                </p>
                <p className="mt-1.5 max-w-sm text-sm text-slate-400">
                  {t.noResultsHint}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                    setSelectedOnly(false);
                  }}
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 cursor-pointer"
                >
                  {t.resetFilters}
                </button>
              </div>
            ) : groupedSections ? (
              <div className="flex flex-col gap-8">
                {groupedSections.map((section) => (
                  <div key={section.category} className="flex flex-col gap-3.5">
                    <div className="flex items-baseline justify-between border-b border-white/[0.08] pb-2">
                      <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
                        {t.categories[section.category]}
                      </h2>
                      <span className="font-price text-xs font-medium text-slate-400">
                        {section.items.length} {section.items.length === 1 ? t.itemCountSingular : t.itemCountPlural}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {section.items.map((item) => (
                        <MenuItemCard
                          key={item.id}
                          item={item}
                          lang={lang}
                          quantity={quantities[item.id] ?? 0}
                          spiceOverride={itemSpiceOverrides[item.id]}
                          t={t}
                          onIncrement={handleIncrement}
                          onDecrement={handleDecrement}
                          onChangeSpice={handleChangeItemSpice}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredItems.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    lang={lang}
                    quantity={quantities[item.id] ?? 0}
                    spiceOverride={itemSpiceOverrides[item.id]}
                    t={t}
                    onIncrement={handleIncrement}
                    onDecrement={handleDecrement}
                    onChangeSpice={handleChangeItemSpice}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Right Column: Always-visible Sticky Order Summary on Desktop */}
          <aside
            ref={desktopOrderRef}
            aria-label={t.orderSummaryTitle}
            className="hidden lg:block lg:col-span-4 lg:sticky lg:top-6"
          >
            <div className="max-h-[calc(100vh-3rem)] overflow-y-auto overscroll-contain rounded-3xl border border-violet-400/25 bg-[#0d1124]/85 p-5 backdrop-blur-2xl shadow-[0_16px_50px_rgba(0,0,0,0.55),0_0_40px_rgba(124,58,237,0.12)]">
              <OrderSummaryPanel
                selectedItems={selectedItems}
                totalCount={totalCount}
                totalCents={totalCents}
                orderType={orderType}
                tableSpice={tableSpice}
                details={details}
                paymentScreenshot={paymentScreenshot}
                lang={lang}
                t={t}
                idPrefix="desktop"
                onChangeOrderType={setOrderType}
                onChangeTableSpice={setTableSpice}
                onClearItemSpice={handleClearItemSpice}
                onUpdateDetails={handleUpdateDetails}
                onSelectScreenshot={setPaymentScreenshot}
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                onClearOrder={handleClearOrder}
              />
            </div>
          </aside>
        </div>
      </main>

      {/* Sticky Bottom Summary Bar (Always shows instant item count + USD total) */}
      <StickyBottomBar
        totalCount={totalCount}
        totalCents={totalCents}
        t={t}
        onOpenOrder={handleOpenOrderFromBar}
      />

      {/* Mobile / Tablet Slide-Up Order Summary Sheet */}
      {isDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.orderSummaryTitle}
          className="fixed inset-0 z-50 flex items-end justify-center lg:hidden"
        >
          {/* Backdrop */}
          <div
            onClick={() => setIsDrawerOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Sheet panel */}
          <div className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col rounded-t-3xl border-t border-cyan-400/35 bg-[#0c1023]/98 shadow-[0_-16px_60px_rgba(0,0,0,0.85),0_0_40px_rgba(124,58,237,0.2)]">
            {/* Grab bar + Close button */}
            <div className="flex items-center justify-between px-5 pt-3 pb-2">
              <div className="w-10" aria-hidden="true" />
              <div
                aria-hidden="true"
                className="h-1.5 w-11 rounded-full bg-white/20"
              />
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                aria-label={t.closeDrawer}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 hover:bg-white/[0.12] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-1">
              <OrderSummaryPanel
                selectedItems={selectedItems}
                totalCount={totalCount}
                totalCents={totalCents}
                orderType={orderType}
                tableSpice={tableSpice}
                details={details}
                paymentScreenshot={paymentScreenshot}
                lang={lang}
                t={t}
                idPrefix="mobile"
                onChangeOrderType={setOrderType}
                onChangeTableSpice={setTableSpice}
                onClearItemSpice={handleClearItemSpice}
                onUpdateDetails={handleUpdateDetails}
                onSelectScreenshot={setPaymentScreenshot}
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                onClearOrder={handleClearOrder}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
