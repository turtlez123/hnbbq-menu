import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ImagePlus,
  Lock,
  QrCode,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { ABA_PAY_INFO } from '../data/translations';
import type { OrderType, UiTranslation } from '../types/menu';
import { formatUsdFromCents } from '../utils/orderFormat';

interface AbaPaySectionProps {
  totalCents: number;
  orderType: OrderType;
  screenshotFile: File | null;
  onSelectScreenshot: (file: File | null) => void;
  t: UiTranslation;
  idPrefix: string;
}

const IMAGE_EXTENSION_RE = /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/i;

function isImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) {
    return true;
  }
  if (!file.type && IMAGE_EXTENSION_RE.test(file.name)) {
    return true;
  }
  return false;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AbaPaySection({
  totalCents,
  orderType,
  screenshotFile,
  onSelectScreenshot,
  t,
  idPrefix,
}: AbaPaySectionProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(
    orderType === 'online' || screenshotFile !== null
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-expand when customer switches to Online order or attaches a screenshot
  useEffect(() => {
    if (orderType === 'online' || screenshotFile !== null) {
      setIsExpanded(true);
    }
  }, [orderType, screenshotFile]);

  // Create and properly revoke preview Object URL
  useEffect(() => {
    if (!screenshotFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(screenshotFile);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [screenshotFile]);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    if (!isImageFile(file)) {
      setUploadError(t.invalidImageError);
      return;
    }

    setUploadError(null);
    onSelectScreenshot(file);
  }

  function handleTriggerUpload() {
    setUploadError(null);
    fileInputRef.current?.click();
  }

  function handleRemove() {
    setUploadError(null);
    onSelectScreenshot(null);
  }

  const formattedTotal = formatUsdFromCents(totalCents);
  const inputId = `${idPrefix}-aba-payment-screenshot`;

  return (
    <section
      aria-labelledby={`${idPrefix}-aba-pay-heading`}
      className="rounded-2xl border border-cyan-400/25 bg-[#0a0f22]/90 p-3.5 sm:p-4 shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
    >
      {/* Header: Title, KHQR accepted, Payee, optional collapse button for Table orders */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/25 via-sky-500/25 to-blue-600/25 ring-1 ring-cyan-400/40 shrink-0">
            <QrCode className="h-4.5 w-4.5 text-cyan-300" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3
              id={`${idPrefix}-aba-pay-heading`}
              className="font-display text-base font-bold tracking-tight text-white leading-snug"
            >
              {t.payOnlineHeading}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-cyan-300/95">
              {t.khqrAccepted}
              <span aria-hidden="true" className="mx-1.5 text-slate-500">
                ·
              </span>
              <span className="text-slate-300">{t.payeeLabel}:</span>{' '}
              <span className="font-semibold tracking-wide text-white">
                {ABA_PAY_INFO.payeeName}
              </span>
            </p>
          </div>
        </div>

        {orderType === 'table' && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-white/[0.06] px-2.5 py-1.5 text-xs font-semibold text-cyan-200 ring-1 ring-white/12 transition-colors hover:bg-white/[0.12] hover:text-white shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            <span>{isExpanded ? t.paymentHideToggle : t.paymentShowToggle}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {isExpanded && (
        <div className="mt-4 flex flex-col gap-4">
          {/* Live Total Amount to Pay + Payee verification box */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-cyan-500/15 via-blue-600/15 to-violet-600/15 px-3.5 py-3 ring-1 ring-cyan-400/30">
            <div>
              <p className="text-xs font-medium text-slate-300">
                {t.totalToPayLabel}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {t.payeeLabel}:{' '}
                <strong className="font-semibold text-white">
                  {ABA_PAY_INFO.payeeName}
                </strong>
              </p>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-price text-2xl sm:text-[1.7rem] font-extrabold tracking-tight text-white">
                {formattedTotal}
              </span>
              <span className="text-xs font-semibold text-cyan-300">USD</span>
            </div>
          </div>

          {/* Clean Designed ABA PAY / KHQR White Card with Generated Vector SVG */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_14px_36px_rgba(0,0,0,0.48)] ring-1 ring-white/90">
            {/* Tidy KHQR / ABA PAY Header */}
            <div className="flex items-center justify-between gap-2 bg-[#005e7c] px-4 py-3 text-white">
              <div className="flex items-baseline gap-1 font-display text-lg font-extrabold tracking-tight">
                <span>ABA</span>
                <span aria-hidden="true" className="text-[#ef4444]">
                  &apos;
                </span>
                <span className="font-bold text-cyan-200">PAY</span>
              </div>
              <span className="rounded-md bg-[#e1232e] px-2.5 py-0.5 font-display text-xs font-extrabold tracking-widest text-white">
                KHQR
              </span>
            </div>

            {/* Generated QR (large & centered on pure white) + Payee Name + Save/Download PNG */}
            <div className="flex flex-col items-center px-4 pt-4 pb-4 sm:px-5 sm:pt-5 sm:pb-5">
              <img
                src={ABA_PAY_INFO.qrSvgPath}
                alt={t.qrAltText}
                width={1037}
                height={1037}
                decoding="async"
                className="block w-full max-w-[272px] aspect-square h-auto select-none"
              />

              <div className="mt-3 w-full border-t border-slate-200/90 pt-3 text-center">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  {t.payeeLabel}
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold tracking-wide text-slate-900">
                  {ABA_PAY_INFO.payeeName}
                </p>
              </div>

              <a
                href={ABA_PAY_INFO.qrDownloadPath}
                download={ABA_PAY_INFO.qrDownloadFilename}
                className="mt-3.5 inline-flex min-h-[44px] w-full max-w-[280px] items-center justify-center gap-2 rounded-xl bg-[#005e7c] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#004c65] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005e7c]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.saveQrButton}</span>
              </a>
            </div>
          </div>

          {/* Short Numbered Instructions (1-4) */}
          <div className="rounded-xl bg-white/[0.03] px-3.5 py-3 ring-1 ring-white/[0.08]">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300/90">
              {t.paymentStepsTitle}
            </p>
            <ol className="mt-2.5 flex flex-col gap-2 text-xs leading-relaxed text-slate-200">
              {t.paymentSteps.map((step, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-md bg-cyan-500/20 font-price text-[11px] font-bold text-cyan-200 ring-1 ring-cyan-400/35 shrink-0"
                  >
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Payment Screenshot Upload Control */}
          <div className="flex flex-col gap-2.5 rounded-xl bg-white/[0.035] p-3 ring-1 ring-white/10">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={inputId}
                className="text-xs font-semibold text-slate-200"
              >
                {t.uploadScreenshotLabel}
              </label>
              {screenshotFile && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.screenshotAttachedBadge}</span>
                </span>
              )}
            </div>

            <input
              ref={fileInputRef}
              id={inputId}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />

            {!screenshotFile ? (
              <button
                type="button"
                onClick={handleTriggerUpload}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-400/45 bg-cyan-500/10 px-4 py-3 text-sm font-semibold text-cyan-100 transition-colors hover:border-cyan-300/75 hover:bg-cyan-500/18 active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <ImagePlus className="h-4.5 w-4.5 text-cyan-300 shrink-0" aria-hidden="true" />
                <span>{t.uploadScreenshotButton}</span>
              </button>
            ) : (
              <div className="flex flex-col gap-2.5 rounded-xl bg-[#070b18]/90 p-2.5 ring-1 ring-emerald-400/35">
                <div className="flex items-center gap-3">
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt={screenshotFile.name}
                      className="h-16 w-16 rounded-lg object-cover ring-1 ring-white/15 shrink-0 bg-slate-900"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-white">
                      {screenshotFile.name}
                    </p>
                    <p className="mt-0.5 font-price text-[11px] text-slate-400">
                      {formatFileSize(screenshotFile.size)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleTriggerUpload}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-white/[0.08] px-3 py-2 text-xs font-semibold text-slate-100 ring-1 ring-white/12 transition-colors hover:bg-white/[0.14] cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
                  >
                    <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.replaceScreenshot}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemove}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 ring-1 ring-rose-400/35 transition-colors hover:bg-rose-500/25 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.removeScreenshot}</span>
                  </button>
                </div>
              </div>
            )}

            {uploadError && (
              <p
                role="alert"
                className="rounded-lg bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200 ring-1 ring-rose-400/35"
              >
                {uploadError}
              </p>
            )}

            <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
              <Lock className="mt-0.5 h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span>{t.screenshotLocalNote}</span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
