import { useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import snapshotData from './data/inviteSnapshot.json';
import type {
  GuestRecord,
  InviteSnapshot,
  MatchCandidate,
} from './types/invite';
import { matchGuestName } from './lib/fuzzyMatch';
import { ambientAudio } from './lib/audioEngine';
import { AmbientBackdrop } from './components/PatrikaShell';
import { GuestLookup } from './components/GuestLookup';
import { DisambiguateView } from './components/DisambiguateView';
import { InviteDeck } from './components/InviteDeck';

type ViewMode = 'lookup' | 'disambiguate' | 'invite';

const snapshot = snapshotData as InviteSnapshot;

export default function App() {
  const [view, setView] = useState<ViewMode>('lookup');
  const [query, setQuery] = useState('');
  const [noMatchQuery, setNoMatchQuery] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<MatchCandidate[]>([]);
  const [selectedGuest, setSelectedGuest] = useState<GuestRecord | null>(null);

  const [musicOn, setMusicOn] = useState(false);
  const [musicMutedByUser, setMusicMutedByUser] = useState(false);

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
    if (!selectedGuest) return [];
    const allowed = new Set(selectedGuest.eventIds);
    return snapshot.events
      .filter((ev) => allowed.has(ev.id))
      .sort((a, b) => a.order - b.order);
  }, [selectedGuest]);

  const handleLookupSubmit = (rawQuery: string) => {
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

      {/* Minimal corner music toggle */}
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

      {view === 'lookup' && (
        <GuestLookup
          query={query}
          onQueryChange={(val) => {
            setQuery(val);
            if (noMatchQuery) setNoMatchQuery(null);
          }}
          onSubmit={handleLookupSubmit}
          noMatchQuery={noMatchQuery}
        />
      )}

      {view === 'disambiguate' && (
        <DisambiguateView
          query={query}
          candidates={candidates}
          onSelect={handleSelectCandidate}
          onBack={() => setView('lookup')}
        />
      )}

      {view === 'invite' && selectedGuest && (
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
