import { Minus, Plus } from 'lucide-react';
import type { LanguageCode, MenuItem, UiTranslation } from '../types/menu';
import { formatUsd, formatUsdFromCents, priceToCents } from '../utils/orderFormat';

interface MenuItemCardProps {
  item: MenuItem;
  lang: LanguageCode;
  quantity: number;
  t: UiTranslation;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
}

export function MenuItemCard({
  item,
  lang,
  quantity,
  t,
  onIncrement,
  onDecrement,
}: MenuItemCardProps) {
  const translatedName = item.names[lang];
  const isSelected = quantity > 0;
  const lineTotalCents = priceToCents(item.priceUsd) * quantity;

  return (
    <article
      className={`group relative flex flex-col justify-between gap-3.5 rounded-2xl p-4 backdrop-blur-xl transition-all duration-150 ${
        isSelected
          ? 'bg-[#141936]/85 ring-1 ring-cyan-400/55 shadow-[0_0_28px_rgba(56,189,248,0.16),0_0_16px_rgba(217,70,239,0.12)]'
          : 'bg-[#0e1226]/75 ring-1 ring-white/[0.09] hover:bg-[#121731]/85 hover:ring-violet-400/35'
      }`}
    >
      {/* Top row: Translated title + Staff original menu subtitle */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] sm:text-base font-semibold leading-snug tracking-[0.01em] text-white">
            {translatedName}
          </h3>
          <p className="mt-1 text-xs sm:text-[13px] font-medium text-slate-400 tracking-[0.01em]">
            {item.originalName}
          </p>
        </div>

        {/* Unit Price */}
        <div className="shrink-0 text-right">
          <span className="font-price text-base sm:text-[17px] font-semibold text-cyan-300">
            {formatUsd(item.priceUsd)}
          </span>
        </div>
      </div>

      {/* Bottom row: Line subtotal (when qty > 0) + Quantity stepper */}
      <div className="flex items-center justify-between gap-3 pt-1 border-t border-white/[0.06]">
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
    </article>
  );
}
