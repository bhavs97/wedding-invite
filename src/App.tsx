import { useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type {
  GuestRecord,
  InviteSide,
  InviteSnapshot,
  MatchCandidate,
} from './types/invite';
import { matchGuestName } from './lib/fuzzyMatch';
import { ambientAudio } from './lib/audioEngine';
import { AmbientBackdrop, HumMonogram, PatrikaLeaf } from './components/PatrikaShell';
import { GuestLookup } from './components/GuestLookup';
import { DisambiguateView } from './components/DisambiguateView';
import { InviteDeck } from './components/InviteDeck';

type ViewMode = 'lookup' | 'disambiguate' | 'invite';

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
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const startMusicIfAllowed = async () => {
    if (musicMutedByUser || ambientAudio.getIsPlaying()) return;
    const started = await ambientAudio.start();
    if (started) setMusicOn(true);
  };

  const handleToggleMusic = async () => {
    if (musicOn) {
      ambientAudio.stop();
      setMusicOn(false);
      setMusicMutedByUser(true);
    } else {
      setMusicMutedByUser(false);
      const started = await ambientAudio.start();
      setMusicOn(started);
    }
  };

  const invitedEvents = useMemo(() => {
    if (!snapshot || !selectedGuest) return [];
    const allowed = new Set(selectedGuest.eventIds);
    return snapshot.events
      .filter((ev) => allowed.has(ev.id))
      .sort((a, b) => a.order - b.order);
  }, [snapshot, selectedGuest]);

  const handleLookupSubmit = (rawQuery: string) => {
    if (!snapshot) return;
    void startMusicIfAllowed();
    const trimmed = rawQuery.trim();
    if (trimmed.length < 2) return;

    const result = matchGuestName(trimmed, snapshot.guests);
    if (result.kind === 'single') {
      setNoMatchQuery(null);
      setCandidates([]);
      setSelectedGuest(result.guest);
      setView('invite');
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
    setSelectedGuest(guest);
    setNoMatchQuery(null);
    setView('invite');
  };

  return (
    <div className="min-h-[100svh] bg-[var(--background)] text-[var(--foreground)] relative overflow-hidden">
      <AmbientBackdrop />

      {/* Minimal corner music toggle (shown only on valid invite pages) */}
      {side && (
        <div className="fixed top-4 right-4 z-40">
          <button
            type="button"
            onClick={handleToggleMusic}
            aria-label={musicOn ? 'Mute background music' : 'Play background music'}
            title={musicOn ? 'Mute music' : 'Play music'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            {musicOn ? (
              <Volume2 className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      {!side && (
        <main className="relative z-10 min-h-[100svh] flex flex-col items-center justify-center px-5 py-12">
          <div className="w-full max-w-[400px] sm:max-w-[420px] aspect-[9/15.2] min-h-[590px]">
            <PatrikaLeaf>
              <div className="flex flex-col items-center">
                <HumMonogram className="animate-fade-up mb-6" />
                <p className="animate-fade-up-delay-1 font-serif-caps text-[10px] tracking-[0.24em] text-[var(--gold-text)] uppercase mb-3">
                  Personal Invitation
                </p>
                <p className="animate-fade-up-delay-2 text-sm text-[var(--muted)] leading-relaxed max-w-[240px]">
                  Please open the personal invitation link shared with you.
                </p>
              </div>
            </PatrikaLeaf>
          </div>
        </main>
      )}

      {side && snapshot && view === 'lookup' && (
        <GuestLookup
          meta={snapshot.meta}
          query={query}
          onQueryChange={(val) => {
            setQuery(val);
            if (noMatchQuery) setNoMatchQuery(null);
          }}
          onSubmit={handleLookupSubmit}
          noMatchQuery={noMatchQuery}
        />
      )}

      {side && snapshot && view === 'disambiguate' && (
        <DisambiguateView
          query={query}
          candidates={candidates}
          onSelect={handleSelectCandidate}
          onBack={() => setView('lookup')}
        />
      )}

      {side && snapshot && view === 'invite' && selectedGuest && (
        <InviteDeck
          meta={snapshot.meta}
          guest={selectedGuest}
          events={invitedEvents}
          onBack={() => {
            setView('lookup');
            setSelectedGuest(null);
            setCandidates([]);
            setNoMatchQuery(null);
          }}
        />
      )}
    </div>
  );
}
