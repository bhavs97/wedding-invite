import type { CSSProperties, ReactNode } from 'react';
import patrikaCoverArchUrl from '../assets/images/refined/cover_arch.webp';
import rbMonogramUrl from '../assets/images/rb_monogram.webp';
import { ALL_INNER_FRAME_URLS, DEFAULT_INNER_FRAME_URL } from '../lib/eventThemes';

export { patrikaCoverArchUrl };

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
 * Delicate botanical SVG overlay hugging the RB monogram:
 * curved sage-green vines draw along the letters, miniature rose/marigold/bluebell
 * blossoms unfurl in staggered waves, and petals flutter outward as the monogram settles.
 */
function BotanicalMonogramOverlay({ variant }: { variant: 'intro' | 'bloom' }) {
  if (variant === 'bloom') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 180 140"
        className="pointer-events-none absolute -inset-3 w-[calc(100%+1.5rem)] h-[calc(100%+1.5rem)] overflow-visible"
      >
        <g className="animate-bloom-soft">
          <circle cx="34" cy="100" r="3" fill="#d396a6" opacity="0.85" />
          <circle cx="146" cy="36" r="2.8" fill="#d4b362" opacity="0.85" />
          <path
            d="M128 24 C132 19, 138 20, 135 27 C132 30, 127 28, 128 24Z"
            fill="#88a68a"
            opacity="0.8"
          />
        </g>
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 170"
      className="pointer-events-none absolute -inset-5 w-[calc(100%+2.5rem)] h-[calc(100%+2.5rem)] overflow-visible"
    >
      {/* Left sage botanical vine curving up along the R stroke */}
      <path
        d="M36 128 C20 96, 26 52, 62 32 C76 24, 92 22, 102 25"
        fill="none"
        stroke="#6f9072"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="animate-vine-draw"
      />
      {/* Right delicate antique-gold & sage vine wrapping around the B loop */}
      <path
        d="M180 116 C198 86, 190 46, 158 28 C142 19, 126 19, 118 24"
        fill="none"
        stroke="#a79258"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="animate-vine-draw"
        style={{ animationDelay: '130ms' }}
      />

      {/* Blooming rosebud #1 on lower left curve */}
      <g className="animate-bloom-pop">
        <ellipse cx="26" cy="96" rx="5.5" ry="3.2" transform="rotate(-38 26 96)" fill="#84a386" />
        <circle cx="33" cy="88" r="5" fill="#d9a1b0" />
        <circle cx="30" cy="84" r="3.8" fill="#c98095" />
        <circle cx="35" cy="86" r="2.2" fill="#f7e8e3" />
      </g>

      {/* Blooming sage leaf + pale marigold bud upper left */}
      <g className="animate-bloom-pop-d1">
        <ellipse cx="56" cy="36" rx="6" ry="2.8" transform="rotate(-24 56 36)" fill="#7a9b7d" />
        <circle cx="64" cy="30" r="4" fill="#e2c268" />
        <circle cx="64" cy="30" r="1.6" fill="#fff8e3" />
      </g>

      {/* Blooming dusty-rose cluster near the bird perch upper right */}
      <g className="animate-bloom-pop-d1">
        <ellipse cx="164" cy="34" rx="6" ry="2.8" transform="rotate(28 164 34)" fill="#7e9e81" />
        <circle cx="155" cy="27" r="4.6" fill="#d697a8" />
        <circle cx="158" cy="24" r="2.6" fill="#f2dce2" />
      </g>

      {/* Soft bluebell bud accent honoring the bird & sangeet blue touch */}
      <g className="animate-bloom-pop-d2">
        <ellipse cx="187" cy="76" rx="5.5" ry="2.7" transform="rotate(55 187 76)" fill="#84a386" />
        <circle cx="188" cy="68" r="4.2" fill="#7094b4" />
        <circle cx="189" cy="66" r="1.8" fill="#eaf1f7" />
      </g>

      {/* Delicate bottom center golden bud */}
      <g className="animate-bloom-pop-d2">
        <ellipse cx="110" cy="142" rx="5" ry="2.5" transform="rotate(-12 110 142)" fill="#7e9e81" />
        <circle cx="116" cy="138" r="3.4" fill="#d4b15d" />
      </g>

      {/* Fluttering detached petals drifting gently upward & outward */}
      <path
        d="M36 74 C40 67, 46 69, 43 76 C40 80, 34 78, 36 74Z"
        fill="#d9a1b0"
        className="animate-petal-a"
      />
      <path
        d="M52 24 C56 17, 62 20, 58 26 C55 29, 50 27, 52 24Z"
        fill="#e3c56e"
        className="animate-petal-c"
      />
      <path
        d="M174 44 C179 37, 185 41, 180 47 C176 50, 172 47, 174 44Z"
        fill="#d9a1b0"
        className="animate-petal-b"
      />
      <path
        d="M188 92 C192 86, 198 89, 194 95 C191 98, 186 96, 188 92Z"
        fill="#88a88a"
        className="animate-petal-b"
        style={{ animationDelay: '240ms' }}
      />
      <path
        d="M138 18 C142 12, 148 14, 145 20 C142 23, 136 21, 138 18Z"
        fill="#7094b4"
        className="animate-petal-c"
        style={{ animationDelay: '160ms' }}
      />
    </svg>
  );
}

/**
 * User's RB watercolor floral monogram (transparent PNG, zero bottom names text).
 * - "intro": ghost fade -> calligraphic diagonal ink sweep -> vine draw & blossoms -> petals flutter -> glide up to header
 * - "bloom": gentle ink sweep & soft blossom twinkle inside the invite
 * - "none": calm static resting state
 */
export function BrandMonogram({
  className = '',
  sizeClass = 'w-24 sm:w-28',
  animate = 'none',
}: {
  className?: string;
  sizeClass?: string;
  animate?: 'intro' | 'bloom' | 'none';
}) {
  if (animate === 'intro') {
    return (
      <div
        className={`relative block shrink-0 animate-logo-stage ${sizeClass} ${className}`}
        style={{ aspectRatio: '560 / 439' }}
      >
        {/* Translucent ghost monogram fading in first (opacity-only to prevent GPU filter color shifts) */}
        <img
          src={rbMonogramUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          draggable={false}
          decoding="sync"
          className="block w-full h-full object-contain select-none pointer-events-none animate-logo-ghost"
        />

        {/* Rich watercolor monogram sweeping diagonally from bottom-left -> top-right */}
        <img
          src={rbMonogramUrl}
          alt="RB monogram"
          referrerPolicy="no-referrer"
          draggable={false}
          decoding="sync"
          className="absolute inset-0 block w-full h-full object-contain select-none pointer-events-none animate-logo-fill"
        />

        {/* Subtle luminous gold sheen gliding over the freshly filled letters */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="animate-logo-sheen absolute inset-y-0 w-1/3"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,248,224,0.65) 50%, transparent 100%)',
            }}
          />
        </div>

        {/* Drawing vines, blooming flowers & fluttering petals */}
        <BotanicalMonogramOverlay variant="intro" />
      </div>
    );
  }

  return (
    <div
      className={`relative block shrink-0 ${sizeClass} ${className}`}
      style={{ aspectRatio: '560 / 439' }}
    >
      <img
        src={rbMonogramUrl}
        alt="RB monogram"
        referrerPolicy="no-referrer"
        draggable={false}
        className={`block w-full h-full object-contain select-none pointer-events-none ${
          animate === 'bloom' ? 'animate-logo-gentle' : ''
        }`}
      />
      {animate === 'bloom' && <BotanicalMonogramOverlay variant="bloom" />}
    </div>
  );
}

/**
 * Quiet decorative corner botanical sprig that glides in as the monogram settles
 * (reminiscent of the illustrated accents entering in the reference screen recording).
 */
export function CornerBotanicalSprig({
  side,
  className = '',
}: {
  side: 'left' | 'right';
  className?: string;
}) {
  const isLeft = side === 'left';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 42 54"
      className={`pointer-events-none w-8 h-10 sm:w-9 sm:h-11 ${
        isLeft ? 'animate-sprig-left' : 'animate-sprig-right -scale-x-100'
      } ${className}`}
    >
      <path
        d="M8 46 C12 30, 18 18, 30 8"
        fill="none"
        stroke="#709073"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <ellipse cx="14" cy="30" rx="6" ry="2.6" transform="rotate(-35 14 30)" fill="#89a98b" />
      <ellipse cx="22" cy="20" rx="5.5" ry="2.4" transform="rotate(-48 22 20)" fill="#78997b" />
      <ellipse cx="18" cy="39" rx="5" ry="2.2" transform="rotate(14 18 39)" fill="#98b499" />
      <circle cx="30" cy="8" r="4" fill="#d497a8" />
      <circle cx="31" cy="7" r="1.8" fill="#f7e6ea" />
      <circle cx="24" cy="14" r="2.6" fill="#d9b760" />
    </svg>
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
        className="font-display italic font-semibold gold-emblem-deep leading-none tracking-[0.03em] select-none whitespace-nowrap"
        style={{ fontSize: 'clamp(1.25rem, 3.4vw, 1.5rem)' }}
      >
        #TheJuneTheory
      </span>
      {showQuote && (
        <p className="mt-1.5 font-display italic font-medium text-[12.5px] sm:text-[13px] leading-[1.42] text-[var(--foreground)] max-w-[270px] text-balance">
          &ldquo;{JUNE_THEORY_QUOTE}&rdquo;
        </p>
      )}
    </div>
  );
}

export function OrnateDivider({
  className = '',
  color,
}: {
  className?: string;
  color?: string;
}) {
  const lineStyle: CSSProperties | undefined = color
    ? { backgroundColor: color }
    : undefined;
  const gemStyle: CSSProperties | undefined = color
    ? { borderColor: color }
    : undefined;

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-2 w-24 mx-auto ${className}`}
    >
      <span className="h-px flex-1 bg-[var(--border-gold)]/70" style={lineStyle} />
      <span
        className="w-1.5 h-1.5 rotate-45 border border-[var(--border-gold)] bg-transparent shrink-0"
        style={gemStyle}
      />
      <span className="h-px flex-1 bg-[var(--border-gold)]/70" style={lineStyle} />
    </div>
  );
}

interface PatrikaLeafProps {
  children: ReactNode;
  showCornerHint?: boolean;
  className?: string;
  contentClassName?: string;
  contentStyle?: CSSProperties;
  /** Custom Mughal watercolor stationery frame URL for this leaf */
  frameUrl?: string;
}

/**
 * Interior invitation leaf framed by the function's bespoke watercolor jharokha arch.
 */
export function PatrikaLeaf({
  children,
  showCornerHint = false,
  className = '',
  contentClassName = '',
  contentStyle,
  frameUrl = DEFAULT_INNER_FRAME_URL,
}: PatrikaLeafProps) {
  return (
    <div
      className={`patrika-leaf relative w-full h-full flex flex-col overflow-hidden ${className}`}
    >
      {/* All 5 theme frames stay mounted & decoded so page turns switch instantaneously with zero 1s glitch */}
      {ALL_INNER_FRAME_URLS.map((url) => {
        const isActive = url === frameUrl;
        return (
          <img
            key={url}
            src={url}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="sync"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover select-none"
            style={{
              opacity: isActive ? 1 : 0,
              zIndex: isActive ? 1 : 0,
            }}
            draggable={false}
          />
        );
      })}

      {/* Softly feathered warm-ivory mist fading to zero on all sides so palaces & lower florals blend naturally with zero hard box edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            'radial-gradient(ellipse 48% 22% at 50% 79%, rgba(252,250,245,0.58) 0%, rgba(252,250,245,0.42) 44%, rgba(252,250,245,0.14) 76%, rgba(252,250,245,0) 100%)',
        }}
      />

      {/* Safe inner zone inside every scalloped arch, clear of top ornaments and softly framed above the palace */}
      <div
        className={`relative z-10 w-full h-full min-h-0 flex flex-col items-center justify-center text-center ${
          contentClassName || 'px-[14%]'
        }`}
        style={{
          textShadow: '0 1px 6px rgba(252,250,245,0.86)',
          ...contentStyle,
        }}
      >
        {children}
      </div>

      {/* Subtle lifted bottom-right paper corner curl cue before the first flip */}
      {showCornerHint && (
        <div
          aria-hidden="true"
          className="animate-corner-hint pointer-events-none absolute bottom-0 right-0 w-12 h-12 z-20"
          style={{
            background:
              'linear-gradient(135deg, transparent 46%, rgba(112,82,42,0.22) 48%, rgba(194,167,98,0.62) 50%, rgba(252,249,243,0.98) 54%, rgba(220,204,194,0.94) 100%)',
          }}
        />
      )}
    </div>
  );
}
