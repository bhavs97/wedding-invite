import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ArrowLeft, ChevronRight, MapPin } from 'lucide-react';
import type { CoupleMeta, GuestRecord, WeddingEvent } from '../types/invite';
import { getPersonalIntroMessage } from '../lib/introMessages';
import {
  BrandMonogram,
  JuneTheoryMark,
  OrnateDivider,
  PatrikaLeaf,
} from './PatrikaShell';

interface InviteDeckProps {
  meta: CoupleMeta;
  guest: GuestRecord;
  events: WeddingEvent[];
  locked?: boolean;
  onBack: () => void;
}

interface TurnState {
  dir: 'forward' | 'backward';
  angle: number;
  animating: boolean;
}

const FLIP_DURATION_MS = 620;

export function InviteDeck({
  meta,
  guest,
  events,
  locked = false,
  onBack,
}: InviteDeckProps) {
  const totalPages = events.length > 0 ? events.length + 2 : 1;
  const [pageIndex, setPageIndex] = useState(0);
  const [hasTurnedOnce, setHasTurnedOnce] = useState(false);
  const [turn, setTurn] = useState<TurnState | null>(null);

  const bookRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    dir: 'forward' | 'backward' | null;
    width: number;
    moved: boolean;
  } | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const clearSettleTimer = () => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearSettleTimer();
  }, []);

  const commitTurn = useCallback(
    (dir: 'forward' | 'backward') => {
      if (locked) return;
      if (dir === 'forward' && pageIndex >= totalPages - 1) return;
      if (dir === 'backward' && pageIndex <= 0) return;

      clearSettleTimer();
      setHasTurnedOnce(true);

      setTurn((prev) => {
        if (prev && prev.dir === dir) {
          return { dir, angle: dir === 'forward' ? -180 : 0, animating: true };
        }
        return {
          dir,
          angle: dir === 'forward' ? 0 : -180,
          animating: false,
        };
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTurn((prev) =>
            prev
              ? {
                  ...prev,
                  angle: prev.dir === 'forward' ? -180 : 0,
                  animating: true,
                }
              : null
          );
        });
      });

      settleTimerRef.current = window.setTimeout(() => {
        setPageIndex((p) =>
          dir === 'forward'
            ? Math.min(p + 1, totalPages - 1)
            : Math.max(p - 1, 0)
        );
        setTurn(null);
        settleTimerRef.current = null;
      }, FLIP_DURATION_MS);
    },
    [pageIndex, totalPages, locked]
  );

  const cancelTurn = useCallback(() => {
    clearSettleTimer();
    setTurn((prev) =>
      prev
        ? {
            ...prev,
            angle: prev.dir === 'forward' ? 0 : -180,
            animating: true,
          }
        : null
    );
    settleTimerRef.current = window.setTimeout(() => {
      setTurn(null);
      settleTimerRef.current = null;
    }, FLIP_DURATION_MS * 0.75);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (locked || turn?.animating) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        commitTurn('forward');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        commitTurn('backward');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commitTurn, turn, locked]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (locked || turn?.animating || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('a, button')) return;
    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      dir: null,
      width: rect.width,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.abs(dx) < 8 && Math.abs(dy) < 8) return;

    if (!drag.dir) {
      if (Math.abs(dy) > Math.abs(dx) * 1.35) {
        drag.active = false;
        return;
      }
      if (dx < 0 && pageIndex < totalPages - 1) {
        drag.dir = 'forward';
      } else if (dx > 0 && pageIndex > 0) {
        drag.dir = 'backward';
      } else {
        return;
      }
    }

    drag.moved = true;
    drag.lastX = e.clientX;
    drag.lastTime = performance.now();

    const progress = Math.max(0, Math.min(1, Math.abs(dx) / (drag.width * 0.85)));
    const angle =
      drag.dir === 'forward'
        ? -progress * 180
        : -180 + progress * 180;

    setHasTurnedOnce(true);
    setTurn({
      dir: drag.dir,
      angle,
      animating: false,
    });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    const rect = bookRef.current?.getBoundingClientRect();
    const dx = e.clientX - drag.startX;

    if (!drag.moved) {
      if (!rect) return;
      const tapRatio = (e.clientX - rect.left) / rect.width;
      if (tapRatio < 0.3 && pageIndex > 0) {
        commitTurn('backward');
      } else if (tapRatio >= 0.3 && pageIndex < totalPages - 1) {
        commitTurn('forward');
      }
      return;
    }

    if (!drag.dir) return;

    const dt = Math.max(performance.now() - drag.lastTime, 16);
    const velocity = Math.abs(e.clientX - drag.lastX) / dt;
    const progress = Math.abs(dx) / drag.width;

    if (progress > 0.2 || velocity > 0.4) {
      commitTurn(drag.dir);
    } else {
      cancelTurn();
    }
  };

  const renderPageContent = (idx: number) => {
    const cleanPrimaryName = guest.displayName.includes('/')
      ? guest.displayName.split('/')[0].trim()
      : guest.displayName;
    const greetingText = guest.greetingLine?.trim() || `Dear ${cleanPrimaryName},`;

    // Page 0: Personalized Greeting Cover Leaf
    if (idx === 0) {
      return (
        <div className="flex flex-col items-center w-full">
          <BrandMonogram className="mb-1.5" sizeClass="w-24 sm:w-28" />

          <JuneTheoryMark className="mb-3" />

          <div className="flex items-center justify-center gap-2 font-serif-caps text-[11.5px] tracking-[0.18em] text-[var(--accent)]">
            <span>{meta.primaryName}</span>
            <span className="text-[9.5px] text-[var(--gold-text)]">&amp;</span>
            <span>{meta.partnerName}</span>
          </div>

          <OrnateDivider className="my-3.5" />

          <p className="font-serif-caps text-[9.5px] tracking-[0.22em] text-[var(--gold-text)] uppercase mb-2">
            {meta.headline}
          </p>

          <h1
            className="font-display font-semibold text-[var(--accent)] leading-[1.1]"
            style={{
              fontSize: 'clamp(1.85rem, 4.6vw, 2.4rem)',
              textWrap: 'balance',
            }}
          >
            {greetingText}
          </h1>

          {guest.familyName && (
            <p className="text-[10.5px] tracking-[0.16em] uppercase text-[var(--sage)] mt-1">
              {guest.familyName} Family
            </p>
          )}

          <p className="mt-3 text-[12.5px] sm:text-[13px] text-[var(--muted)] leading-[1.65] max-w-[255px]">
            {getPersonalIntroMessage(guest)}
          </p>

          {events.length > 0 && (
            <div
              className={`mt-5 inline-flex items-center gap-1.5 font-serif-caps text-[9.5px] tracking-[0.2em] uppercase text-[var(--gold-text)] ${
                !hasTurnedOnce ? 'animate-cue-drift' : 'opacity-70'
              }`}
            >
              <span>Swipe or tap to turn</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          )}
        </div>
      );
    }

    // Final Page: Balanced, well-padded Schedule Summary inside the jharokha arch
    if (events.length > 0 && idx === totalPages - 1) {
      return (
        <div className="flex flex-col items-center justify-between w-full h-full">
          <div className="flex flex-col items-center w-full">
            <p className="font-serif-caps text-[9.5px] tracking-[0.24em] text-[var(--gold-text)] uppercase mb-1">
              Schedule at a Glance
            </p>

            <h2
              className="font-serif-caps font-medium text-[var(--accent)] tracking-[0.12em] leading-[1.2]"
              style={{ fontSize: 'clamp(1.15rem, 3.2vw, 1.38rem)' }}
            >
              {meta.primaryName} &amp; {meta.partnerName}
            </h2>

            <OrnateDivider className="my-3" />
          </div>

          <ul className="w-full max-w-[285px] border-t border-[var(--border)] text-left my-auto">
            {events.map((ev) => (
              <li
                key={ev.id}
                className="border-b border-[var(--border)] py-2.5 flex items-baseline justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-display text-[17.5px] font-medium text-[var(--foreground)] leading-tight">
                    {ev.title}
                  </div>
                  <div className="text-[10.5px] text-[var(--muted)] leading-snug mt-0.5 truncate">
                    {ev.venue}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10.5px] font-medium text-[var(--gold-text)] tabular-nums whitespace-nowrap">
                    {ev.dateLabel.replace(', 2027', '')}
                  </div>
                  {guest.eventNotes?.[ev.id] && (
                    <div className="text-[9.5px] text-[var(--accent)] mt-0.5 uppercase tracking-[0.06em] whitespace-nowrap">
                      {guest.eventNotes[ev.id]}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-3 flex flex-col items-center">
            <p className="text-[11px] sm:text-[11.5px] text-[var(--muted)] leading-relaxed max-w-[250px] text-balance">
              {meta.closingNote}
            </p>
          </div>
        </div>
      );
    }

    // Middle Pages: Individual Invited Celebration Leaf
    const ev = events[idx - 1];
    if (!ev) return null;

    return (
      <div className="flex flex-col items-center w-full">
        <p className="font-serif-caps text-[10px] tracking-[0.26em] text-[var(--gold-text)] tabular-nums mb-2">
          {String(idx).padStart(2, '0')} &middot; {String(events.length).padStart(2, '0')}
        </p>

        <h2
          className="font-serif-caps font-medium text-[var(--accent)] tracking-[0.1em] leading-[1.2]"
          style={{
            fontSize: 'clamp(1.25rem, 3.8vw, 1.65rem)',
            textWrap: 'balance',
          }}
        >
          {ev.title}
        </h2>

        <OrnateDivider className="my-4" />

        <dl className="space-y-3.5 w-full">
          <div>
            <dt className="sr-only">Date</dt>
            <dd className="font-display text-[24px] sm:text-[26px] text-[var(--foreground)] tabular-nums leading-snug">
              {ev.dateLabel}
            </dd>
            {ev.timeLabel && (
              <dd className="text-xs text-[var(--muted)] mt-0.5 tabular-nums">
                {ev.timeLabel}
              </dd>
            )}
          </div>

          <div className="pt-1">
            <dt className="sr-only">Venue</dt>
            <dd className="font-serif-caps text-[11.5px] tracking-[0.14em] uppercase text-[var(--sage)] font-medium">
              {ev.venue}
            </dd>
            {ev.address && (
              <dd className="mt-1.5 text-[11.5px] sm:text-xs text-[var(--muted)] leading-relaxed max-w-[250px] mx-auto">
                {ev.address}
              </dd>
            )}
          </div>
        </dl>

        {ev.mapUrl && (
          <a
            href={ev.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            className="mt-5 min-h-[38px] inline-flex items-center gap-1.5 px-3 text-[10.5px] font-serif-caps tracking-[0.16em] uppercase text-[var(--gold-text)] hover:text-[var(--accent)] border-b border-[var(--border-gold)]/65 hover:border-[var(--accent)] transition-colors whitespace-nowrap"
          >
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>View Location</span>
          </a>
        )}

        {guest.eventNotes?.[ev.id] && (
          <p className="mt-5 border-y border-[var(--border-gold)]/70 py-1.5 px-5 font-serif-caps text-[10px] tracking-[0.2em] uppercase text-[var(--accent)]">
            {guest.eventNotes[ev.id]}
          </p>
        )}

        {ev.note && (
          <p className="mt-4 text-xs text-[var(--muted)] leading-relaxed max-w-[245px]">
            {ev.note}
          </p>
        )}
      </div>
    );
  };

  const underIndex =
    turn?.dir === 'forward'
      ? Math.min(pageIndex + 1, totalPages - 1)
      : turn?.dir === 'backward'
        ? pageIndex
        : pageIndex;

  const turningIndex =
    turn?.dir === 'forward'
      ? pageIndex
      : turn?.dir === 'backward'
        ? Math.max(pageIndex - 1, 0)
        : null;

  const remainingSheetsAfter = Math.max(0, totalPages - 1 - pageIndex);
  const turnProgress = turn ? Math.min(1, Math.max(0, Math.abs(turn.angle) / 180)) : 0;

  return (
    <main className="relative z-10 min-h-[100svh] flex flex-col items-center justify-center px-4 py-8 sm:py-10 select-none">
      {/* Quiet top-left Back button */}
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to name search"
        className="fixed top-4 left-4 z-40 min-h-[44px] px-2.5 inline-flex items-center gap-1.5 font-serif-caps text-[11px] tracking-[0.16em] uppercase text-[var(--muted)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back</span>
      </button>

      {/* Book stage with real 3D perspective */}
      <div
        ref={bookRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative cursor-grab active:cursor-grabbing ${
          locked ? 'animate-invite-emerge' : ''
        }`}
        style={{
          width: 'var(--arch-w)',
          height: 'var(--arch-h)',
          perspective: '1800px',
          touchAction: 'pan-y',
        }}
        role="region"
        aria-roledescription="book"
        aria-label={`Invitation page ${pageIndex + 1} of ${totalPages}`}
      >
        {/* Stacked Patrika leaves peeking behind right edge */}
        {remainingSheetsAfter >= 2 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#e9e0de] border border-[var(--border)]"
            style={{
              transform: 'translate3d(9px, 5px, 0)',
              zIndex: 0,
            }}
          />
        )}
        {remainingSheetsAfter >= 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#f4eeeb] border border-[var(--border-gold)]/60"
            style={{
              transform: 'translate3d(4px, 2.5px, 0)',
              zIndex: 1,
            }}
          />
        )}

        {/* Underlying flat leaf */}
        <div className="absolute inset-0" style={{ zIndex: 2 }}>
          <PatrikaLeaf
            showCornerHint={
              !locked && pageIndex === 0 && !turn && !hasTurnedOnce && totalPages > 1
            }
            contentClassName={
              events.length > 0 && underIndex === totalPages - 1
                ? 'pt-[24%] pb-[13%] px-[13%]'
                : ''
            }
          >
            {renderPageContent(underIndex)}
          </PatrikaLeaf>

          {turn && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to right, rgba(58,38,42,0.2) 0%, rgba(58,38,42,0.05) 30%, transparent 65%)',
                opacity:
                  turn.dir === 'forward'
                    ? (1 - turnProgress) * 0.85
                    : turnProgress * 0.85,
              }}
            />
          )}
        </div>

        {/* Active 3D turning leaf */}
        {turn && turningIndex !== null && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              zIndex: 10,
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
              transform: `rotateY(${turn.angle}deg)`,
              transition: turn.animating
                ? `transform ${FLIP_DURATION_MS}ms cubic-bezier(0.22, 0.85, 0.32, 1)`
                : 'none',
            }}
          >
            <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
              <PatrikaLeaf
                contentClassName={
                  events.length > 0 && turningIndex === totalPages - 1
                    ? 'pt-[24%] pb-[13%] px-[13%]'
                    : ''
                }
              >
                {renderPageContent(turningIndex)}
              </PatrikaLeaf>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to left, rgba(64,40,44,0.14) 0%, rgba(255,255,255,0.2) 40%, rgba(64,40,44,0.07) 100%)',
                  opacity: Math.sin(turnProgress * Math.PI) * 0.72,
                }}
              />
            </div>

            <div
              className="patrika-leaf-back absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-3 border border-[var(--border)]/70"
              />
            </div>
          </div>
        )}
      </div>

      {/* Quiet folio counter beneath the card without shifting vertical center */}
      {totalPages > 1 && (
        <p
          aria-live="polite"
          className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 font-serif-caps text-[10.5px] tracking-[0.26em] text-[var(--gold-text)] tabular-nums pointer-events-none"
        >
          {pageIndex + 1} / {totalPages}
        </p>
      )}
    </main>
  );
}
