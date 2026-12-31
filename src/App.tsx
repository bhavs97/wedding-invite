import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type {
  GuestRecord,
  InviteSide,
  InviteSnapshot,
  MatchCandidate,
} from './types/invite';
import { matchGuestName } from './lib/fuzzyMatch';
import { assignUniqueIntroMessages, getPersonalIntroMessage } from './lib/introMessages';
import { ambientAudio } from './lib/audioEngine';
import { ALL_INNER_FRAME_URLS } from './lib/eventThemes';
import { resolvePublicAssetUrl } from './lib/publicAsset';
import { AmbientBackdrop, patrikaCoverArchUrl } from './components/PatrikaShell';
import rbMonogramUrl from './assets/images/rb_monogram.png';
import { GatefoldIntro } from './components/GatefoldIntro';
import { InviteDeck } from './components/InviteDeck';

type ViewMode = 'lookup' | 'disambiguate' | 'opening' | 'invite';

declare global {
  interface Window {
    __INVITE_SIDE__?: InviteSide;
  }
}

function detectSideFromLocation(): InviteSide | null {
  if (typeof window === 'undefined') return null;

  if (window.__INVITE_SIDE__ === 'bhavya' || window.__INVITE_SIDE__ === 'rajvi') {
    return window.__INVITE_SIDE__;
  }

  const path = window.location.pathname;
  if (/\/bhavya(\/|$)/i.test(path)) return 'bhavya';
  if (/\/rajvi(\/|$)/i.test(path)) return 'rajvi';

  const params = new URLSearchParams(window.location.search);
  const sideParam = params.get('side')?.toLowerCase();
  if (sideParam === 'bhavya' || sideParam === 'rajvi') return sideParam;

  const hash = window.location.hash.toLowerCase();
  if (hash === '#/bhavya' || hash === '#bhavya') return 'bhavya';
  if (hash === '#/rajvi' || hash === '#rajvi') return 'rajvi';

  return null;
}

export default function App() {
  const [side] = useState<InviteSide | null>(() => detectSideFromLocation());
  const [snapshot, setSnapshot] = useState<InviteSnapshot | null>(null);
  const [view, setView] = useState<ViewMode>('lookup');
  const [query, setQuery] = useState('');
  const [noMatchQuery, setNoMatchQuery] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<MatchCandidate[]>([]);
  const [selectedGuest, setSelectedGuest] = useState<GuestRecord | null>(null);

  const [musicOn, setMusicOn] = useState(false);
  const [musicMutedByUser, setMusicMutedByUser] = useState(false);
  const resumeOnVisibleRef = useRef(false);
  const musicMutedRef = useRef(false);

  useEffect(() => {
    musicMutedRef.current = musicMutedByUser;
  }, [musicMutedByUser]);

  // Dynamically load ONLY the requested side's guest list so the two links remain isolated.
  useEffect(() => {
    if (!side) return;
    let active = true;
    const load =
      side === 'bhavya'
        ? import('./data/bhavyaSnapshot.json')
        : import('./data/rajviSnapshot.json');

    load.then((mod) => {
      if (!active) return;
      const loaded = mod.default as InviteSnapshot;
      setSnapshot(loaded);
      document.title = `${loaded.meta.names} — Wedding Invitation`;
    });

    return () => {
      active = false;
    };
  }, [side]);

  useEffect(() => {
    const pauseForBackground = () => {
      if (ambientAudio.getIsPlaying()) {
        resumeOnVisibleRef.current = !musicMutedRef.current;
      }
      ambientAudio.suspendImmediate();
      setMusicOn(false);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseForBackground();
      } else if (resumeOnVisibleRef.current && !musicMutedRef.current) {
        resumeOnVisibleRef.current = false;
        void ambientAudio.start().then((started) => {
          setMusicOn(started);
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', pauseForBackground);
    document.addEventListener('freeze', pauseForBackground);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', pauseForBackground);
      document.removeEventListener('freeze', pauseForBackground);
      ambientAudio.suspendImmediate();
    };
  }, []);

  // Attempt default-on playback immediately on load; if the browser blocks unmuted autoplay,
  // start seamlessly on the very first tap, click, or keypress anywhere on the page.
  useEffect(() => {
    if (!side) return;
    let cancelled = false;

    const removeUnlockListeners = () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };

    const tryStart = async () => {
      if (cancelled || musicMutedRef.current || ambientAudio.getIsPlaying()) return false;
      const started = await ambientAudio.start();
      if (cancelled) return false;
      if (started) {
        setMusicOn(true);
        removeUnlockListeners();
      }
      return started;
    };

    const unlockAudio = (event: Event) => {
      if (musicMutedRef.current || ambientAudio.getIsPlaying()) {
        removeUnlockListeners();
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('[data-sound-toggle]')) return;
      void tryStart();
    };

    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('click', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio);

    void tryStart();

    return () => {
      cancelled = true;
      removeUnlockListeners();
    };
  }, [side]);

  // Eagerly load, decode, and cache every full-resolution frame, monogram, and couple portrait
  // immediately on mount so the cover, palace doors, and every page flip stay instant and cached.
  useEffect(() => {
    if (!side) return;
    const urls = Array.from(
      new Set([
        patrikaCoverArchUrl,
        rbMonogramUrl,
        resolvePublicAssetUrl('assets/aistudio/1N5A1165_Large_33cc47e8.jpeg'),
        resolvePublicAssetUrl('assets/aistudio/1N5A1365_Large_e2cf0eb7.jpeg'),
        resolvePublicAssetUrl('assets/aistudio/1N5A1188_Large_844122a0.jpeg'),
        ...ALL_INNER_FRAME_URLS,
      ])
    );

    const imgs: HTMLImageElement[] = urls.map((url) => {
      const img = new Image();
      img.decoding = 'sync';
      img.loading = 'eager';
      if (
        url === patrikaCoverArchUrl ||
        url === rbMonogramUrl ||
        url.includes('1N5A1165')
      ) {
        img.fetchPriority = 'high';
      }
      img.src = url;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
      return img;
    });

    // Warm the persistent Cache API immediately so repeat visits serve every image from disk.
    if (typeof window !== 'undefined' && 'caches' in window) {
      caches
        .open('wedding-invite-media-v1')
        .then((cache) =>
          Promise.all(
            urls.map((url) =>
              cache.match(url).then((hit) => {
                if (hit) return;
                return cache.add(url).catch(() => {});
              })
            )
          )
        )
        .catch(() => {});
    }

    return () => {
      imgs.length = 0;
    };
  }, [side]);

  const startMusicIfAllowed = async () => {
    if (musicMutedByUser || ambientAudio.getIsPlaying()) return;
    const started = await ambientAudio.start();
    if (started) setMusicOn(true);
  };

  const handleToggleMusic = async () => {
    if (musicOn) {
      resumeOnVisibleRef.current = false;
      ambientAudio.stop();
      setMusicOn(false);
      setMusicMutedByUser(true);
    } else {
      resumeOnVisibleRef.current = false;
      setMusicMutedByUser(false);
      const started = await ambientAudio.start();
      setMusicOn(started);
    }
  };

  const handleGatefoldOpenComplete = useCallback(() => {
    setView('invite');
  }, []);

  const invitedEvents = useMemo(() => {
    if (!snapshot || !selectedGuest) return [];
    const allowed = new Set(selectedGuest.eventIds);
    return snapshot.events
      .filter((ev) => allowed.has(ev.id))
      .sort((a, b) => a.order - b.order);
  }, [snapshot, selectedGuest]);

  const introMessageMap = useMemo(() => {
    if (!snapshot) return undefined;
    return assignUniqueIntroMessages(snapshot.guests);
  }, [snapshot]);

  const selectedIntroMessage = useMemo(() => {
    if (!selectedGuest) return '';
    return getPersonalIntroMessage(selectedGuest, introMessageMap);
  }, [selectedGuest, introMessageMap]);

  const openGuestInvite = (guest: GuestRecord) => {
    setSelectedGuest(guest);
    setNoMatchQuery(null);
    setCandidates([]);
    setView('opening');
  };

  const handleLookupSubmit = (rawQuery: string) => {
    if (!snapshot) return;
    void startMusicIfAllowed();
    const trimmed = rawQuery.trim();
    if (trimmed.length < 2) return;

    const result = matchGuestName(trimmed, snapshot.guests);
    if (result.kind === 'single') {
      openGuestInvite(result.guest);
    } else if (result.kind === 'ambiguous') {
      setNoMatchQuery(null);
      setCandidates(result.candidates);
      setView('disambiguate');
    } else {
      setCandidates([]);
      setNoMatchQuery(trimmed);
    }
  };

  const handleSelectCandidate = (guest: GuestRecord) => {
    void startMusicIfAllowed();
    openGuestInvite(guest);
  };

  const showGatefold =
    !side || view === 'lookup' || view === 'disambiguate' || view === 'opening';

  return (
    <div className="min-h-[100dvh] bg-[var(--background)] text-[var(--foreground)] relative overflow-hidden">
      <AmbientBackdrop />

      {/* Minimal top-right sound icon tucked cleanly in the corner (shown only on valid invite pages) */}
      {side && (
        <div
          className="fixed z-50"
          style={{
            top: 'max(0.75rem, env(safe-area-inset-top))',
            right: 'max(0.75rem, env(safe-area-inset-right))',
          }}
        >
          <button
            type="button"
            data-sound-toggle="true"
            onClick={handleToggleMusic}
            aria-label={musicOn ? 'Mute background music' : 'Play background music'}
            title={musicOn ? 'Mute music' : 'Play music'}
            className="w-10 h-10 rounded-full bg-[#fcfaf5]/78 border border-[#bfa568]/35 inline-flex items-center justify-center text-[var(--foreground)]/80 hover:text-[var(--accent)] hover:bg-[#fcfaf5]/95 shadow-sm transition-colors cursor-pointer"
          >
            {musicOn ? (
              <Volume2 className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      {/* Personalized InviteDeck sits directly behind the two full-screen palace doors */}
      {side && snapshot && selectedGuest && (view === 'opening' || view === 'invite') && (
        <InviteDeck
          meta={snapshot.meta}
          guest={selectedGuest}
          introMessage={selectedIntroMessage}
          events={invitedEvents}
          locked={view === 'opening'}
          onBack={() => {
            setView('lookup');
            setSelectedGuest(null);
            setCandidates([]);
            setNoMatchQuery(null);
          }}
        />
      )}

      {/* Full-screen Rajasthani gatefold intro splitting into 2 halves that swing open in 3D */}
      {showGatefold && (!side || snapshot) && (
        <GatefoldIntro
          meta={snapshot?.meta}
          mode={!side ? 'neutral' : view === 'disambiguate' ? 'disambiguate' : 'lookup'}
          query={query}
          onQueryChange={(val) => {
            setQuery(val);
            if (noMatchQuery) setNoMatchQuery(null);
          }}
          onSubmit={handleLookupSubmit}
          noMatchQuery={noMatchQuery}
          candidates={candidates}
          onSelectCandidate={handleSelectCandidate}
          onBackFromDisambiguate={() => setView('lookup')}
          isOpening={view === 'opening'}
          onOpenComplete={handleGatefoldOpenComplete}
        />
      )}
    </div>
  );
}
