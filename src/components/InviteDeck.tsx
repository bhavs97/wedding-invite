import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ArrowLeft, ChevronRight, MapPin } from 'lucide-react';
import type { CoupleMeta, GuestRecord, WeddingEvent } from '../types/invite';
import {
  ALL_INNER_FRAME_URLS,
  DEFAULT_INNER_FRAME_URL,
  FAMILY_FRAME_URL,
  INTRO_FRAME_URL,
  getEventTheme,
} from '../lib/eventThemes';
import {
  BrandMonogram,
  JuneTheoryMark,
  OrnateDivider,
  PatrikaLeaf,
} from './PatrikaShell';

interface InviteDeckProps {
  meta: CoupleMeta;
  guest: GuestRecord;
  introMessage: string;
  events: WeddingEvent[];
  locked?: boolean;
  onBack: () => void;
}

interface TurnState {
  dir: 'forward' | 'backward';
  angle: number;
  animating: boolean;
}

const FLIP_DURATION_MS = 560;

export function InviteDeck({
  meta,
  guest,
  introMessage,
  events,
  locked = false,
  onBack,
}: InviteDeckProps) {
  const hasFamilyCard = Boolean(meta.familyCard);
  const eventStartIdx = hasFamilyCard ? 2 : 1;
  const totalPages =
    events.length > 0
      ? eventStartIdx + events.length + 1
      : hasFamilyCard
        ? 2
        : 1;

  const [pageIndex, setPageIndex] = useState(0);
  const [hasTurnedOnce, setHasTurnedOnce] = useState(false);
  const [turn, setTurn] = useState<TurnState | null>(null);

  const bookRef = useRef<HTMLDivElement>(null);
  const isSettlingRef = useRef(false);
  const settleTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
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

  // Eagerly decode all stationery frames into GPU memory right on mount so flips never glitch or delay
  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    for (const url of ALL_INNER_FRAME_URLS) {
      const img = new Image();
      img.decoding = 'sync';
      img.src = url;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // ignore decode cancellation on unmount
        });
      }
      imgs.push(img);
    }
    return () => {
      imgs.length = 0;
    };
  }, []);

  const clearPendingTimers = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const finishTurn = useCallback(
    (targetDelta: number) => {
      clearPendingTimers();
      if (targetDelta !== 0) {
        setPageIndex((p) => Math.max(0, Math.min(totalPages - 1, p + targetDelta)));
      }
      setTurn(null);
      isSettlingRef.current = false;
    },
    [clearPendingTimers, totalPages]
  );

  const commitTurn = useCallback(
    (dir: 'forward' | 'backward', fromDrag = false) => {
      if (locked || isSettlingRef.current) return;
      if (dir === 'forward' && pageIndex >= totalPages - 1) return;
      if (dir === 'backward' && pageIndex <= 0) return;

      clearPendingTimers();
      isSettlingRef.current = true;
      setHasTurnedOnce(true);

      const targetAngle = dir === 'forward' ? -180 : 0;
      const targetDelta = dir === 'forward' ? 1 : -1;

      if (fromDrag) {
        setTurn((prev) =>
          prev ? { ...prev, angle: targetAngle, animating: true } : null
        );
      } else {
        const startAngle = dir === 'forward' ? 0 : -180;
        setTurn({ dir, angle: startAngle, animating: false });
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = requestAnimationFrame(() => {
            setTurn((prev) =>
              prev && prev.dir === dir
                ? { ...prev, angle: targetAngle, animating: true }
                : prev
            );
          });
        });
      }

      settleTimerRef.current = window.setTimeout(() => {
        finishTurn(targetDelta);
      }, FLIP_DURATION_MS + 80);
    },
    [locked, pageIndex, totalPages, clearPendingTimers, finishTurn]
  );

  const cancelTurn = useCallback(() => {
    clearPendingTimers();
    isSettlingRef.current = true;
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
      finishTurn(0);
    }, Math.round(FLIP_DURATION_MS * 0.85));
  }, [clearPendingTimers, finishTurn]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (locked || isSettlingRef.current) return;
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
  }, [commitTurn, locked]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (locked || isSettlingRef.current || e.button !== 0) return;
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
    if (!drag || !drag.active || drag.pointerId !== e.pointerId || isSettlingRef.current) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.abs(dx) < 10 && Math.abs(dy) < 10) return;

    if (!drag.dir) {
      if (Math.abs(dy) > Math.abs(dx) * 1.25) {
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

    if (isSettlingRef.current) return;

    const rect = bookRef.current?.getBoundingClientRect();
    const dx = e.clientX - drag.startX;

    if (!drag.moved) {
      if (!rect) return;
      const tapRatio = (e.clientX - rect.left) / rect.width;
      if (tapRatio < 0.3 && pageIndex > 0) {
        commitTurn('backward', false);
      } else if (tapRatio >= 0.3 && pageIndex < totalPages - 1) {
        commitTurn('forward', false);
      }
      return;
    }

    if (!drag.dir) return;

    const dt = Math.max(performance.now() - drag.lastTime, 16);
    const velocity = Math.abs(e.clientX - drag.lastX) / dt;
    const progress = Math.abs(dx) / drag.width;

    if (progress > 0.18 || velocity > 0.35) {
      commitTurn(drag.dir, true);
    } else {
      cancelTurn();
    }
  };

  const isSummaryPage = (idx: number) => events.length > 0 && idx === totalPages - 1;
  const isFamilyPage = (idx: number) => hasFamilyCard && idx === 1;

  const getEventAtPage = (idx: number): WeddingEvent | null => {
    if (idx < eventStartIdx || isSummaryPage(idx)) return null;
    return events[idx - eventStartIdx] ?? null;
  };

  const getLeafFrame = (idx: number) => {
    if (idx === 0) return INTRO_FRAME_URL;
    if (isFamilyPage(idx)) return FAMILY_FRAME_URL;
    const ev = getEventAtPage(idx);
    if (ev) return getEventTheme(ev.id).frameUrl;
    return DEFAULT_INNER_FRAME_URL;
  };

  const getLeafPadding = (idx: number) => {
    // Low faded Rajasthani palaces sit at the bottom; Family & Summary also clear the raised flanking lanterns cleanly
    if (isSummaryPage(idx)) return 'pt-[26%] pb-[22%] px-[12%]';
    if (idx === 0) return 'pt-[20%] pb-[25%] px-[12%]';
    if (isFamilyPage(idx)) return 'pt-[26%] pb-[22%] px-[12%]';

    const ev = getEventAtPage(idx);
    if (ev?.id === '1st-mar-sangeet') return 'pt-[25%] pb-[26%] px-[13%]';
    if (ev?.id === '4th-mar-reception') return 'pt-[24%] pb-[26%] px-[13%]';
    if (ev?.id === '2nd-mar-wedding') return 'pt-[22%] pb-[28%] px-[13%]';
    if (ev?.id === '1st-mar-haldi') return 'pt-[24%] pb-[27%] px-[13%]';
    return 'pt-[22%] pb-[27%] px-[12.5%]';
  };

  const renderPageContent = (idx: number, isInteractiveLeaf = true) => {
    const cleanPrimaryName = guest.displayName.includes('/')
      ? guest.displayName.split('/')[0].trim()
      : guest.displayName;
    const greetingText = guest.greetingLine?.trim() || `Dear ${cleanPrimaryName},`;

    // Page 0: Personalized Greeting Cover Leaf with unique guest message & host invitation line
    if (idx === 0) {
      return (
        <div className="flex flex-col items-center w-full">
          <BrandMonogram
            animate={isInteractiveLeaf && !hasTurnedOnce && !turn ? 'bloom' : 'none'}
            className="mb-0.5"
            sizeClass="w-[62px] sm:w-[82px]"
          />

          <JuneTheoryMark className="mb-2" />

          <div className="flex items-center justify-center gap-2 font-serif-caps font-semibold text-[10.5px] tracking-[0.18em] text-[#9b2735]">
            <span>{meta.primaryName}</span>
            <span className="text-[9.5px] text-[#946b1a]">&amp;</span>
            <span>{meta.partnerName}</span>
          </div>

          <OrnateDivider className="my-2.5" color="rgba(186, 142, 62, 0.72)" />

          <p className="font-display text-[13.5px] sm:text-[14.5px] font-normal tracking-[0.015em] text-[#7c5310] leading-[1.38] max-w-[260px] text-balance mb-2.5">
            {meta.hostLine}
          </p>

          <h1
            className="font-display font-semibold text-[#8c1f2e] leading-[1.1]"
            style={{
              fontSize: 'clamp(1.65rem, 4.2vw, 2.15rem)',
              textWrap: 'balance',
            }}
          >
            {greetingText}
          </h1>

          {guest.familyName && (
            <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#8a6114] mt-0.5">
              {guest.familyName} Family
            </p>
          )}

          <p className="mt-2 text-[12px] sm:text-[12.5px] text-[#2b1f1c]/95 leading-[1.58] max-w-[250px]">
            {introMessage}
          </p>

          {totalPages > 1 && (
            <div
              className={`mt-3.5 inline-flex items-center gap-1.5 font-serif-caps font-medium text-[9.5px] tracking-[0.2em] uppercase text-[#8a6114] ${
                !hasTurnedOnce ? 'animate-cue-drift' : 'opacity-85'
              }`}
            >
              <span>Swipe or tap to turn</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          )}
        </div>
      );
    }

    // Page 1 (Card 2): Dedicated Family & Couple Details (lifted above bottom minars with richer ink)
    if (isFamilyPage(idx) && meta.familyCard) {
      const fam = meta.familyCard;
      return (
        <div
          className="flex flex-col items-center w-full"
          style={{ textShadow: '0 0 10px rgba(252,250,245,0.88)' }}
        >
          <p className="font-display italic font-medium text-[10px] sm:text-[10.5px] tracking-[0.04em] text-[#785111] leading-relaxed max-w-[264px] text-balance">
            {fam.invocations}
          </p>

          <OrnateDivider className="my-1.5" color="rgba(182, 140, 68, 0.72)" />

          <h2
            className="font-serif-caps font-semibold text-[#8a2e3e] tracking-[0.16em] uppercase leading-tight"
            style={{ fontSize: 'clamp(1.02rem, 2.8vw, 1.22rem)' }}
          >
            {fam.title}
          </h2>

          <p className="mt-1 text-[11px] sm:text-[12px] text-[#3a2c29] leading-[1.42] max-w-[252px] text-balance">
            {fam.intro}
          </p>

          <div className="mt-2 flex flex-col items-center w-full space-y-2">
            <div className="flex flex-col items-center">
              <div className="font-serif-caps font-semibold text-[16px] sm:text-[17.5px] tracking-[0.16em] text-[#8a2e3e] uppercase leading-tight">
                {fam.primary.name}
              </div>
              <p className="mt-0.5 font-display italic font-medium text-[12px] sm:text-[12.5px] text-[#4a3934] leading-snug">
                {fam.primary.relationLine}
              </p>
              <p className="font-display font-medium text-[14px] sm:text-[15px] tracking-[0.015em] text-[#221916] leading-[1.28] max-w-[266px]">
                {fam.primary.parentsLine}
              </p>
              {fam.primary.originLine && (
                <p className="text-[10px] font-medium tracking-[0.06em] text-[#785418] mt-0.5">
                  {fam.primary.originLine}
                </p>
              )}
            </div>

            <span className="font-display italic font-medium text-[14.5px] text-[#8a6016] leading-none">
              weds
            </span>

            <div className="flex flex-col items-center">
              <div className="font-serif-caps font-semibold text-[16px] sm:text-[17.5px] tracking-[0.16em] text-[#8a2e3e] uppercase leading-tight">
                {fam.partner.name}
              </div>
              <p className="mt-0.5 font-display italic font-medium text-[12px] sm:text-[12.5px] text-[#4a3934] leading-snug">
                {fam.partner.relationLine}
              </p>
              <p className="font-display font-medium text-[14px] sm:text-[15px] tracking-[0.015em] text-[#221916] leading-[1.28] max-w-[266px]">
                {fam.partner.parentsLine}
              </p>
              {fam.partner.originLine && (
                <p className="text-[10px] font-medium tracking-[0.06em] text-[#785418] mt-0.5">
                  {fam.partner.originLine}
                </p>
              )}
            </div>
          </div>

          <OrnateDivider className="my-1.5" color="rgba(182, 140, 68, 0.72)" />

          <p className="font-display italic font-medium text-[11.5px] sm:text-[12.5px] text-[#352622] leading-snug max-w-[244px] text-balance">
            {fam.closing}
          </p>
        </div>
      );
    }

    // Final Page: Balanced Schedule Summary positioned cleanly below the hanging lanterns
    if (isSummaryPage(idx)) {
      return (
        <div className="flex flex-col items-center w-full">
          <div className="flex flex-col items-center w-full">
            <p className="font-serif-caps font-medium text-[9.5px] tracking-[0.22em] text-[var(--sage)] uppercase mb-0.5">
              Schedule at a Glance
            </p>

            <h2
              className="font-serif-caps font-semibold text-[var(--accent)] tracking-[0.12em] leading-[1.18]"
              style={{ fontSize: 'clamp(1.02rem, 2.7vw, 1.24rem)' }}
            >
              {meta.primaryName} &amp; {meta.partnerName}
            </h2>

            <OrnateDivider className="my-1.5" />
          </div>

          <ul className="w-full max-w-[274px] border-t border-[var(--border)] text-left mt-1">
            {events.map((ev) => {
              const evTheme = getEventTheme(ev.id);
              const compactDate = ev.dateLabel
                .replace(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s*/i, '')
                .replace(', 2027', '');
              return (
                <li
                  key={ev.id}
                  className="border-b border-[var(--border)] py-1.5 flex items-baseline justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div
                      className="font-display text-[15px] sm:text-[16px] font-semibold leading-tight"
                      style={{ color: evTheme.accent }}
                    >
                      {ev.title}
                    </div>
                    <div className="text-[9.5px] sm:text-[10px] text-[var(--muted)] leading-snug truncate">
                      {ev.venue}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className="text-[9.5px] sm:text-[10px] font-semibold tabular-nums whitespace-nowrap"
                      style={{ color: evTheme.kicker }}
                    >
                      {compactDate}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="pt-2 flex flex-col items-center">
            <p className="text-[10px] sm:text-[10.5px] text-[var(--muted)] leading-snug max-w-[244px] text-balance">
              {meta.closingNote}
            </p>
          </div>
        </div>
      );
    }

    // Middle Pages: Individual Celebration Leaf on its own bespoke muted stationery frame
    const ev = getEventAtPage(idx);
    if (!ev) return null;
    const evNum = idx - eventStartIdx + 1;
    const evTheme = getEventTheme(ev.id);

    return (
      <div className="flex flex-col items-center w-full">
        <p
          className="font-serif-caps font-semibold text-[9.5px] tracking-[0.26em] tabular-nums mb-1"
          style={{ color: evTheme.kicker }}
        >
          {String(evNum).padStart(2, '0')} &middot; {String(events.length).padStart(2, '0')}
        </p>

        <h2
          className="font-serif-caps font-semibold tracking-[0.1em] leading-[1.2]"
          style={{
            fontSize: 'clamp(1.16rem, 3.4vw, 1.48rem)',
            textWrap: 'balance',
            color: evTheme.accent,
          }}
        >
          {ev.title}
        </h2>

        {ev.tagline && (
          <p className="mt-1 font-display italic font-medium text-[12.5px] sm:text-[13px] text-[var(--muted)] leading-snug max-w-[244px] text-balance">
            {ev.tagline}
          </p>
        )}

        <OrnateDivider className="my-2" color={evTheme.divider} />

        <div className="font-display text-[19px] sm:text-[22px] text-[var(--foreground)] tabular-nums leading-snug font-semibold">
          {ev.dateLabel}
        </div>
        {ev.timeLabel && (
          <div className="text-[11px] sm:text-[11.5px] font-medium text-[var(--muted)] mt-0.5 tabular-nums">
            {ev.timeLabel}
          </div>
        )}

        {ev.schedule && ev.schedule.length > 0 && (
          <ul
            className="mt-2 w-full max-w-[252px] border-t py-0.5 text-left"
            style={{ borderColor: evTheme.divider }}
          >
            {ev.schedule.map((item) => (
              <li
                key={`${item.time}-${item.label}`}
                className="flex items-baseline justify-between gap-2 py-[3px] border-b border-[var(--border)]/75"
              >
                <span className="text-[10.5px] sm:text-[11.5px] font-medium text-[var(--foreground)] leading-snug">
                  {item.label}
                </span>
                <span
                  className="text-[10px] sm:text-[10.5px] font-semibold tabular-nums whitespace-nowrap shrink-0"
                  style={{ color: evTheme.accent }}
                >
                  {item.time}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-2">
          <div
            className="font-serif-caps text-[10.5px] tracking-[0.14em] uppercase font-semibold"
            style={{ color: evTheme.secondary }}
          >
            {ev.venue}
          </div>
          {ev.address && (
            <div className="mt-1 text-[10.5px] sm:text-[11px] text-[var(--muted)] leading-relaxed max-w-[238px] mx-auto">
              {ev.address}
            </div>
          )}
        </div>

        {ev.mapUrl && (
          <a
            href={ev.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            className="mt-2.5 min-h-[34px] inline-flex items-center gap-1.5 px-3 text-[10px] font-serif-caps font-semibold tracking-[0.16em] uppercase transition-opacity hover:opacity-75 whitespace-nowrap border-b"
            style={{
              color: evTheme.linkColor,
              borderColor: evTheme.divider,
            }}
          >
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <span>View Location</span>
          </a>
        )}

        {guest.eventNotes?.[ev.id] && (
          <p
            className="mt-2 border-y py-0.5 px-4 font-serif-caps font-semibold text-[9px] sm:text-[9.5px] tracking-[0.2em] uppercase"
            style={{
              color: evTheme.accent,
              borderColor: evTheme.noteBorder,
            }}
          >
            {guest.eventNotes[ev.id]}
          </p>
        )}

        {ev.note && (
          <p className="mt-2.5 text-[11px] text-[var(--muted)] leading-relaxed max-w-[236px]">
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
    <main
      className="relative z-10 min-h-[100dvh] flex flex-col items-center justify-center px-3 sm:px-4 select-none"
      style={{
        paddingTop: 'max(3.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(2.75rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Quiet top-left Back button */}
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to name search"
        className="fixed z-40 min-h-[44px] px-2.5 inline-flex items-center gap-1.5 font-serif-caps font-medium text-[11px] tracking-[0.16em] uppercase text-[var(--muted)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
        style={{
          top: 'max(0.75rem, env(safe-area-inset-top))',
          left: 'max(0.75rem, env(safe-area-inset-left))',
        }}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back</span>
      </button>

      {/* Book stage with clean 3D perspective */}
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
        {/* Stacked warm ivory-beige leaves peeking behind right edge */}
        {remainingSheetsAfter >= 2 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#ede6db] border border-[var(--border)]"
            style={{
              transform: 'translate3d(9px, 5px, 0)',
              zIndex: 0,
            }}
          />
        )}
        {remainingSheetsAfter >= 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#f6f2ea] border border-[var(--border-gold)]/55"
            style={{
              transform: 'translate3d(4px, 2.5px, 0)',
              zIndex: 1,
            }}
          />
        )}

        {/* Underlying flat leaf */}
        <div className="absolute inset-0" style={{ zIndex: 2 }}>
          <PatrikaLeaf
            frameUrl={getLeafFrame(underIndex)}
            showCornerHint={
              !locked && pageIndex === 0 && !turn && !hasTurnedOnce && totalPages > 1
            }
            contentClassName={getLeafPadding(underIndex)}
          >
            {renderPageContent(underIndex, true)}
          </PatrikaLeaf>

          {turn && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to right, rgba(66,52,44,0.16) 0%, rgba(66,52,44,0.04) 28%, transparent 62%)',
                opacity:
                  turn.dir === 'forward'
                    ? (1 - turnProgress) * 0.85
                    : turnProgress * 0.85,
              }}
            />
          )}
        </div>

        {/* Active 3D turning leaf — strict front/back Z-separation & WebKit backface hidden */}
        {turn && turningIndex !== null && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              zIndex: 10,
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
              transform: `rotateY(${turn.angle}deg)`,
              willChange: 'transform',
              transition: turn.animating
                ? `transform ${FLIP_DURATION_MS}ms cubic-bezier(0.22, 0.84, 0.3, 1)`
                : 'none',
            }}
            onTransitionEnd={(e) => {
              if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
              if (!turn.animating) return;
              const delta =
                turn.dir === 'forward' && turn.angle === -180
                  ? 1
                  : turn.dir === 'backward' && turn.angle === 0
                    ? -1
                    : 0;
              finishTurn(delta);
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'translateZ(1px)',
              }}
            >
              <PatrikaLeaf
                frameUrl={getLeafFrame(turningIndex)}
                contentClassName={getLeafPadding(turningIndex)}
              >
                {renderPageContent(turningIndex, false)}
              </PatrikaLeaf>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to left, rgba(66,52,44,0.12) 0%, rgba(255,255,255,0.24) 40%, rgba(66,52,44,0.04) 100%)',
                  opacity: Math.sin(turnProgress * Math.PI) * 0.7,
                }}
              />
            </div>

            <div
              className="patrika-leaf-back absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg) translateZ(1px)',
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-3 border border-[var(--border)]/75"
              />
            </div>
          </div>
        )}
      </div>

      {/* Quiet folio counter beneath the card without shifting vertical center */}
      {totalPages > 1 && (
        <p
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 z-20 font-serif-caps font-medium text-[10.5px] tracking-[0.26em] text-[var(--gold-text)] tabular-nums pointer-events-none"
          style={{
            bottom: 'max(0.9rem, env(safe-area-inset-bottom))',
          }}
        >
          {pageIndex + 1} / {totalPages}
        </p>
      )}
    </main>
  );
}
