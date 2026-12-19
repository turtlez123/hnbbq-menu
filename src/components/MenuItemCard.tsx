import { useEffect, useState } from 'react';
import { ChevronDown, Flame, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  SPICE_LEVEL_ICONS,
  SPICE_LEVEL_ORDER,
} from '../data/translations';
import type {
  LanguageCode,
  MenuItem,
  SpiceLevel,
  UiTranslation,
} from '../types/menu';
import { formatUsd, formatUsdFromCents, priceToCents } from '../utils/orderFormat';

interface MenuItemCardProps {
  item: MenuItem;
  lang: LanguageCode;
  quantity: number;
  spiceOverride?: SpiceLevel;
  t: UiTranslation;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onChangeSpice: (id: string, level: SpiceLevel | null) => void;
}

export function MenuItemCard({
  item,
  lang,
  quantity,
  spiceOverride,
  t,
  onIncrement,
  onDecrement,
  onChangeSpice,
}: MenuItemCardProps) {
  const [spiceMenuOpen, setSpiceMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const translatedName = item.names[lang];
  const isSelected = quantity > 0;
  const lineTotalCents = priceToCents(item.priceUsd) * quantity;

  useEffect(() => {
    if (!isSelected) {
      setSpiceMenuOpen(false);
    }
  }, [isSelected]);

  return (
    <article
      className={`group relative flex flex-col justify-between gap-3.5 rounded-2xl p-3.5 sm:p-4 backdrop-blur-xl transition-all duration-150 ${
        isSelected
          ? 'bg-[#141936]/85 ring-1 ring-cyan-400/55 shadow-[0_0_28px_rgba(56,189,248,0.16),0_0_16px_rgba(217,70,239,0.12)]'
          : 'bg-[#0e1226]/75 ring-1 ring-white/[0.09] hover:bg-[#121731]/85 hover:ring-violet-400/35'
      }`}
    >
      {/* Top row: Dish photo thumbnail + Translated title (+ Spicy warning) + Staff original menu subtitle + Unit price */}
      <div className="flex items-start gap-3">
        <div className="relative h-[72px] w-[90px] sm:h-[78px] sm:w-[98px] shrink-0 overflow-hidden rounded-xl bg-[#090d1f] ring-1 ring-white/12">
          {imgFailed ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-600/25 via-violet-600/20 to-orange-500/25">
              <Flame className="h-5 w-5 text-orange-300/80" aria-hidden="true" />
            </div>
          ) : (
            <img
              src={item.imageUrl}
              alt={`${item.names.en} (${item.originalName})`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] sm:text-base font-semibold leading-snug tracking-[0.01em] text-white">
              <span>{translatedName}</span>
              {item.isSpicy && (
                <span className="ml-1.5 inline-flex items-center gap-0.5 align-middle text-xs font-semibold text-orange-300 whitespace-nowrap">
                  <span aria-hidden="true">🌶️</span>
                  <span>{t.spicyWarning}</span>
                </span>
              )}
            </h3>
            <p className="mt-1 text-xs sm:text-[13px] font-medium text-slate-400 tracking-[0.01em] truncate">
              {item.originalName}
            </p>
          </div>

          {/* Unit Price */}
          <div className="shrink-0 text-right">
            <span className="font-price text-[15px] sm:text-[17px] font-semibold text-cyan-300">
              {formatUsd(item.priceUsd)}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom row: Line subtotal (when qty > 0) + Quantity stepper */}
      <div className="flex flex-col gap-2.5 pt-1 border-t border-white/[0.06]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            {isSelected ? (
              <div className="flex items-baseline gap-1.5 text-xs sm:text-sm">
                <span className="text-slate-400">{t.subtotalLabel}</span>
                <span className="font-price font-semibold text-fuchsia-300">
                  {formatUsdFromCents(lineTotalCents)}
                </span>
              </div>
            ) : (
              <span className="text-xs text-slate-500">
                {t.categories[item.category]}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onDecrement(item.id)}
              disabled={!isSelected}
              aria-label={`${t.decreaseQty}: ${translatedName}`}
              className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-cyan-400 active:scale-95 ${
                isSelected
                  ? 'bg-white/[0.09] text-slate-100 ring-1 ring-white/15 hover:bg-white/[0.16] cursor-pointer'
                  : 'bg-white/[0.03] text-slate-600 ring-1 ring-white/[0.05] cursor-not-allowed'
              }`}
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>

            <span
              aria-live="polite"
              className={`font-price min-w-[2.25rem] text-center text-base font-bold transition-colors ${
                isSelected ? 'text-white' : 'text-slate-500'
              }`}
            >
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => onIncrement(item.id)}
              aria-label={`${t.increaseQty}: ${translatedName}`}
              className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-cyan-400 active:scale-95 cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-br from-cyan-400 via-blue-500 to-fuchsia-500 text-white shadow-[0_0_18px_rgba(99,102,241,0.45)] hover:brightness-110'
                  : 'bg-gradient-to-br from-blue-600/80 to-violet-600/85 text-white ring-1 ring-blue-400/40 hover:from-cyan-500 hover:to-fuchsia-500 hover:shadow-[0_0_16px_rgba(56,189,248,0.35)]'
              }`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Optional per-item spice override (visible only when quantity > 0) */}
        {isSelected && (
          <div className="flex flex-col gap-2 rounded-xl bg-white/[0.035] px-3 py-2 ring-1 ring-white/[0.07]">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSpiceMenuOpen((prev) => !prev)}
                aria-expanded={spiceMenuOpen}
                className="flex min-h-[34px] min-w-0 flex-1 items-center justify-between gap-2 text-left text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <span className="flex min-w-0 items-center gap-1.5 truncate">
                  <span className="text-slate-400 shrink-0">
                    {t.itemSpiceLabel}:
                  </span>
                  {spiceOverride ? (
                    <span className="font-semibold text-orange-200 truncate">
                      {SPICE_LEVEL_ICONS[spiceOverride]}{' '}
                      {t.spiceLevels[spiceOverride]}
                    </span>
                  ) : (
                    <span className="font-medium text-slate-300 truncate">
                      {t.sameAsTable}
                    </span>
                  )}
                </span>

                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 shrink-0 whitespace-nowrap">
                  <span>{t.changeSpice}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      spiceMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {spiceOverride && (
                <button
                  type="button"
                  onClick={() => {
                    onChangeSpice(item.id, null);
                    setSpiceMenuOpen(false);
                  }}
                  aria-label={`${t.resetSpice}: ${translatedName}`}
                  title={t.resetSpice}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] text-slate-300 ring-1 ring-white/10 transition-colors hover:bg-rose-500/20 hover:text-rose-200 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {spiceMenuOpen && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => {
                    onChangeSpice(item.id, null);
                    setSpiceMenuOpen(false);
                  }}
                  className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                    !spiceOverride
                      ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/55'
                      : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  {t.sameAsTable}
                </button>
                {SPICE_LEVEL_ORDER.map((level) => {
                  const active = spiceOverride === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => {
                        onChangeSpice(item.id, level);
                        setSpiceMenuOpen(false);
                      }}
                      className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-orange-500/35 to-fuchsia-600/30 text-white ring-1 ring-orange-400/70'
                          : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white'
                      }`}
                    >
                      <span aria-hidden="true">{SPICE_LEVEL_ICONS[level]} </span>
                      <span>{t.spiceLevels[level]}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
