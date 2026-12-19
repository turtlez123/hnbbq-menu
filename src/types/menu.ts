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

export interface MenuItem {
  id: string;
  category: Exclude<CategoryId, 'all'>;
  /** Exact text printed on the restaurant's physical menu for staff verification */
  originalName: string;
  /** Exact price in USD as shown on the photo */
  priceUsd: number;
  /** Menu item translated into all 10 tourist languages */
  names: Record<LanguageCode, string>;
}

export interface OrderDetails {
  customerName: string;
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
  customerNameLabel: string;
  customerNamePlaceholder: string;
  tableNumberLabel: string;
  tableNumberPlaceholder: string;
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
  orderMsgTable: string;
  orderMsgNotes: string;
  decreaseQty: string;
  increaseQty: string;
  categories: Record<CategoryId, string>;
}
