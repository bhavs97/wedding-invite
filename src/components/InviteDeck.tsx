import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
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
  durationMs?: number;
}

const FLIP_DURATION_MS = 680;
const DRAG_WIDTH_FACTOR = 0.92;
const DRAG_EASING = 'cubic-bezier(0.25, 0.55, 0.35, 1)';
const TAP_EASING = 'cubic-bezier(0.25, 0.65, 0.35, 1)';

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
  const turningLeafRef = useRef<HTMLDivElement>(null);
  const underShadowRef = useRef<HTMLDivElement>(null);
  const frontSheenRef = useRef<HTMLDivElement>(null);
  const isSettlingRef = useRef(false);
  const pendingDeltaRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    samples: Array<{ x: number; t: number }>;
    dir: 'forward' | 'backward' | null;
    width: number;
    moved: boolean;
    mounted: boolean;
    lastAngle: number;
    pendingAngle: number;
  } | null>(null);

  const applyLeafVisuals = useCallback(
    (angle: number, dir: 'forward' | 'backward', transition = 'none') => {
      const clamped = Math.max(-180, Math.min(0, angle));
      const progress = Math.abs(clamped) / 180;
      const leaf = turningLeafRef.current;
      if (leaf) {
        leaf.style.transition = transition;
        leaf.style.transform = `rotateY(${clamped}deg)`;
      }
      const under = underShadowRef.current;
      if (under) {
        under.style.transition = transition === 'none' ? 'none' : transition.replace('transform', 'opacity');
        under.style.opacity = String(
          dir === 'forward' ? (1 - progress) * 0.85 : progress * 0.85
        );
      }
      const sheen = frontSheenRef.current;
      if (sheen) {
        sheen.style.transition = transition === 'none' ? 'none' : transition.replace('transform', 'opacity');
        sheen.style.opacity = String(Math.sin(progress * Math.PI) * 0.65);
      }
    },
    []
  );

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
    if (dragRafRef.current !== null) {
      cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const finishTurn = useCallback(
    (targetDelta: number) => {
      clearPendingTimers();
      pendingDeltaRef.current = null;
      if (targetDelta !== 0) {
        setPageIndex((p) => Math.max(0, Math.min(totalPages - 1, p + targetDelta)));
      }
      setTurn(null);
      isSettlingRef.current = false;
    },
    [clearPendingTimers, totalPages]
  );

  const commitTurn = useCallback(
    (
      dir: 'forward' | 'backward',
      fromDrag = false,
      currentAngle?: number,
      releaseDegPerMs?: number
    ) => {
      if (locked || isSettlingRef.current) return;
      if (dir === 'forward' && pageIndex >= totalPages - 1) return;
      if (dir === 'backward' && pageIndex <= 0) return;

      clearPendingTimers();
      isSettlingRef.current = true;
      setHasTurnedOnce(true);

      const targetAngle = dir === 'forward' ? -180 : 0;
      const targetDelta = dir === 'forward' ? 1 : -1;
      pendingDeltaRef.current = targetDelta;

      let durationMs = FLIP_DURATION_MS;
      if (fromDrag && currentAngle !== undefined) {
        const remainingDeg = Math.abs(targetAngle - currentAngle);
        const calmDuration = Math.max(360, (remainingDeg / 180) * 760);
        if (releaseDegPerMs && releaseDegPerMs > 0.14) {
          const momentumDuration = (remainingDeg / releaseDegPerMs) * 1.15;
          durationMs = Math.round(Math.max(260, Math.min(820, Math.min(momentumDuration, calmDuration))));
        } else {
          durationMs = Math.round(Math.max(340, Math.min(820, calmDuration)));
        }
      }

      if (fromDrag && currentAngle !== undefined) {
        applyLeafVisuals(currentAngle, dir, 'none');
        // Commit starting angle before enabling transition so browser never skips the animation
        void turningLeafRef.current?.getBoundingClientRect();
        applyLeafVisuals(targetAngle, dir, `transform ${durationMs}ms ${DRAG_EASING}`);
      } else {
        const startAngle = dir === 'forward' ? 0 : -180;
        setTurn({ dir, angle: startAngle, animating: false });
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = requestAnimationFrame(() => {
            applyLeafVisuals(startAngle, dir, 'none');
            void turningLeafRef.current?.getBoundingClientRect();
            applyLeafVisuals(targetAngle, dir, `transform ${durationMs}ms ${TAP_EASING}`);
          });
        });
      }

      settleTimerRef.current = window.setTimeout(() => {
        finishTurn(targetDelta);
      }, durationMs + 90);
    },
    [locked, pageIndex, totalPages, clearPendingTimers, finishTurn, applyLeafVisuals]
  );

  const cancelTurn = useCallback(
    (dir: 'forward' | 'backward', currentAngle?: number) => {
      clearPendingTimers();
      isSettlingRef.current = true;
      pendingDeltaRef.current = 0;
      const targetAngle = dir === 'forward' ? 0 : -180;
      const remainingDeg =
        currentAngle !== undefined ? Math.abs(targetAngle - currentAngle) : 120;
      const durationMs = Math.round(Math.max(220, Math.min(540, (remainingDeg / 180) * 520)));

      if (currentAngle !== undefined) {
        applyLeafVisuals(currentAngle, dir, 'none');
        void turningLeafRef.current?.getBoundingClientRect();
      }
      applyLeafVisuals(targetAngle, dir, `transform ${durationMs}ms ${DRAG_EASING}`);

      settleTimerRef.current = window.setTimeout(() => {
        finishTurn(0);
      }, durationMs + 90);
    },
    [clearPendingTimers, finishTurn, applyLeafVisuals]
  );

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
    if (locked || isSettlingRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('a, button')) return;
    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;

    const now = performance.now();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      samples: [{ x: e.clientX, t: now }],
      dir: null,
      width: rect.width,
      moved: false,
      mounted: false,
      lastAngle: 0,
      pendingAngle: 0,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if browser declines capture
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || !drag.active || drag.pointerId !== e.pointerId || isSettlingRef.current) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    // Ultra-responsive 5px deadzone so even a slow, gentle slide starts turning immediately
    if (!drag.moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;

    if (!drag.dir) {
      if (Math.abs(dy) > Math.abs(dx) * 1.8 && Math.abs(dy) > 14) {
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

    const now = performance.now();
    drag.moved = true;
    drag.samples.push({ x: e.clientX, t: now });
    // Rolling ~110ms window for smooth, accurate release velocity
    const cutoff = now - 110;
    while (drag.samples.length > 2 && drag.samples[0].t < cutoff) {
      drag.samples.shift();
    }

    // 1:1 linear mapping across 92% of card width so the page follows exact finger position & speed
    const travelWidth = drag.width * DRAG_WIDTH_FACTOR;
    const signedProgress =
      drag.dir === 'forward' ? -dx / travelWidth : dx / travelWidth;
    const progress = Math.max(0, Math.min(1, signedProgress));
    const angle =
      drag.dir === 'forward'
        ? -progress * 180
        : -180 + progress * 180;

    drag.lastAngle = angle;
    drag.pendingAngle = angle;

    // Mount the 3D turning leaf in React ONCE per drag; update transform directly via refs at 60/120fps
    if (!drag.mounted) {
      drag.mounted = true;
      setHasTurnedOnce(true);
      setTurn({
        dir: drag.dir,
        angle,
        animating: false,
      });
      return;
    }

    if (dragRafRef.current === null) {
      const dir = drag.dir;
      dragRafRef.current = requestAnimationFrame(() => {
        dragRafRef.current = null;
        if (!dragRef.current || !dragRef.current.active || isSettlingRef.current) return;
        applyLeafVisuals(dragRef.current.pendingAngle, dir, 'none');
      });
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;

    if (dragRafRef.current !== null) {
      cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    if (isSettlingRef.current) return;

    const rect = bookRef.current?.getBoundingClientRect();
    const dx = e.clientX - drag.startX;

    if (!drag.moved) {
      if (e.type === 'pointercancel' || !rect) return;
      const tapRatio = (e.clientX - rect.left) / rect.width;
      if (tapRatio < 0.3 && pageIndex > 0) {
        commitTurn('backward', false);
      } else if (tapRatio >= 0.3 && pageIndex < totalPages - 1) {
        commitTurn('forward', false);
      }
      return;
    }

    if (!drag.dir || !drag.mounted) return;

    // Flush exact final pointer angle before starting the momentum release
    const travelWidth = drag.width * DRAG_WIDTH_FACTOR;
    const now = performance.now();
    const first = drag.samples[0] ?? { x: drag.startX, t: now - 16 };
    const dt = Math.max(now - first.t, 16);
    const rawVel = (e.clientX - first.x) / dt;
    const dirVel = drag.dir === 'forward' ? -rawVel : rawVel;
    const degPerMs = (Math.max(0, dirVel) / travelWidth) * 180;

    const progress =
      drag.dir === 'forward'
        ? Math.max(0, -dx / drag.width)
        : Math.max(0, dx / drag.width);

    // Gentle short slide (>10% width) or light flick (>0.22 px/ms) commits at your exact swipe speed
    if (dirVel > -0.2 && (progress > 0.1 || dirVel > 0.22)) {
      commitTurn(drag.dir, true, drag.lastAngle, degPerMs);
    } else {
      cancelTurn(drag.dir, drag.lastAngle);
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
    // Tall 9:16 frames give generous clear ivory space between the short high lanterns and softly misted bottom palace
    if (isSummaryPage(idx)) return 'pt-[21%] pb-[22%] px-[13%]';
    if (idx === 0) return 'pt-[18%] pb-[19%] px-[11.5%]';
    if (isFamilyPage(idx)) return 'pt-[21%] pb-[22%] px-[12.5%]';

    const ev = getEventAtPage(idx);
    if (ev?.id === '1st-mar-sangeet') return 'pt-[20%] pb-[23%] px-[13%]';
    if (ev?.id === '4th-mar-reception') return 'pt-[20%] pb-[23%] px-[13%]';
    if (ev?.id === '2nd-mar-wedding') return 'pt-[22%] pb-[25%] px-[13%]';
    if (ev?.id === '1st-mar-haldi') return 'pt-[20%] pb-[24%] px-[13%]';
    return 'pt-[19%] pb-[22%] px-[13%]';
  };

  const compactEventDate = (dateLabel: string) =>
    dateLabel
      .replace(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s*/i, '')
      .replace(/,\s*2027/g, '')
      .replace('February', 'Feb')
      .replace('March', 'Mar');

  const compactEventName = (title: string) =>
    title
      .replace(/\s+(Function|Ceremony|Night)$/i, '')
      .trim();

  const renderPageContent = (idx: number, isInteractiveLeaf = true) => {
    const cleanPrimaryName = guest.displayName.includes('/')
      ? guest.displayName.split('/')[0].trim()
      : guest.displayName;
    const greetingText = guest.greetingLine?.trim() || `Dear ${cleanPrimaryName},`;

    // Page 0: Personalized Greeting Cover Leaf with unique guest note & tailored event preview
    if (idx === 0) {
      const firstDate = events.length > 0 ? compactEventDate(events[0].dateLabel) : null;
      const lastDate =
        events.length > 1 ? compactEventDate(events[events.length - 1].dateLabel) : null;
      const dateRangeLabel =
        firstDate && lastDate && firstDate !== lastDate
          ? `${firstDate} – ${lastDate}, 2027`
          : firstDate
            ? `${firstDate}, 2027`
            : null;
      const eventSummaryLine = events.map((ev) => compactEventName(ev.title)).join(' · ');

      return (
        <div className="flex flex-col items-center justify-center w-full h-full">
          <BrandMonogram
            animate={isInteractiveLeaf && !hasTurnedOnce && !turn ? 'bloom' : 'none'}
            className="mb-1"
            sizeClass="w-[68px] sm:w-[86px]"
          />

          <JuneTheoryMark className="mb-1.5" />

          <div className="flex items-center justify-center gap-2 font-serif-caps font-semibold text-[10.5px] sm:text-[11px] tracking-[0.2em] text-[#9b2735]">
            <span>{meta.primaryName}</span>
            <span className="text-[10px] text-[#946b1a]">&amp;</span>
            <span>{meta.partnerName}</span>
          </div>

          {dateRangeLabel && (
            <p className="mt-1 font-serif-caps font-medium text-[8.5px] sm:text-[9px] tracking-[0.2em] uppercase text-[#7c5c26]">
              {dateRangeLabel}
            </p>
          )}

          <OrnateDivider className="my-2.5" color="rgba(186, 142, 62, 0.75)" />

          <p className="font-display text-[13.5px] sm:text-[15px] font-medium tracking-[0.015em] text-[#7c5310] leading-[1.35] max-w-[264px] text-balance mb-1.5">
            {meta.hostLine}
          </p>

          <h1
            className="font-display font-semibold text-[#8c1f2e] leading-[1.08]"
            style={{
              fontSize: 'clamp(1.68rem, 4.6vw, 2.25rem)',
              textWrap: 'balance',
            }}
          >
            {greetingText}
          </h1>

          {guest.familyName && (
            <p className="text-[9.5px] sm:text-[10px] font-semibold tracking-[0.18em] uppercase text-[#8a6114] mt-1">
              {guest.familyName} Family
            </p>
          )}

          <p className="mt-3 font-display italic font-medium text-[16.5px] sm:text-[18px] text-[#2a1f1c] leading-[1.44] max-w-[264px] text-balance">
            &ldquo;{introMessage}&rdquo;
          </p>

          {events.length > 0 && (
            <>
              <OrnateDivider className="my-2.5" color="rgba(186, 142, 62, 0.58)" />
              <div className="flex flex-col items-center gap-0.5 max-w-[258px]">
                <span className="font-serif-caps text-[8px] sm:text-[8.5px] font-semibold tracking-[0.24em] uppercase text-[var(--sage)]">
                  Come Celebrate With Us
                </span>
                <p className="font-serif-caps font-medium text-[9px] sm:text-[9.5px] tracking-[0.14em] uppercase text-[#5c493e] leading-[1.55] text-balance">
                  {eventSummaryLine}
                </p>
              </div>
            </>
          )}

          {totalPages > 1 && (
            <div
              className={`mt-3.5 inline-flex items-center gap-1.5 font-serif-caps font-semibold text-[9.5px] tracking-[0.2em] uppercase text-[#7c5310] ${
                !hasTurnedOnce ? 'animate-cue-drift' : 'opacity-85'
              }`}
            >
              {!hasTurnedOnce && (
                <ChevronLeft
                  className="w-3.5 h-3.5 animate-swipe-chevron text-[#9b2735]"
                  aria-hidden="true"
                />
              )}
              <span>Swipe or tap to turn</span>
              <ChevronRight className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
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

  const showPagePeek =
    !locked && pageIndex === 0 && !turn && !hasTurnedOnce && totalPages > 1;

  return (
    <main className="relative z-10 min-h-[100dvh] flex flex-col items-center justify-center p-0 sm:p-4 select-none">
      {/* Subtle icon-only top-left Back button matching the top-right sound toggle */}
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to name search"
        title="Back"
        className="fixed z-40 w-10 h-10 rounded-full bg-[#fcfaf5]/78 border border-[#bfa568]/35 inline-flex items-center justify-center text-[var(--foreground)]/80 hover:text-[var(--accent)] hover:bg-[#fcfaf5]/95 shadow-sm transition-colors cursor-pointer"
        style={{
          top: 'max(0.75rem, env(safe-area-inset-top))',
          left: 'max(0.75rem, env(safe-area-inset-left))',
        }}
      >
        <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
      </button>

      {/* Book stage — perspective enabled only during active turns so resting pages stay razor-sharp */}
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
          perspective: turn ? '1800px' : undefined,
          touchAction: 'none',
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

        {/* Next-page preview revealed briefly along the right edge during the opening peek hint */}
        {showPagePeek && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ zIndex: 2 }}
          >
            <PatrikaLeaf
              frameUrl={getLeafFrame(1)}
              contentClassName={getLeafPadding(1)}
            >
              {renderPageContent(1, false)}
            </PatrikaLeaf>
          </div>
        )}

        {/* Underlying flat leaf (gently peeks left before first turn to signal swipe/tap) */}
        <div
          className={`absolute inset-0 ${showPagePeek ? 'animate-page-peek' : ''}`}
          style={{ zIndex: showPagePeek ? 3 : 2 }}
        >
          <PatrikaLeaf
            frameUrl={getLeafFrame(underIndex)}
            showCornerHint={showPagePeek}
            contentClassName={getLeafPadding(underIndex)}
          >
            {renderPageContent(underIndex, true)}
          </PatrikaLeaf>

          {turn && (
            <div
              ref={underShadowRef}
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
            ref={turningLeafRef}
            className="absolute inset-0 pointer-events-none"
            style={{
              zIndex: 10,
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
              transform: `rotateY(${turn.angle}deg)`,
              willChange: 'transform',
            }}
            onTransitionEnd={(e) => {
              if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
              if (pendingDeltaRef.current === null) return;
              finishTurn(pendingDeltaRef.current);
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
                ref={frontSheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to left, rgba(66,52,44,0.12) 0%, rgba(255,255,255,0.24) 40%, rgba(66,52,44,0.04) 100%)',
                  opacity: Math.sin(turnProgress * Math.PI) * 0.65,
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

      {/* Quiet folio counter resting cleanly beneath the card on every screen */}
      {totalPages > 1 && (
        <p
          aria-live="polite"
          className="mt-2 sm:mt-3 z-20 font-serif-caps font-semibold text-[10px] tracking-[0.26em] text-[var(--gold-text)] tabular-nums pointer-events-none"
        >
          {pageIndex + 1} / {totalPages}
        </p>
      )}
    </main>
  );
}
