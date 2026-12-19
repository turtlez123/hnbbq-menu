import { ChevronUp, ShoppingBag } from 'lucide-react';
import type { UiTranslation } from '../types/menu';
import { formatUsdFromCents } from '../utils/orderFormat';

interface StickyBottomBarProps {
  totalCount: number;
  totalCents: number;
  t: UiTranslation;
  onOpenOrder: () => void;
}

export function StickyBottomBar({
  totalCount,
  totalCents,
  t,
  onOpenOrder,
}: StickyBottomBarProps) {
  const hasItems = totalCount > 0;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2 pointer-events-none">
      <div className="mx-auto max-w-7xl pointer-events-auto">
        <button
          type="button"
          onClick={onOpenOrder}
          className={`flex min-h-[56px] w-full items-center justify-between gap-4 rounded-2xl px-4 py-2.5 backdrop-blur-2xl transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-[0.99] ${
            hasItems
              ? 'bg-[#10152f]/95 ring-1 ring-cyan-400/55 shadow-[0_-4px_30px_rgba(37,99,235,0.28),0_8px_32px_rgba(0,0,0,0.65)]'
              : 'bg-[#0d1022]/92 ring-1 ring-white/12 shadow-[0_8px_28px_rgba(0,0,0,0.6)]'
          }`}
        >
          {/* Left: Total Items count */}
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 transition-all ${
                hasItems
                  ? 'bg-gradient-to-br from-cyan-400 via-blue-500 to-fuchsia-500 text-white shadow-[0_0_16px_rgba(56,189,248,0.4)]'
                  : 'bg-white/[0.06] text-slate-400 ring-1 ring-white/10'
              }`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </div>

            <div className="text-left min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                <span className="font-price">{totalCount}</span>{' '}
                {totalCount === 1 ? t.itemCountSingular : t.itemCountPlural}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {hasItems ? t.viewOrder : t.emptyOrderHint}
              </p>
            </div>
          </div>

          {/* Right: Grand Total in USD + Review cue */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="text-right">
              <span className="block text-[11px] font-medium text-slate-400 leading-none">
                {t.totalLabel}
              </span>
              <span className="font-price mt-0.5 block text-lg font-bold text-cyan-300 leading-tight">
                {formatUsdFromCents(totalCents)}
              </span>
            </div>

            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl shrink-0 ${
                hasItems
                  ? 'bg-gradient-to-r from-blue-500/30 to-fuchsia-500/30 text-white ring-1 ring-cyan-400/40'
                  : 'bg-white/[0.05] text-slate-400'
              }`}
            >
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
