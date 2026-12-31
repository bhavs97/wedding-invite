import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { CoupleMeta, GuestRecord, MatchCandidate } from '../types/invite';
import { resolvePublicAssetUrl } from '../lib/publicAsset';
import {
  BrandMonogram,
  CornerBotanicalSprig,
  JUNE_THEORY_QUOTE,
  OrnateDivider,
  patrikaCoverArchUrl,
} from './PatrikaShell';

const COVER_SUNSET_PHOTO_URL = resolvePublicAssetUrl(
  'assets/aistudio/1N5A1165_Large_33cc47e8.webp'
);

interface GatefoldIntroProps {
  meta?: CoupleMeta;
  mode: 'lookup' | 'disambiguate' | 'neutral';
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: (query: string) => void;
  noMatchQuery: string | null;
  candidates: MatchCandidate[];
  onSelectCandidate: (guest: GuestRecord) => void;
  onBackFromDisambiguate: () => void;
  /** When true, the entire screen splits into two proper 3D palace doors opening slowly over ~2.2s */
  isOpening: boolean;
  onOpenComplete: () => void;
}

const DOORWAY_PETALS: Array<{
  left: string;
  top: string;
  color: string;
  size: number;
  delay: string;
  dx: string;
  dy: string;
  rot: string;
}> = [
  { left: '47%', top: '46%', color: '#d699aa', size: 12, delay: '180ms', dx: '-90px', dy: '-145px', rot: '-125deg' },
  { left: '53%', top: '48%', color: '#e2c36b', size: 11, delay: '260ms', dx: '96px', dy: '-130px', rot: '140deg' },
  { left: '49%', top: '54%', color: '#84a386', size: 10, delay: '320ms', dx: '-70px', dy: '95px', rot: '-80deg' },
  { left: '51%', top: '52%', color: '#d699aa', size: 13, delay: '400ms', dx: '82px', dy: '-165px', rot: '165deg' },
  { left: '46%', top: '58%', color: '#e2c36b', size: 10, delay: '470ms', dx: '-115px', dy: '-85px', rot: '-140deg' },
  { left: '54%', top: '42%', color: '#7896b3', size: 10, delay: '520ms', dx: '110px', dy: '-90px', rot: '115deg' },
  { left: '48%', top: '39%', color: '#8aa88c', size: 11, delay: '600ms', dx: '-58px', dy: '-170px', rot: '-95deg' },
  { left: '52%', top: '60%', color: '#cfa0ae', size: 11, delay: '660ms', dx: '66px', dy: '80px', rot: '90deg' },
];

function DoorHalfArtwork({
  side,
  isOpening,
}: {
  side: 'left' | 'right';
  isOpening: boolean;
}) {
  const isLeft = side === 'left';
  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-full overflow-hidden bg-[#faf8f5] ${
        isOpening
          ? isLeft
            ? 'border-r border-[#bfa568]/75 shadow-[18px_0_46px_-10px_rgba(78,62,48,0.34)]'
            : 'border-l border-[#bfa568]/75 shadow-[-18px_0_46px_-10px_rgba(78,62,48,0.34)]'
          : ''
      }`}
    >
      {/* Centered 3:4 baby-pink lotus, airy coconut palm frond & ivory marble chhatri arch on clean pearl doors */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 overflow-hidden bg-[#faf8f5] ${
          isLeft ? 'right-0' : 'left-0'
        }`}
        style={{
          width: 'calc(var(--cover-w) / 2)',
          height: 'var(--cover-h)',
        }}
      >
        <img
          src={patrikaCoverArchUrl}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          loading="eager"
          decoding="sync"
          className="absolute top-0 h-full max-w-none object-cover select-none"
          style={{
            width: 'var(--cover-w)',
            left: isLeft ? '0' : 'auto',
            right: isLeft ? 'auto' : '0',
          }}
        />

        {/* Stronger, smoothly feathered portrait oval pearl veil covering all text while framing coconut fronds & chhatris */}
        <div
          className="absolute top-0 h-full pointer-events-none"
          style={{
            width: 'var(--cover-w)',
            left: isLeft ? '0' : 'auto',
            right: isLeft ? 'auto' : '0',
            background:
              'radial-gradient(ellipse 60% 56% at 50% 54%, rgba(253,251,249,0.92) 0%, rgba(253,251,249,0.88) 42%, rgba(253,251,249,0.74) 62%, rgba(253,251,249,0.42) 80%, rgba(253,251,249,0.12) 92%, rgba(253,251,249,0) 100%)',
          }}
        />

        {/* Fine antique champagne-gold outer frame hairline around the arch window */}
        <div
          className={`absolute inset-0 border-y border-[#bfa568]/65 ${
            isLeft ? 'border-l' : 'border-r'
          }`}
        />
      </div>

      {/* Physical 3D door-edge thickness bevel visible as the door swings open */}
      <div
        className={`pointer-events-none absolute top-0 h-full w-2 ${
          isLeft ? 'right-0' : 'left-0'
        }`}
        style={{
          background: isLeft
            ? 'linear-gradient(to left, #b8984c 0%, #e4cf98 55%, #f5e9c8 100%)'
            : 'linear-gradient(to right, #b8984c 0%, #e4cf98 55%, #f5e9c8 100%)',
          opacity: isOpening ? 0.92 : 0,
          transition: 'opacity 320ms ease-out',
        }}
      />

      {/* Delicate antique brass ring handles appearing along the door seam when opening */}
      <div
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${
          isLeft ? 'right-3' : 'left-3'
        } w-2.5 h-6 rounded-full border border-[#c2a762]/80 bg-gradient-to-b from-[#f0dfa8] to-[#b8954a] shadow-sm transition-opacity duration-300`}
        style={{ opacity: isOpening ? 0.92 : 0 }}
      />

      {/* Directional shading darkening each door face as it swings away from light */}
      {isOpening && (
        <div
          className="animate-door-shade pointer-events-none absolute inset-0"
          style={{
            background: isLeft
              ? 'linear-gradient(to right, rgba(72,54,56,0.38) 0%, rgba(72,54,56,0.08) 65%, transparent 100%)'
              : 'linear-gradient(to left, rgba(72,54,56,0.38) 0%, rgba(72,54,56,0.08) 65%, transparent 100%)',
          }}
        />
      )}

      {/* Subtle golden sheen sweeping across each door panel as it turns */}
      {isOpening && (
        <div
          className="animate-door-sheen pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, transparent 24%, rgba(255,246,216,0.58) 50%, transparent 76%)',
          }}
        />
      )}
    </div>
  );
}

export function GatefoldIntro({
  meta,
  mode,
  query,
  onQueryChange,
  onSubmit,
  noMatchQuery,
  candidates,
  onSelectCandidate,
  onBackFromDisambiguate,
  isOpening,
  onOpenComplete,
}: GatefoldIntroProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [doorsSwinging, setDoorsSwinging] = useState(false);

  useEffect(() => {
    if (mode === 'lookup' && window.innerWidth >= 1024 && noMatchQuery) {
      inputRef.current?.focus();
    }
  }, [mode, noMatchQuery]);

  useEffect(() => {
    if (!isOpening) {
      setDoorsSwinging(false);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onOpenComplete();
      return;
    }
    let innerRaf = 0;
    const outerRaf = requestAnimationFrame(() => {
      innerRaf = requestAnimationFrame(() => {
        setDoorsSwinging(true);
      });
    });
    const timer = window.setTimeout(() => {
      onOpenComplete();
    }, 2400);
    return () => {
      cancelAnimationFrame(outerRaf);
      cancelAnimationFrame(innerRaf);
      window.clearTimeout(timer);
    };
  }, [isOpening, onOpenComplete]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(query);
  };

  return (
    <div
      className="fixed inset-0 z-30 overflow-hidden"
      style={isOpening ? { perspective: '1400px' } : undefined}
    >
      {/* Receding soft shadows, sunlit glow & drifting petals behind the parting palace doors */}
      {isOpening && (
        <>
          <div
            aria-hidden="true"
            className="animate-edge-shadow-left pointer-events-none fixed inset-y-0 left-0 w-1/2 z-10"
            style={{
              background:
                'linear-gradient(to left, rgba(72,54,56,0.3) 0%, rgba(72,54,56,0.06) 55%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="animate-edge-shadow-right pointer-events-none fixed inset-y-0 right-0 w-1/2 z-10"
            style={{
              background:
                'linear-gradient(to right, rgba(72,54,56,0.3) 0%, rgba(72,54,56,0.06) 55%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="animate-door-glow pointer-events-none fixed inset-0 z-10"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(255,244,214,0.86) 0%, rgba(226,204,210,0.4) 38%, rgba(255,244,214,0) 70%)',
            }}
          />
          {/* Drifting blush, sage, bluebell & gold petals floating out as the doors part */}
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
            {DOORWAY_PETALS.map((p, idx) => (
              <svg
                key={idx}
                viewBox="0 0 18 14"
                className="animate-door-petal absolute"
                style={
                  {
                    left: p.left,
                    top: p.top,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    animationDelay: p.delay,
                    '--drift-x': p.dx,
                    '--drift-y': p.dy,
                    '--drift-rot': p.rot,
                  } as CSSProperties
                }
              >
                <path
                  d="M2 7 C5 1, 14 1, 16 7 C14 13, 5 13, 2 7Z"
                  fill={p.color}
                  opacity="0.92"
                />
              </svg>
            ))}
          </div>
        </>
      )}

      {/* Unbroken seamless cover sheet when closed (zero subpixel vertical seam down the middle on any phone); switches to split 3D doors on open */}
      {!isOpening ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-20 flex items-center justify-center pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, #faf2f3 0%, #fbf6f6 28%, #faf7f5 72%, #f1efe9 100%)',
          }}
        >
          <div
            className="relative overflow-hidden bg-[#faf8f5] shadow-[0_18px_48px_-20px_rgba(92,66,68,0.22)]"
            style={{
              width: 'var(--cover-w)',
              height: 'var(--cover-h)',
            }}
          >
            <img
              src={patrikaCoverArchUrl}
              alt=""
              referrerPolicy="no-referrer"
              draggable={false}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              className="block w-full h-full object-cover select-none"
            />
            {/* Unclipped full-frame pearl veil keeping lower text crisp while leaving the upper arch natural */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  mode === 'lookup'
                    ? 'radial-gradient(ellipse 72% 32% at 50% 70%, rgba(253,251,249,0.92) 0%, rgba(253,251,249,0.82) 44%, rgba(253,251,249,0.48) 72%, rgba(253,251,249,0) 100%)'
                    : mode === 'disambiguate'
                      ? 'radial-gradient(ellipse 76% 52% at 50% 54%, rgba(253,251,249,0.97) 0%, rgba(253,251,249,0.93) 50%, rgba(253,251,249,0.76) 72%, rgba(253,251,249,0.34) 88%, rgba(253,251,249,0) 100%)'
                      : 'radial-gradient(ellipse 68% 44% at 50% 56%, rgba(253,251,249,0.94) 0%, rgba(253,251,249,0.88) 44%, rgba(253,251,249,0.70) 66%, rgba(253,251,249,0.34) 84%, rgba(253,251,249,0) 100%)',
              }}
            />
            <div className="absolute inset-0 border border-[#bfa568]/60 pointer-events-none" />
          </div>
        </div>
      ) : (
        <>
          {/* Left physical palace door — swings slowly outward over 2.2s */}
          <div
            className="royal-door-left royal-door-opening fixed top-0 left-0 w-1/2 h-full z-20"
            style={{
              transform: doorsSwinging ? 'rotateY(-106deg)' : 'rotateY(0deg)',
              pointerEvents: 'none',
            }}
          >
            <DoorHalfArtwork side="left" isOpening={true} />
          </div>

          {/* Right physical palace door — swings slowly outward over 2.2s */}
          <div
            className="royal-door-right royal-door-opening fixed top-0 right-0 w-1/2 h-full z-20"
            style={{
              transform: doorsSwinging ? 'rotateY(106deg)' : 'rotateY(0deg)',
              pointerEvents: 'none',
            }}
          >
            <DoorHalfArtwork side="right" isOpening={true} />
          </div>
        </>
      )}

      {/* Interactive content flex-centered on exact integer pixels to avoid subpixel text blur */}
      <main
        className={`fixed inset-0 z-30 flex items-center justify-center transition-opacity duration-300 ${
          isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div
          style={{
            width: 'var(--cover-w)',
            height: 'var(--cover-h)',
            boxSizing: 'border-box',
            paddingTop:
              mode === 'lookup'
                ? 'calc(var(--cover-h) * 0.182)'
                : mode === 'disambiguate'
                  ? 'calc(var(--cover-h) * 0.275)'
                  : 'calc(var(--cover-h) * 0.305)',
            paddingBottom:
              mode === 'disambiguate'
                ? 'calc(var(--cover-h) * 0.14)'
                : 'calc(var(--cover-h) * 0.085)',
            paddingLeft: '20px',
            paddingRight: '20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: mode === 'lookup' ? 'flex-start' : 'center',
            textAlign: 'center',
            overflow: 'hidden',
          }}
        >
          {mode === 'neutral' && (
            <div
              style={{
                width: 'calc(var(--cover-w) - 48px)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <BrandMonogram
                animate="intro"
                className="mb-4"
                sizeClass="w-24 sm:w-28"
              />
              <p className="animate-fade-up-delay-1 font-serif-caps text-[10px] tracking-[0.24em] text-[var(--gold-text)] uppercase mb-2.5">
                Personal Invitation
              </p>
              <p
                className="animate-fade-up-delay-2 text-sm text-[var(--muted)] leading-relaxed"
                style={{ width: 'min(240px, calc(var(--cover-w) - 56px))' }}
              >
                Please open the personal invitation link shared with you.
              </p>
            </div>
          )}

          {mode === 'lookup' && meta && (
            <div
              style={{
                width: 'calc(var(--cover-w) - 40px)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* Sunset closeup masked to a true feathered Mughal ogee arch, backed by a softly blurred bokeh echo filling the full arch width */}
              <div className="animate-fade-up-fast-1 relative flex flex-col items-center shrink-0">
                {/* Ambient blurred echo of the exact same photo filling the full scalloped gold arch behind the sharp portrait */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-0"
                  style={{
                    top: '-4px',
                    width: 'calc(var(--cover-w) * 0.78)',
                    height: 'calc(var(--cover-h) * 0.29)',
                  }}
                >
                  <svg
                    viewBox="0 0 320 240"
                    className="block w-full h-full select-none"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <filter
                        id="ambientArchMaskBlur"
                        filterUnits="userSpaceOnUse"
                        x="-40"
                        y="-40"
                        width="400"
                        height="320"
                      >
                        <feGaussianBlur stdDeviation="11" />
                      </filter>
                      <filter
                        id="ambientPhotoBlur"
                        filterUnits="userSpaceOnUse"
                        x="-24"
                        y="-24"
                        width="368"
                        height="288"
                      >
                        <feGaussianBlur stdDeviation="14" />
                      </filter>
                      <linearGradient id="ambientBottomFade" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="white" stopOpacity="1" />
                        <stop offset="62%" stopColor="white" stopOpacity="0.95" />
                        <stop offset="84%" stopColor="white" stopOpacity="0.42" />
                        <stop offset="98%" stopColor="white" stopOpacity="0" />
                      </linearGradient>
                      <mask
                        id="ambientShapeMask"
                        maskUnits="userSpaceOnUse"
                        x="0"
                        y="0"
                        width="320"
                        height="240"
                      >
                        <path
                          d="M160 14 C188 28, 224 40, 256 66 C282 88, 298 114, 300 148 L300 226 L20 226 L20 148 C22 114, 38 88, 64 66 C96 40, 132 28, 160 14 Z"
                          fill="white"
                          filter="url(#ambientArchMaskBlur)"
                        />
                      </mask>
                      <mask
                        id="ambientFadeMask"
                        maskUnits="userSpaceOnUse"
                        x="0"
                        y="0"
                        width="320"
                        height="240"
                      >
                        <rect
                          x="0"
                          y="0"
                          width="320"
                          height="240"
                          fill="url(#ambientBottomFade)"
                        />
                      </mask>
                    </defs>
                    <g mask="url(#ambientFadeMask)">
                      <g mask="url(#ambientShapeMask)" opacity="0.86">
                        <image
                          href={COVER_SUNSET_PHOTO_URL}
                          x="-24"
                          y="-24"
                          width="368"
                          height="288"
                          preserveAspectRatio="xMidYMin slice"
                          filter="url(#ambientPhotoBlur)"
                        />
                        <rect x="0" y="0" width="320" height="240" fill="#fdf6ef" opacity="0.22" />
                      </g>
                    </g>
                  </svg>
                </div>

                {/* Crisp foreground portrait — exact approved size & alignment untouched */}
                <div
                  className="relative z-10"
                  style={{
                    width: 'clamp(172px, 47vw, 204px)',
                    height: 'clamp(182px, 25dvh, 218px)',
                  }}
                >
                  <svg
                    viewBox="0 0 204 218"
                    role="img"
                    aria-label={`${meta.primaryName} and ${meta.partnerName}`}
                    className="block w-full h-full select-none"
                  >
                    <defs>
                      <filter
                        id="coverArchBlur"
                        filterUnits="userSpaceOnUse"
                        x="-32"
                        y="-32"
                        width="268"
                        height="282"
                      >
                        <feGaussianBlur stdDeviation="8" />
                      </filter>
                      <linearGradient id="coverArchBottomFade" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="white" stopOpacity="1" />
                        <stop offset="68%" stopColor="white" stopOpacity="1" />
                        <stop offset="86%" stopColor="white" stopOpacity="0.48" />
                        <stop offset="99%" stopColor="white" stopOpacity="0" />
                      </linearGradient>
                      {/* True Mughal ogee arch contour with soft Gaussian feathered edges */}
                      <mask
                        id="coverArchShapeMask"
                        maskUnits="userSpaceOnUse"
                        x="0"
                        y="0"
                        width="204"
                        height="218"
                      >
                        <path
                          d="M102 16 C118 32, 146 38, 166 56 C181 70, 189 86, 189 108 L189 204 L15 204 L15 108 C15 86, 23 70, 38 56 C58 38, 86 32, 102 16 Z"
                          fill="white"
                          filter="url(#coverArchBlur)"
                        />
                      </mask>
                      {/* Pure alpha dissolve along the lower base behind the RB crest seal */}
                      <mask
                        id="coverArchFadeMask"
                        maskUnits="userSpaceOnUse"
                        x="0"
                        y="0"
                        width="204"
                        height="218"
                      >
                        <rect
                          x="0"
                          y="0"
                          width="204"
                          height="218"
                          fill="url(#coverArchBottomFade)"
                        />
                      </mask>
                    </defs>
                    <g mask="url(#coverArchFadeMask)">
                      <image
                        href={COVER_SUNSET_PHOTO_URL}
                        x="0"
                        y="0"
                        width="204"
                        height="218"
                        preserveAspectRatio="xMidYMin slice"
                        mask="url(#coverArchShapeMask)"
                      />
                    </g>
                  </svg>
                </div>

                {/* Enlarged ivory crest seal holding the RB monogram dead-center beneath the arch photo */}
                <div className="-mt-8 relative z-20 w-[66px] h-[66px] sm:w-[74px] sm:h-[74px] rounded-full bg-[#fcfaf5]/95 border border-[#bfa568]/80 shadow-[0_7px_18px_-6px_rgba(78,56,48,0.28)] flex items-center justify-center">
                  <BrandMonogram
                    animate="bloom"
                    sizeClass="w-[50px] sm:w-[56px]"
                  />
                </div>
              </div>

              {/* Symmetrical 3-column grid locking "weds" exactly under the RB crest seal center */}
              <div
                className="animate-fade-up-fast-1"
                style={{
                  width: 'min(352px, calc(var(--cover-w) - 24px))',
                  marginTop: 'clamp(5px, 0.9vh, 10px)',
                  display: 'grid',
                  gridTemplateColumns: '1fr auto 1fr',
                  alignItems: 'center',
                  columnGap: '5px',
                  flexShrink: 0,
                  textShadow:
                    '0 1px 8px rgba(253,251,249,0.98), 0 0 16px rgba(253,251,249,0.92)',
                }}
              >
                <div className="flex items-center justify-end gap-1 min-w-0">
                  <CornerBotanicalSprig side="left" className="shrink-0 w-6 h-8 sm:w-7 sm:h-9" />
                  <h1
                    className="font-serif-caps font-semibold tracking-[0.11em] text-[var(--accent)] uppercase leading-none whitespace-nowrap"
                    style={{ fontSize: 'clamp(0.98rem, 3.4vw, 1.24rem)' }}
                  >
                    {meta.primaryName}
                  </h1>
                </div>
                <span
                  className="font-display italic font-medium text-[var(--sage)] leading-none text-center px-0.5 translate-y-[1px]"
                  style={{ fontSize: 'clamp(0.84rem, 2.6vw, 1rem)' }}
                >
                  weds
                </span>
                <div className="flex items-center justify-start gap-1 min-w-0">
                  <h1
                    className="font-serif-caps font-semibold tracking-[0.11em] text-[var(--accent)] uppercase leading-none whitespace-nowrap"
                    style={{ fontSize: 'clamp(0.98rem, 3.4vw, 1.24rem)' }}
                  >
                    {meta.partnerName}
                  </h1>
                  <CornerBotanicalSprig side="right" className="shrink-0 w-6 h-8 sm:w-7 sm:h-9" />
                </div>
              </div>

              {/* Shared #TheJuneTheory note with subtle luminous pearl halo */}
              <div
                className="animate-fade-up-fast-2"
                style={{
                  width: 'min(296px, calc(var(--cover-w) - 48px))',
                  marginTop: 'clamp(6px, 1vh, 11px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flexShrink: 0,
                  textShadow:
                    '0 1px 8px rgba(253,251,249,0.98), 0 0 16px rgba(253,251,249,0.92)',
                }}
              >
                <span
                  className="font-display italic font-bold gold-emblem-deep tracking-[0.03em] leading-none"
                  style={{ fontSize: 'clamp(0.94rem, 3vw, 1.12rem)' }}
                >
                  #TheJuneTheory
                </span>
                <p
                  className="font-display italic font-semibold text-[#2c211f]"
                  style={{
                    width: 'min(288px, calc(var(--cover-w) - 48px))',
                    marginTop: '3px',
                    fontSize: 'clamp(11px, 2.5vw, 12.8px)',
                    lineHeight: 1.32,
                    textAlign: 'center',
                  }}
                >
                  &ldquo;{JUNE_THEORY_QUOTE}&rdquo;
                </p>
              </div>

              {/* Minimal hairline input & dead-center dusty mauve-rose CTA */}
              <form
                onSubmit={handleSubmit}
                className="animate-fade-up-fast-2"
                style={{
                  width: 'min(228px, calc(var(--cover-w) - 68px))',
                  marginTop: 'clamp(8px, 1.3vh, 14px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flexShrink: 0,
                }}
                noValidate
              >
                <label htmlFor="guest-name-input" className="sr-only">
                  Your name or family name
                </label>
                <input
                  ref={inputRef}
                  id="guest-name-input"
                  type="text"
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  autoCapitalize="words"
                  enterKeyHint="go"
                  className="bg-transparent border-b border-[var(--border-gold)] focus:border-[var(--accent)] text-center text-[14px] sm:text-[15px] text-[var(--foreground)] placeholder:text-[var(--muted)]/45 focus:outline-none transition-colors"
                  style={{
                    display: 'block',
                    width: '100%',
                    boxSizing: 'border-box',
                    minHeight: '32px',
                  }}
                />
                <button
                  type="submit"
                  disabled={query.trim().length < 2}
                  className="min-h-[38px] px-6 py-2 bg-[var(--accent)] text-[#fbf8f3] font-serif-caps text-[10.5px] tracking-[0.2em] uppercase hover:bg-[var(--accent-hover)] disabled:opacity-65 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    marginTop: '10px',
                    marginLeft: 'auto',
                    marginRight: 'auto',
                  }}
                >
                  <span>Open Invite</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                {noMatchQuery && (
                  <p
                    role="alert"
                    className="mt-2 text-[11px] text-[var(--danger)] leading-snug"
                    style={{ width: '100%', textAlign: 'center' }}
                  >
                    We couldn&rsquo;t find &ldquo;{noMatchQuery}&rdquo;. Try your full name or surname.
                  </p>
                )}
              </form>
            </div>
          )}

          {mode === 'disambiguate' && (
            <div
              className="animate-fade-up-fast-1 flex flex-col items-center justify-center gap-3 w-full max-h-full py-2"
              style={{
                width: 'min(290px, calc(var(--cover-w) - 56px))',
                textShadow:
                  '0 1px 8px rgba(253,251,249,0.98), 0 0 16px rgba(253,251,249,0.92)',
              }}
            >
              <div className="flex flex-col items-center shrink-0">
                <p className="font-serif-caps text-[9.5px] tracking-[0.24em] text-[var(--gold-text)] uppercase mb-1">
                  Confirm Your Name
                </p>
                <h2
                  className="font-display font-medium text-[var(--accent)] leading-[1.12] mb-1"
                  style={{ fontSize: 'clamp(1.6rem, 4vw, 2rem)' }}
                >
                  Did you mean&hellip;
                </h2>
                <p className="text-[11.5px] text-[var(--muted)]">
                  Select your name for &ldquo;{query.trim()}&rdquo;
                </p>
                <OrnateDivider className="mt-3" />
              </div>

              <div className="w-full flex-1 min-h-0 max-h-[250px] overflow-y-auto border-t border-[var(--border)]">
                {candidates.map(({ guest }) => (
                  <button
                    key={guest.id}
                    type="button"
                    onClick={() => onSelectCandidate(guest)}
                    className="w-full min-h-[46px] py-2 px-2 flex items-center justify-between gap-3 border-b border-[var(--border)] text-left group hover:bg-[var(--accent-soft)]/70 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-display text-[19px] text-[var(--foreground)] leading-snug">
                        {guest.displayName.includes('/')
                          ? (() => {
                              const [primary, ...rest] = guest.displayName
                                .split('/')
                                .map((s) => s.trim())
                                .filter(Boolean);
                              return rest.length > 0
                                ? `${primary} (${rest.join(', ')})`
                                : primary;
                            })()
                          : guest.displayName}
                      </div>
                      {guest.familyName && (
                        <div className="text-[10.5px] text-[var(--sage)]">
                          {guest.familyName} Family
                        </div>
                      )}
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onBackFromDisambiguate}
                className="min-h-[40px] inline-flex items-center gap-2 font-serif-caps text-[10.5px] tracking-[0.18em] uppercase text-[var(--muted)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
