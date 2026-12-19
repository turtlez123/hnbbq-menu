import { Smartphone, UtensilsCrossed } from 'lucide-react';
import type { OrderType, UiTranslation } from '../types/menu';

interface OrderTypeSelectorProps {
  value: OrderType;
  onChange: (type: OrderType) => void;
  t: UiTranslation;
  compact?: boolean;
}

export function OrderTypeSelector({
  value,
  onChange,
  t,
  compact = false,
}: OrderTypeSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <span
        className={`font-semibold text-slate-200 ${
          compact ? 'text-xs' : 'text-xs sm:text-sm'
        }`}
      >
        {t.orderTypeLabel}
      </span>

      <div
        role="radiogroup"
        aria-label={t.orderTypeLabel}
        className="grid grid-cols-2 gap-1.5 rounded-xl bg-white/[0.04] p-1 ring-1 ring-white/[0.08]"
      >
        <button
          type="button"
          role="radio"
          aria-checked={value === 'table'}
          onClick={() => onChange('table')}
          className={`flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
            compact ? 'min-h-[42px] px-2.5 py-2 text-xs' : 'min-h-[46px] px-3 py-2 text-xs sm:text-sm'
          } ${
            value === 'table'
              ? 'bg-gradient-to-r from-cyan-500/30 via-blue-600/35 to-violet-600/35 text-white ring-1 ring-cyan-400/65 shadow-[0_0_18px_rgba(34,211,238,0.25)]'
              : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
          }`}
        >
          <UtensilsCrossed className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.orderTypeTable}</span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={value === 'online'}
          onClick={() => onChange('online')}
          className={`flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
            compact ? 'min-h-[42px] px-2.5 py-2 text-xs' : 'min-h-[46px] px-3 py-2 text-xs sm:text-sm'
          } ${
            value === 'online'
              ? 'bg-gradient-to-r from-violet-600/35 via-fuchsia-600/35 to-blue-600/35 text-white ring-1 ring-fuchsia-400/65 shadow-[0_0_18px_rgba(217,70,239,0.25)]'
              : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
          }`}
        >
          <Smartphone className="h-4 w-4 text-fuchsia-300 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.orderTypeOnline}</span>
        </button>
      </div>
    </div>
  );
}
