import {
  ABA_PAY_INFO,
  RESTAURANT_INFO,
  SPICE_LEVEL_ICONS,
  UI_TRANSLATIONS,
} from '../data/translations';
import type {
  LanguageCode,
  MenuItem,
  OrderDetails,
  SpiceLevel,
  UiTranslation,
} from '../types/menu';

export interface SelectedLineItem {
  item: MenuItem;
  quantity: number;
  lineTotalCents: number;
  spiceOverride?: SpiceLevel;
}

export function priceToCents(priceUsd: number): number {
  return Math.round(priceUsd * 100);
}

export function formatUsdFromCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatUsd(priceUsd: number): string {
  return `$${(Math.round(priceUsd * 100) / 100).toFixed(2)}`;
}

export function formatSpiceForKitchen(
  level: SpiceLevel,
  lang: LanguageCode
): string {
  const enLabel = UI_TRANSLATIONS.en.spiceLevels[level];
  const icon = SPICE_LEVEL_ICONS[level];
  if (lang === 'en') {
    return `${enLabel} (${icon})`;
  }
  const localizedLabel = UI_TRANSLATIONS[lang].spiceLevels[level];
  return `${enLabel} (${icon}) [${localizedLabel}]`;
}

export function formatOrderTypeForKitchen(
  orderType: 'table' | 'online',
  lang: LanguageCode
): string {
  const enLabel =
    orderType === 'table'
      ? UI_TRANSLATIONS.en.orderTypeTable
      : UI_TRANSLATIONS.en.orderTypeOnline;
  if (lang === 'en') {
    return enLabel;
  }
  const localizedLabel =
    orderType === 'table'
      ? UI_TRANSLATIONS[lang].orderTypeTable
      : UI_TRANSLATIONS[lang].orderTypeOnline;
  return `${enLabel} [${localizedLabel}]`;
}

export function buildOrderMessage(params: {
  selectedItems: SelectedLineItem[];
  totalCents: number;
  orderType: 'table' | 'online';
  tableSpice: SpiceLevel;
  details: OrderDetails;
  hasPaymentScreenshot: boolean;
  lang: LanguageCode;
  t: UiTranslation;
}): string {
  const {
    selectedItems,
    totalCents,
    orderType,
    tableSpice,
    details,
    hasPaymentScreenshot,
    lang,
    t,
  } = params;

  const trimmedName = details.customerName.trim();
  const trimmedPhone = details.customerPhone.trim();
  const trimmedTable = details.tableNumber.trim();
  const trimmedNotes = details.notes.trim();
  const formattedTotal = formatUsdFromCents(totalCents);

  const lines: string[] = [
    t.orderMsgHeader,
    `Tel: ${RESTAURANT_INFO.phoneDisplay} | Telegram: ${RESTAURANT_INFO.telegramHandle}`,
    `Order type: ${formatOrderTypeForKitchen(orderType, lang)}`,
  ];

  if (orderType === 'table' && trimmedTable) {
    lines.push(`Table: ${trimmedTable}`);
  }

  lines.push(`Table Spice Level: ${formatSpiceForKitchen(tableSpice, lang)}`);
  lines.push('------------------------------');
  lines.push(`${t.orderMsgItems}:`);

  for (const { item, quantity, lineTotalCents, spiceOverride } of selectedItems) {
    const displayName = item.names[lang];
    const staffLabel =
      displayName !== item.originalName ? ` (${item.originalName})` : '';
    const overrideSuffix = spiceOverride
      ? ` | Spice: ${formatSpiceForKitchen(spiceOverride, lang)}`
      : '';
    lines.push(
      `${quantity} x ${displayName}${staffLabel} — ${formatUsd(item.priceUsd)} = ${formatUsdFromCents(lineTotalCents)}${overrideSuffix}`
    );
  }

  lines.push('------------------------------');
  lines.push(`${t.orderMsgTotal}: ${formattedTotal} USD`);
  lines.push('');
  lines.push('Payment: ABA PAY (KHQR)');
  lines.push(`Payee: ${ABA_PAY_INFO.payeeName}`);
  lines.push(`Amount to pay: ${formattedTotal}`);
  lines.push(
    `Payment screenshot: ${hasPaymentScreenshot ? 'attached' : 'not attached'}`
  );

  if (trimmedName || trimmedPhone || trimmedNotes) {
    lines.push('');
    if (trimmedName) lines.push(`${t.orderMsgCustomer}: ${trimmedName}`);
    if (trimmedPhone) lines.push(`${t.orderMsgPhone}: ${trimmedPhone}`);
    if (trimmedNotes) lines.push(`${t.orderMsgNotes}: ${trimmedNotes}`);
  }

  return lines.join('\n');
}

export function buildTelegramShareUrl(orderText: string): string {
  const encodedText = encodeURIComponent(orderText);
  return `https://t.me/share/url?url=${encodeURIComponent(RESTAURANT_INFO.telegramUrl)}&text=${encodedText}`;
}

export function buildWhatsAppUrl(orderText: string): string {
  const encodedText = encodeURIComponent(orderText);
  return `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodedText}`;
}
