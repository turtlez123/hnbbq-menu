export type LanguageCode =
  | 'en'
  | 'km'
  | 'zh'
  | 'fr'
  | 'de'
  | 'ja'
  | 'ko'
  | 'th'
  | 'vi'
  | 'es';

export type CategoryId =
  | 'all'
  | 'meat_skewers'
  | 'seafood_bbq'
  | 'veggies_buns'
  | 'tin_foil'
  | 'mains_hot'
  | 'drinks_beer';

export interface LanguageOption {
  code: LanguageCode;
  flag: string;
  nativeName: string;
  englishName: string;
}

export type SpiceLevel =
  | 'no_chili'
  | 'mild'
  | 'medium'
  | 'hot'
  | 'extra_hot';

export type OrderType = 'table' | 'online';

export interface MenuItem {
  id: string;
  category: Exclude<CategoryId, 'all'>;
  /** Exact text printed on the restaurant's physical menu for staff verification */
  originalName: string;
  /** Exact price in USD as shown on the photo */
  priceUsd: number;
  /** Local photo URL (cropped from menu pages or representative beverage photo) */
  imageUrl: string;
  /** True only for dishes inherently chili/spicy in their printed name/recipe */
  isSpicy?: boolean;
  /** Menu item translated into all 10 tourist languages */
  names: Record<LanguageCode, string>;
}

export interface OrderDetails {
  customerName: string;
  customerPhone: string;
  tableNumber: string;
  notes: string;
}

export interface UiTranslation {
  restaurantTitle: string;
  restaurantSubtitle: string;
  languageLabel: string;
  searchPlaceholder: string;
  clearSearch: string;
  noResultsTitle: string;
  noResultsHint: string;
  resetFilters: string;
  allItems: string;
  selectedOnly: string;
  itemCountSingular: string;
  itemCountPlural: string;
  subtotalLabel: string;
  totalLabel: string;
  orderSummaryTitle: string;
  viewOrder: string;
  closeDrawer: string;
  emptyOrderTitle: string;
  emptyOrderHint: string;
  orderTypeLabel: string;
  orderTypeOnline: string;
  orderTypeTable: string;
  customerNameLabel: string;
  customerNamePlaceholder: string;
  customerPhoneLabel: string;
  customerPhonePlaceholder: string;
  tableNumberLabel: string;
  tableNumberPlaceholder: string;
  tableNumberRequiredHint: string;
  notesLabel: string;
  notesPlaceholder: string;
  clearOrder: string;
  confirmClear: string;
  cancelClear: string;
  sendViaTelegram: string;
  directTelegramLabel: string;
  sendViaWhatsApp: string;
  copyOrderText: string;
  copiedSuccess: string;
  callRestaurant: string;
  addItemsHint: string;
  staffRefPrefix: string;
  orderMsgHeader: string;
  orderMsgItems: string;
  orderMsgTotal: string;
  orderMsgCustomer: string;
  orderMsgPhone: string;
  orderMsgTable: string;
  orderMsgNotes: string;
  decreaseQty: string;
  increaseQty: string;
  tableSpiceLabel: string;
  itemSpiceLabel: string;
  sameAsTable: string;
  changeSpice: string;
  resetSpice: string;
  spicyWarning: string;
  spiceLevels: Record<SpiceLevel, string>;
  categories: Record<CategoryId, string>;
  payOnlineHeading: string;
  khqrAccepted: string;
  payeeLabel: string;
  qrAltText: string;
  saveQrButton: string;
  totalToPayLabel: string;
  paymentShowToggle: string;
  paymentHideToggle: string;
  paymentStepsTitle: string;
  paymentSteps: [string, string, string, string];
  uploadScreenshotLabel: string;
  uploadScreenshotButton: string;
  replaceScreenshot: string;
  removeScreenshot: string;
  screenshotAttachedBadge: string;
  invalidImageError: string;
  screenshotLocalNote: string;
  shareOrderWithScreenshot: string;
  uploadScreenshotReminder: string;
  orderCopiedReminder: string;
  downloadScreenshotButton: string;
  copyOrderShort: string;
  desktopAttachHint: string;
  shareFallbackCopiedNotice: string;
}
