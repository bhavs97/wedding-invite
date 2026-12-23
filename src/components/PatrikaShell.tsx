import type { ReactNode } from 'react';
import patrikaFrameUrl from '../assets/images/patrika_botanical_frame_1797973338860.jpg';
import patrikaBackdropUrl from '../assets/images/patrika_outer_backdrop_1797973339263.jpg';
import floralSprigUrl from '../assets/images/patrika_floral_sprig_1797973339907.jpg';

export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[var(--background)]"
    >
      <img
        src={patrikaBackdropUrl}
        alt=""
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover opacity-90"
      />
    </div>
  );
}

export function FloralSprig({ className = 'w-28' }: { className?: string }) {
  return (
    <img
      src={floralSprigUrl}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      className={`mx-auto h-auto object-contain mix-blend-multiply opacity-90 select-none pointer-events-none ${className}`}
    />
  );
}

const JUNE_THEORY_QUOTES = [
  'They say whatever finds you in June was never meant to be temporary — we met in June, and never stopped.',
  'Some months pass; June rewrites the story. Two paths crossed and quietly found their forever.',
  'The quiet belief that what begins in June is meant to stay — that month gave us each other.',
  'We met in June, when everything felt unhurried and certain — and somehow, it still does.',
  'Proof that the best stories need no grand plan — just a chance meeting in June.',
  'In the theory of June, every coincidence leans toward love. It brought us here.',
];

const SESSION_JUNE_QUOTE =
  JUNE_THEORY_QUOTES[Math.floor(Math.random() * JUNE_THEORY_QUOTES.length)];

export function HumMonogram({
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
        style={{ fontSize: 'clamp(1.6rem, 4.4vw, 2.05rem)' }}
      >
        #TheJuneTheory
      </span>
      {showQuote && (
        <p className="mt-2 font-display italic text-[13px] leading-[1.45] text-[var(--muted)] max-w-[245px]">
          &ldquo;{SESSION_JUNE_QUOTE}&rdquo;
        </p>
      )}
    </div>
  );
}

interface PatrikaLeafProps {
  children: ReactNode;
  showCornerHint?: boolean;
  className?: string;
}

export function PatrikaLeaf({
  children,
  showCornerHint = false,
  className = '',
}: PatrikaLeafProps) {
  return (
    <div
      className={`patrika-leaf relative w-full h-full flex flex-col justify-center overflow-hidden ${className}`}
    >
      {/* Watercolor botanical Patrika border image */}
      <img
        src={patrikaFrameUrl}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover select-none"
        draggable={false}
      />

      {/* Safe inner content area kept clear of corner florals and zari borders */}
      <div className="relative z-10 w-full px-12 py-14 sm:px-14 sm:py-16 text-center">
        {children}
      </div>

      {/* Whisper-quiet bottom-right page curl hint before the first flip */}
      {showCornerHint && (
        <div
          aria-hidden="true"
          className="animate-corner-hint pointer-events-none absolute bottom-0 right-0 w-10 h-10 z-20"
          style={{
            background:
              'linear-gradient(135deg, transparent 48%, rgba(186,155,88,0.38) 49%, rgba(252,251,248,0.96) 54%, rgba(214,200,174,0.88) 100%)',
          }}
        />
      )}
    </div>
  );
}
