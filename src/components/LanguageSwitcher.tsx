import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGES } from '../data/translations';
import type { LanguageCode } from '../types/menu';

interface LanguageSwitcherProps {
  currentLang: LanguageCode;
  onSelect: (lang: LanguageCode) => void;
  ariaLabel: string;
}

export function LanguageSwitcher({
  currentLang,
  onSelect,
  ariaLabel,
}: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeLanguage =
    LANGUAGES.find((l) => l.code === currentLang) ?? LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-400/35 bg-[#12162d]/85 px-3.5 py-2 text-sm font-medium text-slate-100 shadow-[0_0_20px_rgba(34,211,238,0.14)] backdrop-blur-xl transition-all duration-150 hover:border-cyan-300/60 hover:bg-[#171c38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Globe className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
        <span className="text-base leading-none" aria-hidden="true">
          {activeLanguage.flag}
        </span>
        <span className="max-w-[110px] truncate">{activeLanguage.nativeName}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform duration-150 shrink-0 ${
            open ? 'rotate-180 text-cyan-300' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute right-0 z-50 mt-2 w-[280px] sm:w-[320px] origin-top-right rounded-2xl border border-violet-400/30 bg-[#0d1022]/95 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.75),0_0_32px_rgba(124,58,237,0.22)] backdrop-blur-2xl"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {LANGUAGES.map((lang) => {
              const isSelected = lang.code === currentLang;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelect(lang.code);
                    setOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                    isSelected
                      ? 'bg-gradient-to-r from-blue-600/35 via-violet-600/35 to-fuchsia-600/30 text-white ring-1 ring-cyan-400/50'
                      : 'text-slate-200 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="text-base leading-none shrink-0" aria-hidden="true">
                      {lang.flag}
                    </span>
                    <span className="truncate font-medium">{lang.nativeName}</span>
                  </span>
                  {isSelected && (
                    <Check className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

interface QuickLanguageRailProps {
  currentLang: LanguageCode;
  onSelect: (lang: LanguageCode) => void;
  ariaLabel: string;
}

export function QuickLanguageRail({
  currentLang,
  onSelect,
  ariaLabel,
}: QuickLanguageRailProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-1"
    >
      {LANGUAGES.map((lang) => {
        const isSelected = lang.code === currentLang;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => onSelect(lang.code)}
            aria-pressed={isSelected}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
              isSelected
                ? 'bg-gradient-to-r from-cyan-500/25 via-blue-500/25 to-violet-500/30 text-white ring-1 ring-cyan-400/60 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/[0.08] hover:bg-white/[0.09] hover:text-white'
            }`}
          >
            <span className="text-sm leading-none" aria-hidden="true">
              {lang.flag}
            </span>
            <span>{lang.nativeName}</span>
          </button>
        );
      })}
    </div>
  );
}
