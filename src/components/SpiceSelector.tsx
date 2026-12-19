import {
  SPICE_LEVEL_ICONS,
  SPICE_LEVEL_ORDER,
} from '../data/translations';
import type { SpiceLevel, UiTranslation } from '../types/menu';

interface TableSpiceSelectorProps {
  value: SpiceLevel;
  onChange: (level: SpiceLevel) => void;
  t: UiTranslation;
  compact?: boolean;
}

const ACTIVE_LEVEL_STYLES: Record<SpiceLevel, string> = {
  no_chili:
    'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/65 shadow-[0_0_18px_rgba(34,211,238,0.25)]',
  mild:
    'bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/65 shadow-[0_0_18px_rgba(251,191,36,0.22)]',
  medium:
    'bg-gradient-to-r from-orange-500/30 to-amber-500/25 text-white ring-1 ring-orange-400/75 shadow-[0_0_20px_rgba(249,115,22,0.3)]',
  hot:
    'bg-gradient-to-r from-orange-600/35 to-rose-600/30 text-white ring-1 ring-rose-400/75 shadow-[0_0_20px_rgba(244,63,94,0.3)]',
  extra_hot:
    'bg-gradient-to-r from-rose-600/40 via-fuchsia-600/35 to-orange-500/35 text-white ring-1 ring-fuchsia-400/80 shadow-[0_0_24px_rgba(217,70,239,0.34)]',
};

export function TableSpiceSelector({
  value,
  onChange,
  t,
  compact = false,
}: TableSpiceSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`font-semibold text-slate-200 ${
            compact ? 'text-xs' : 'text-xs sm:text-sm'
          }`}
        >
          {t.tableSpiceLabel}
        </span>
        <span className="text-xs font-medium text-orange-200 whitespace-nowrap shrink-0">
          {SPICE_LEVEL_ICONS[value]} {t.spiceLevels[value]}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label={t.tableSpiceLabel}
        className={
          compact
            ? 'grid grid-cols-5 gap-1'
            : 'grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2'
        }
      >
        {SPICE_LEVEL_ORDER.map((level) => {
          const isSelected = value === level;
          return (
            <button
              key={level}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(level)}
              className={`flex flex-col items-center justify-center rounded-xl transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                compact
                  ? 'min-h-[44px] px-1 py-1.5 text-center'
                  : 'min-h-[52px] px-2.5 py-2 text-center'
              } ${
                isSelected
                  ? ACTIVE_LEVEL_STYLES[level]
                  : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/[0.09] hover:bg-white/[0.09] hover:text-white'
              }`}
            >
              <span
                className={`leading-none ${
                  compact ? 'text-[11px]' : 'text-xs sm:text-[13px]'
                }`}
                aria-hidden="true"
              >
                {SPICE_LEVEL_ICONS[level]}
              </span>
              <span
                className={`mt-1 font-medium leading-tight whitespace-nowrap truncate max-w-full ${
                  compact ? 'text-[10px]' : 'text-xs'
                }`}
              >
                {t.spiceLevels[level]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
