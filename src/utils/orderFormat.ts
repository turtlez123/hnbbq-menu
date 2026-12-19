import { RESTAURANT_INFO } from '../data/translations';
import type { LanguageCode, MenuItem, OrderDetails, UiTranslation } from '../types/menu';

export interface SelectedLineItem {
  item: MenuItem;
  quantity: number;
  lineTotalCents: number;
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

export function buildOrderMessage(params: {
  selectedItems: SelectedLineItem[];
  totalCents: number;
  details: OrderDetails;
  lang: LanguageCode;
  t: UiTranslation;
}): string {
  const { selectedItems, totalCents, details, lang, t } = params;

  const lines: string[] = [
    t.orderMsgHeader,
    `Tel: ${RESTAURANT_INFO.phoneDisplay} | Telegram: ${RESTAURANT_INFO.telegramHandle}`,
    '------------------------------',
    `${t.orderMsgItems}:`,
  ];

  for (const { item, quantity, lineTotalCents } of selectedItems) {
    const displayName = item.names[lang];
    const staffLabel =
      displayName !== item.originalName ? ` (${item.originalName})` : '';
    lines.push(
      `${quantity} x ${displayName}${staffLabel} — ${formatUsd(item.priceUsd)} = ${formatUsdFromCents(lineTotalCents)}`
    );
  }

  lines.push('------------------------------');
  lines.push(`${t.orderMsgTotal}: ${formatUsdFromCents(totalCents)} USD`);

  const trimmedName = details.customerName.trim();
  const trimmedTable = details.tableNumber.trim();
  const trimmedNotes = details.notes.trim();

  if (trimmedName || trimmedTable || trimmedNotes) {
    lines.push('');
    if (trimmedName) lines.push(`${t.orderMsgCustomer}: ${trimmedName}`);
    if (trimmedTable) lines.push(`${t.orderMsgTable}: ${trimmedTable}`);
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
