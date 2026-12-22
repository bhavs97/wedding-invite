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

export function HumMonogram({ className = '' }: { className?: string }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <span
        lang="hi"
        aria-label="Hum — We"
        className="font-hindi gold-emblem-text leading-none select-none"
        style={{ fontSize: 'clamp(3.2rem, 8vw, 4.5rem)' }}
      >
        हम
      </span>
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
