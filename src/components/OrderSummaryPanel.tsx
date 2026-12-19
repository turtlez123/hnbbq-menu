import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Info,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Send,
  Share2,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { RESTAURANT_INFO, SPICE_LEVEL_ICONS } from '../data/translations';
import type {
  LanguageCode,
  OrderDetails,
  OrderType,
  SpiceLevel,
  UiTranslation,
} from '../types/menu';
import {
  buildOrderMessage,
  buildTelegramShareUrl,
  buildWhatsAppUrl,
  formatUsdFromCents,
  type SelectedLineItem,
} from '../utils/orderFormat';
import { AbaPaySection } from './AbaPaySection';
import { OrderTypeSelector } from './OrderTypeSelector';
import { TableSpiceSelector } from './SpiceSelector';

interface OrderSummaryPanelProps {
  selectedItems: SelectedLineItem[];
  totalCount: number;
  totalCents: number;
  orderType: OrderType;
  tableSpice: SpiceLevel;
  details: OrderDetails;
  paymentScreenshot: File | null;
  lang: LanguageCode;
  t: UiTranslation;
  idPrefix: string;
  onChangeOrderType: (type: OrderType) => void;
  onChangeTableSpice: (level: SpiceLevel) => void;
  onClearItemSpice: (id: string) => void;
  onUpdateDetails: (patch: Partial<OrderDetails>) => void;
  onSelectScreenshot: (file: File | null) => void;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onClearOrder: () => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    return true;
  } catch {
    return false;
  }
}

export function OrderSummaryPanel({
  selectedItems,
  totalCount,
  totalCents,
  orderType,
  tableSpice,
  details,
  paymentScreenshot,
  lang,
  t,
  idPrefix,
  onChangeOrderType,
  onChangeTableSpice,
  onClearItemSpice,
  onUpdateDetails,
  onSelectScreenshot,
  onIncrement,
  onDecrement,
  onClearOrder,
}: OrderSummaryPanelProps) {
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const isEmpty = selectedItems.length === 0;
  const missingTableNumber =
    orderType === 'table' && details.tableNumber.trim() === '';
  const cannotSend = isEmpty || missingTableNumber;

  useEffect(() => {
    if (isEmpty) setConfirmingClear(false);
  }, [isEmpty]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    setShareFeedback(null);
  }, [paymentScreenshot, lang]);

  const orderMessage = cannotSend
    ? ''
    : buildOrderMessage({
        selectedItems,
        totalCents,
        orderType,
        tableSpice,
        details,
        hasPaymentScreenshot: paymentScreenshot !== null,
        lang,
        t,
      });

  const telegramShareHref = cannotSend ? '' : buildTelegramShareUrl(orderMessage);
  const whatsappHref = cannotSend ? '' : buildWhatsAppUrl(orderMessage);

  const supportsWebShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const canShareScreenshotFile = (() => {
    if (
      !supportsWebShare ||
      typeof navigator.canShare !== 'function' ||
      !paymentScreenshot
    ) {
      return false;
    }
    try {
      return navigator.canShare({ files: [paymentScreenshot] });
    } catch {
      return false;
    }
  })();

  async function handleCopyOrder() {
    if (cannotSend) return;
    const ok = await copyTextToClipboard(orderMessage);
    setCopied(ok);
  }

  function handleDownloadScreenshot() {
    if (!paymentScreenshot) return;
    const url = URL.createObjectURL(paymentScreenshot);
    const link = document.createElement('a');
    link.href = url;
    link.download = paymentScreenshot.name || 'aba-payment-screenshot.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function handleShareOrderWithScreenshot() {
    if (cannotSend) return;
    setShareFeedback(null);

    if (paymentScreenshot) {
      if (canShareScreenshotFile) {
        try {
          await navigator.share({
            title: t.orderMsgHeader,
            text: orderMessage,
            files: [paymentScreenshot],
          });
          return;
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') {
            return;
          }
          // Fall through to clipboard fallback if native file share fails
        }
      }

      const ok = await copyTextToClipboard(orderMessage);
      if (ok) setCopied(true);
      setShareFeedback(t.shareFallbackCopiedNotice);
      return;
    }

    // No payment screenshot uploaded yet: gently remind, while still letting customer share or copy
    if (supportsWebShare) {
      setShareFeedback(t.uploadScreenshotReminder);
      try {
        await navigator.share({
          title: t.orderMsgHeader,
          text: orderMessage,
        });
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        const ok = await copyTextToClipboard(orderMessage);
        if (ok) setCopied(true);
        setShareFeedback(t.orderCopiedReminder);
      }
      return;
    }

    const ok = await copyTextToClipboard(orderMessage);
    if (ok) setCopied(true);
    setShareFeedback(t.orderCopiedReminder);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header row */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/25 via-blue-500/25 to-fuchsia-500/25 ring-1 ring-cyan-400/35 shrink-0">
            <ShoppingBag className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold tracking-tight text-white truncate">
              {t.orderSummaryTitle}
            </h2>
            <p className="text-xs text-slate-400">
              {totalCount}{' '}
              {totalCount === 1 ? t.itemCountSingular : t.itemCountPlural}
            </p>
          </div>
        </div>

        {!isEmpty && (
          <div className="flex items-center gap-1.5 shrink-0">
            {confirmingClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearOrder();
                    setConfirmingClear(false);
                  }}
                  className="min-h-[38px] rounded-xl bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-400/50 transition-colors hover:bg-rose-500/30 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.confirmClear}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingClear(false)}
                  className="min-h-[38px] rounded-xl bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.12] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.cancelClear}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingClear(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.clearOrder}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Order Type Selector (Table order vs Online order) */}
      <div className="rounded-2xl bg-white/[0.035] p-3 ring-1 ring-white/[0.08]">
        <OrderTypeSelector
          value={orderType}
          onChange={onChangeOrderType}
          t={t}
          compact
        />
      </div>

      {/* Whole-Table Spice Level Summary & Selector */}
      <div className="rounded-2xl bg-white/[0.035] p-3 ring-1 ring-white/[0.08]">
        <TableSpiceSelector
          value={tableSpice}
          onChange={onChangeTableSpice}
          t={t}
          compact
        />
      </div>

      {/* Selected items list or Empty state */}
      {isEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-5 py-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500/20 via-fuchsia-500/20 to-cyan-500/20 ring-1 ring-white/10">
            <Flame className="h-5 w-5 text-orange-300" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-slate-200">
            {t.emptyOrderTitle}
          </p>
          <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-slate-400">
            {t.emptyOrderHint}
          </p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-white/[0.07] max-h-[290px] overflow-y-auto pr-1">
          {selectedItems.map(({ item, quantity, lineTotalCents, spiceOverride }) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-white leading-snug">
                  <span className="font-price font-semibold text-cyan-300">
                    {quantity} ×{' '}
                  </span>
                  {item.names[lang]}
                </p>
                <p className="mt-0.5 text-xs text-slate-400 truncate">
                  {item.originalName}
                </p>
                {spiceOverride && (
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-orange-200">
                    <span>
                      {t.itemSpiceLabel}: {SPICE_LEVEL_ICONS[spiceOverride]}{' '}
                      {t.spiceLevels[spiceOverride]}
                    </span>
                    <button
                      type="button"
                      onClick={() => onClearItemSpice(item.id)}
                      aria-label={`${t.resetSpice}: ${item.names[lang]}`}
                      title={t.resetSpice}
                      className="inline-flex h-5 w-5 items-center justify-center rounded bg-white/[0.07] text-slate-300 hover:bg-rose-500/25 hover:text-rose-200 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onDecrement(item.id)}
                    aria-label={`${t.decreaseQty}: ${item.names[lang]}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.14] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onIncrement(item.id)}
                    aria-label={`${t.increaseQty}: ${item.names[lang]}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/25 text-cyan-200 ring-1 ring-cyan-400/35 hover:bg-blue-500/40 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <span className="font-price min-w-[3.75rem] text-right text-sm font-semibold text-fuchsia-200">
                  {formatUsdFromCents(lineTotalCents)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Grand Total Row */}
      <div className="flex items-baseline justify-between rounded-2xl bg-gradient-to-r from-blue-600/15 via-violet-600/15 to-fuchsia-600/15 px-4 py-3.5 ring-1 ring-white/10">
        <span className="text-sm font-semibold text-slate-200">
          {t.totalLabel}
        </span>
        <div className="flex items-baseline gap-1.5">
          <span className="font-price text-2xl font-bold text-white">
            {formatUsdFromCents(totalCents)}
          </span>
          <span className="text-xs font-medium text-cyan-300">USD</span>
        </div>
      </div>

      {/* Customer details: Table number (required for Table order) + Name / Phone / Notes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {orderType === 'table' && (
          <div>
            <label
              htmlFor={`${idPrefix}-table-number`}
              className="mb-1.5 block text-xs font-semibold text-cyan-200"
            >
              {t.tableNumberLabel}
            </label>
            <input
              id={`${idPrefix}-table-number`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={details.tableNumber}
              onChange={(e) =>
                onUpdateDetails({ tableNumber: e.target.value })
              }
              placeholder={t.tableNumberPlaceholder}
              required
              aria-invalid={!isEmpty && missingTableNumber}
              className={`min-h-[44px] w-full rounded-xl border bg-[#090c1a]/90 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 ${
                !isEmpty && missingTableNumber
                  ? 'border-orange-400/70 focus:border-orange-400 focus:ring-orange-400/25'
                  : 'border-white/12 focus:border-cyan-400/65 focus:ring-cyan-400/25'
              }`}
            />
          </div>
        )}

        <div>
          <label
            htmlFor={`${idPrefix}-customer-name`}
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            {t.customerNameLabel}
          </label>
          <input
            id={`${idPrefix}-customer-name`}
            type="text"
            value={details.customerName}
            onChange={(e) => onUpdateDetails({ customerName: e.target.value })}
            placeholder={t.customerNamePlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#090c1a]/90 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/65 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
          />
        </div>

        {orderType === 'online' && (
          <div>
            <label
              htmlFor={`${idPrefix}-customer-phone`}
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              {t.customerPhoneLabel}
            </label>
            <input
              id={`${idPrefix}-customer-phone`}
              type="tel"
              inputMode="tel"
              value={details.customerPhone}
              onChange={(e) =>
                onUpdateDetails({ customerPhone: e.target.value })
              }
              placeholder={t.customerPhonePlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#090c1a]/90 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/65 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
            />
          </div>
        )}

        <div className="sm:col-span-2">
          <label
            htmlFor={`${idPrefix}-notes`}
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            {t.notesLabel}
          </label>
          <textarea
            id={`${idPrefix}-notes`}
            rows={2}
            value={details.notes}
            onChange={(e) => onUpdateDetails({ notes: e.target.value })}
            placeholder={t.notesPlaceholder}
            className="w-full resize-none rounded-xl border border-white/12 bg-[#090c1a]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-400/65 focus:outline-none focus:ring-2 focus:ring-cyan-400/25"
          />
        </div>
      </div>

      {/* ABA PAY / KHQR Online Payment & Screenshot Upload */}
      <AbaPaySection
        totalCents={totalCents}
        orderType={orderType}
        screenshotFile={paymentScreenshot}
        onSelectScreenshot={onSelectScreenshot}
        t={t}
        idPrefix={idPrefix}
      />

      {/* Send Order Actions */}
      <div className="flex flex-col gap-2.5">
        {isEmpty ? (
          <p className="text-center text-xs font-medium text-orange-300/90">
            {t.addItemsHint}
          </p>
        ) : missingTableNumber ? (
          <p
            role="alert"
            className="text-center text-xs font-medium text-orange-300"
          >
            {t.tableNumberRequiredHint}
          </p>
        ) : null}

        {/* Primary Share Action: Order + Payment Screenshot */}
        <button
          type="button"
          onClick={handleShareOrderWithScreenshot}
          disabled={cannotSend}
          className={`flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
            cannotSend
              ? 'bg-white/[0.06] text-slate-500 ring-1 ring-white/[0.08] cursor-not-allowed'
              : 'bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 text-white shadow-[0_0_28px_rgba(56,189,248,0.35),0_0_20px_rgba(217,70,239,0.25)] hover:brightness-110 active:scale-[0.99] cursor-pointer'
          }`}
        >
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.shareOrderWithScreenshot}</span>
        </button>

        {shareFeedback && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl bg-amber-500/15 px-3 py-2.5 text-xs leading-relaxed text-amber-100 ring-1 ring-amber-400/35"
          >
            <Info className="mt-0.5 h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span>{shareFeedback}</span>
          </div>
        )}

        {/* Send via Telegram */}
        {cannotSend ? (
          <button
            type="button"
            disabled
            className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-slate-500 ring-1 ring-white/[0.07] cursor-not-allowed whitespace-nowrap"
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.sendViaTelegram}</span>
          </button>
        ) : (
          <a
            href={telegramShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl bg-sky-500/20 px-4 py-2.5 text-sm font-semibold text-sky-100 ring-1 ring-sky-400/45 shadow-[0_0_20px_rgba(56,189,248,0.16)] transition-all duration-150 hover:bg-sky-500/30 hover:text-white active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-sky-400 whitespace-nowrap"
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.sendViaTelegram}</span>
          </a>
        )}

        {/* WhatsApp Send Button */}
        {cannotSend ? (
          <button
            type="button"
            disabled
            className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-slate-500 ring-1 ring-white/[0.07] cursor-not-allowed whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.sendViaWhatsApp}</span>
          </button>
        ) : (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-500/20 px-4 py-2.5 text-sm font-semibold text-emerald-200 ring-1 ring-emerald-400/45 shadow-[0_0_20px_rgba(16,185,129,0.16)] transition-all duration-150 hover:bg-emerald-500/30 hover:text-white active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-emerald-400 whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.sendViaWhatsApp}</span>
          </a>
        )}

        {/* Fallback actions: Download screenshot (when uploaded) + Copy order text */}
        <div
          className={`grid gap-2 ${
            paymentScreenshot ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {paymentScreenshot && (
            <button
              type="button"
              onClick={handleDownloadScreenshot}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-violet-500/20 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-violet-100 ring-1 ring-violet-400/40 transition-colors hover:bg-violet-500/30 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.downloadScreenshotButton}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyOrder}
            disabled={cannotSend}
            className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-cyan-400 ${
              cannotSend
                ? 'bg-white/[0.03] text-slate-500 ring-1 ring-white/[0.06] cursor-not-allowed'
                : copied
                  ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/60 cursor-pointer'
                  : 'bg-white/[0.07] text-slate-200 ring-1 ring-white/12 hover:bg-white/[0.13] hover:text-white cursor-pointer'
            }`}
          >
            {copied ? (
              <Check className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">
              {copied
                ? t.copiedSuccess
                : paymentScreenshot
                  ? t.copyOrderShort
                  : t.copyOrderText}
            </span>
          </button>
        </div>

        {/* Concise guidance for browsers/web links where file auto-attach is unsupported */}
        {(!canShareScreenshotFile && (paymentScreenshot !== null || orderType === 'online')) && (
          <p className="rounded-xl bg-white/[0.03] px-3 py-2 text-[11px] leading-relaxed text-slate-400 ring-1 ring-white/[0.07]">
            {t.desktopAttachHint}
          </p>
        )}

        {/* Direct Telegram @HNSOCHAN & Call 011 46 46 37 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <a
            href={RESTAURANT_INFO.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sky-500/12 px-3 py-2 text-xs sm:text-sm font-medium text-sky-200 ring-1 ring-sky-400/30 transition-colors hover:bg-sky-500/22 hover:text-white whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{RESTAURANT_INFO.telegramHandle}</span>
          </a>

          <a
            href={`tel:${RESTAURANT_INFO.phoneTel}`}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-orange-500/12 px-3 py-2 text-xs sm:text-sm font-medium text-orange-200 ring-1 ring-orange-400/30 transition-colors hover:bg-orange-500/22 hover:text-white whitespace-nowrap"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-price truncate">
              {RESTAURANT_INFO.phoneDisplay}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
