import { useEffect, useRef, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { CoupleMeta, GuestRecord, MatchCandidate } from '../types/invite';
import {
  BrandMonogram,
  JUNE_THEORY_QUOTE,
  OrnateDivider,
  jharokhaDoorUrl,
  jharokhaLotusCoverUrl,
} from './PatrikaShell';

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
  /** When true, the entire screen splits down the center into 2 halves swinging open in 3D */
  isOpening: boolean;
  onOpenComplete: () => void;
}

function renderDateLabel(label: string) {
  const upper = label.toUpperCase();
  const parts = upper.split(/(\b\d+(?:ST|ND|RD|TH)\b)/g);
  return parts.map((part, idx) => {
    const match = part.match(/^(\d+)(ST|ND|RD|TH)$/);
    if (match) {
      return (
        <span key={idx}>
          {match[1]}
          <sup>{match[2]}</sup>
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function DoorHalfArtwork({ side }: { side: 'left' | 'right' }) {
  const isLeft = side === 'left';
  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-full overflow-hidden ${
        isLeft
          ? 'border-r border-[var(--border-gold)]/70 shadow-[10px_0_32px_-10px_rgba(48,30,34,0.4)]'
          : 'border-l border-[var(--border-gold)]/70 shadow-[-10px_0_32px_-10px_rgba(48,30,34,0.4)]'
      }`}
    >
      {/* Seamless dusty-blush diamond trellis gatefold cardstock filling half the viewport */}
      <img
        src={jharokhaDoorUrl}
        alt=""
        referrerPolicy="no-referrer"
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover select-none"
      />

      {/* Centered 3:4 lotus jharokha window split seamlessly down the exact 50vw center seam */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 overflow-hidden ${
          isLeft ? 'right-0' : 'left-0'
        }`}
        style={{
          width: 'calc(var(--arch-w) / 2)',
          height: 'var(--arch-h)',
        }}
      >
        <img
          src={jharokhaLotusCoverUrl}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute top-0 h-full max-w-none object-cover select-none"
          style={{
            width: 'var(--arch-w)',
            left: isLeft ? '0' : 'auto',
            right: isLeft ? 'auto' : '0',
          }}
        />

        {/* Soft seamless ivory veil blooming from the center — no hard box edges */}
        <div
          className="absolute top-0 h-full pointer-events-none"
          style={{
            width: 'var(--arch-w)',
            left: isLeft ? '0' : 'auto',
            right: isLeft ? 'auto' : '0',
            background:
              'radial-gradient(ellipse 66% 56% at 50% 51%, rgba(252,250,246,0.93) 0%, rgba(252,250,246,0.8) 50%, rgba(252,250,246,0.22) 78%, rgba(252,250,246,0) 100%)',
          }}
        />

        {/* Fine antique-gold outer frame hairline around the arch window */}
        <div
          className={`absolute inset-0 border-y border-[var(--border-gold)]/75 ${
            isLeft ? 'border-l' : 'border-r'
          }`}
        />
      </div>

      {/* Delicate outer edge hairline framing the gatefold screen */}
      <div
        className={`pointer-events-none absolute inset-y-3 sm:inset-y-4 ${
          isLeft ? 'left-3 sm:left-4 right-0 border-y border-l' : 'right-3 sm:right-4 left-0 border-y border-r'
        } border-[var(--border-gold)]/40`}
      />

      {/* Tiny antique-gold diamond clasp centered on the parting seam */}
      <div
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${
          isLeft ? '-right-2' : '-left-2'
        } w-4 h-4 rotate-45 border border-[var(--border-gold)] bg-[#f4e3ae] shadow-sm`}
      />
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

  useEffect(() => {
    if (mode === 'lookup' && window.innerWidth >= 1024 && noMatchQuery) {
      inputRef.current?.focus();
    }
  }, [mode, noMatchQuery]);

  useEffect(() => {
    if (!isOpening) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onOpenComplete();
      return;
    }
    const timer = window.setTimeout(() => {
      onOpenComplete();
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [isOpening, onOpenComplete]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(query);
  };

  return (
    <div
      className="fixed inset-0 z-30 overflow-hidden"
      style={{ perspective: '2200px' }}
    >
      {/* Subtle golden radiance blooming through the opening seam */}
      {isOpening && (
        <div
          aria-hidden="true"
          className="animate-door-glow pointer-events-none fixed inset-0 z-10"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(247,228,176,0.75) 0%, rgba(247,228,176,0) 64%)',
          }}
        />
      )}

      {/* Left half of the screen — swings open outward in 3D */}
      <div
        className="royal-door-left fixed top-0 left-0 w-1/2 h-full z-20"
        style={{
          transform: isOpening ? 'rotateY(-108deg)' : 'rotateY(0deg)',
          pointerEvents: 'none',
        }}
      >
        <DoorHalfArtwork side="left" />
      </div>

      {/* Right half of the screen — swings open outward in 3D */}
      <div
        className="royal-door-right fixed top-0 right-0 w-1/2 h-full z-20"
        style={{
          transform: isOpening ? 'rotateY(108deg)' : 'rotateY(0deg)',
          pointerEvents: 'none',
        }}
      >
        <DoorHalfArtwork side="right" />
      </div>

      {/* Interactive content locked to the EXACT same --arch-w / --arch-h box as the doors */}
      <main
        className={`relative z-30 w-full h-full flex items-center justify-center transition-opacity duration-200 ${
          isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div
          className="flex flex-col items-center justify-center text-center px-[9%] pt-[20%] pb-[9%]"
          style={{
            width: 'var(--arch-w)',
            height: 'var(--arch-h)',
          }}
        >
          {mode === 'neutral' && (
            <div className="flex flex-col items-center">
              <BrandMonogram className="mb-4" sizeClass="w-28 sm:w-32" />
              <p className="font-serif-caps text-[10px] tracking-[0.24em] text-[var(--gold-text)] uppercase mb-2.5">
                Personal Invitation
              </p>
              <p className="text-sm text-[var(--muted)] leading-relaxed max-w-[230px]">
                Please open the personal invitation link shared with you.
              </p>
            </div>
          )}

          {mode === 'lookup' && meta && (
            <div className="flex flex-col items-center w-full">
              {/* Transparent RB monogram resting directly on the luminous arch veil */}
              <BrandMonogram
                className="animate-fade-up mb-2 sm:mb-3"
                sizeClass="w-[88px] sm:w-[116px]"
              />

              {/* Unboxed royal couple typography — zero heavy yellow boxes */}
              <div className="animate-fade-up-delay-1 flex flex-col items-center leading-none">
                <h1
                  className="font-serif-caps font-medium tracking-[0.18em] text-[var(--accent)] uppercase"
                  style={{ fontSize: 'clamp(1.35rem, 3.8vw, 1.85rem)' }}
                >
                  {meta.primaryName}
                </h1>
                <span className="my-1 sm:my-1.5 font-display italic text-[15px] sm:text-[17px] tracking-[0.06em] text-[var(--gold-text)]">
                  weds
                </span>
                <h1
                  className="font-serif-caps font-medium tracking-[0.18em] text-[var(--accent)] uppercase"
                  style={{ fontSize: 'clamp(1.35rem, 3.8vw, 1.85rem)' }}
                >
                  {meta.partnerName}
                </h1>
              </div>

              <OrnateDivider className="animate-fade-up-delay-1 my-3 sm:my-4" />

              {/* Shared #TheJuneTheory note flowing directly on the card */}
              <div className="animate-fade-up-delay-2 flex flex-col items-center">
                <span className="font-display italic font-semibold gold-emblem-text text-[15px] sm:text-[17px] tracking-[0.03em] leading-none">
                  #TheJuneTheory
                </span>
                <p className="mt-1.5 font-display italic text-[12px] sm:text-[13px] leading-[1.38] text-[var(--foreground)]/85 max-w-[260px] text-balance">
                  &ldquo;{JUNE_THEORY_QUOTE}&rdquo;
                </p>
              </div>

              {/* Clean unboxed wedding dates & city */}
              <p className="animate-fade-up-delay-2 mt-3 sm:mt-3.5 font-serif-caps text-[10px] sm:text-[10.5px] tracking-[0.15em] text-[var(--gold-text)] tabular-nums">
                {renderDateLabel(meta.dateLabel)}
                <span className="mx-1.5 opacity-60">&middot;</span>
                <span className="text-[var(--sage)]">{meta.locationLabel}</span>
              </p>

              {/* Single serene hairline input & burgundy CTA */}
              <form
                onSubmit={handleSubmit}
                className="animate-fade-up-delay-3 mt-3.5 sm:mt-5 w-full max-w-[225px]"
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
                  className="w-full min-h-[38px] bg-transparent border-b border-[var(--border-gold)] focus:border-[var(--accent)] text-center text-[14px] sm:text-[15px] text-[var(--foreground)] placeholder:text-[var(--muted)]/80 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={query.trim().length < 2}
                  className="mt-3.5 sm:mt-4 min-h-[40px] inline-flex items-center justify-center gap-2 px-6 py-2 bg-[var(--accent)] text-[#fcfaf6] font-serif-caps text-[10.5px] tracking-[0.2em] uppercase hover:bg-[var(--accent-hover)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Open Invite</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                {noMatchQuery && (
                  <p
                    role="alert"
                    className="mt-2.5 text-[11px] text-[var(--danger)] leading-snug"
                  >
                    We couldn&rsquo;t find &ldquo;{noMatchQuery}&rdquo;. Try your full name or surname.
                  </p>
                )}
              </form>
            </div>
          )}

          {mode === 'disambiguate' && (
            <div className="animate-fade-up flex flex-col items-center justify-between w-full max-w-[290px] h-full py-2">
              <div className="flex flex-col items-center">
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

              <div className="w-full max-h-[250px] overflow-y-auto border-t border-[var(--border)] my-2">
                {candidates.map(({ guest }) => (
                  <button
                    key={guest.id}
                    type="button"
                    onClick={() => onSelectCandidate(guest)}
                    className="w-full min-h-[46px] py-2 px-2 flex items-center justify-between gap-3 border-b border-[var(--border)] text-left group hover:bg-[var(--accent-soft)]/60 transition-colors cursor-pointer"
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
