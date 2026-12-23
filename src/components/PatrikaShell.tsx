import type { ReactNode } from 'react';
import jharokhaInnerUrl from '../assets/images/jharokha_arch_inner_1798029451507.jpg';
import jharokhaLotusCoverUrl from '../assets/images/jharokha_lotus_cover_1798029999954.jpg';
import jharokhaDoorUrl from '../assets/images/jharokha_door_panel_1798029452168.jpg';
import rbMonogramUrl from '../assets/images/rb_monogram.png';

export { jharokhaLotusCoverUrl, jharokhaDoorUrl };

/**
 * Shared quote explaining #TheJuneTheory — stays identical across both Bhavya and Rajvi links.
 */
export const JUNE_THEORY_QUOTE =
  'They call it the June Theory — when one unexpected June quietly shifts your whole life. Ours began the day we met, and everything meaningful in our story started there.';

export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none jharokha-ambient"
    />
  );
}

/**
 * User's RB watercolor floral monogram as a true transparent PNG (with zero bottom names text).
 */
export function BrandMonogram({
  className = '',
  sizeClass = 'w-24 sm:w-28',
}: {
  className?: string;
  sizeClass?: string;
}) {
  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <img
        src={rbMonogramUrl}
        alt="RB monogram"
        referrerPolicy="no-referrer"
        draggable={false}
        className={`${sizeClass} h-auto object-contain select-none pointer-events-none`}
      />
    </div>
  );
}

export function JuneTheoryMark({
  className = '',
  showQuote = false,
}: {
  className?: string;
  showQuote?: boolean;
}) {
  return (
    <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>
      <span
        aria-label="#TheJuneTheory"
        className="font-display italic font-semibold gold-emblem-text leading-none tracking-[0.03em] select-none whitespace-nowrap"
        style={{ fontSize: 'clamp(1.25rem, 3.4vw, 1.5rem)' }}
      >
        #TheJuneTheory
      </span>
      {showQuote && (
        <p className="mt-1.5 font-display italic text-[12.5px] sm:text-[13px] leading-[1.42] text-[var(--foreground)]/85 max-w-[270px] text-balance">
          &ldquo;{JUNE_THEORY_QUOTE}&rdquo;
        </p>
      )}
    </div>
  );
}

export function OrnateDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-2 w-24 mx-auto ${className}`}
    >
      <span className="h-px flex-1 bg-[var(--border-gold)]/70" />
      <span className="w-1.5 h-1.5 rotate-45 border border-[var(--border-gold)] bg-transparent shrink-0" />
      <span className="h-px flex-1 bg-[var(--border-gold)]/70" />
    </div>
  );
}

interface PatrikaLeafProps {
  children: ReactNode;
  showCornerHint?: boolean;
  className?: string;
  contentClassName?: string;
}

/**
 * Interior invitation leaf framed by the custom Rajasthani jharokha lotus-damask arch.
 */
export function PatrikaLeaf({
  children,
  showCornerHint = false,
  className = '',
  contentClassName = '',
}: PatrikaLeafProps) {
  return (
    <div
      className={`patrika-leaf relative w-full h-full flex flex-col overflow-hidden ${className}`}
    >
      <img
        src={jharokhaInnerUrl}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover select-none"
        draggable={false}
      />

      {/* Safe inner zone inside the scalloped gold arch, below lanterns and above foliage */}
      <div
        className={`relative z-10 w-full h-full flex flex-col items-center justify-center text-center px-[14%] pt-[26%] pb-[12%] ${contentClassName}`}
      >
        {children}
      </div>

      {/* Whisper-quiet bottom-right page curl hint before the first flip */}
      {showCornerHint && (
        <div
          aria-hidden="true"
          className="animate-corner-hint pointer-events-none absolute bottom-0 right-0 w-10 h-10 z-20"
          style={{
            background:
              'linear-gradient(135deg, transparent 48%, rgba(193,160,90,0.42) 49%, rgba(252,250,246,0.96) 54%, rgba(214,200,174,0.88) 100%)',
          }}
        />
      )}
    </div>
  );
}
