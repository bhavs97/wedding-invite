import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { GuestRecord, MatchCandidate } from '../types/invite';
import { FloralSprig, PatrikaLeaf } from './PatrikaShell';

interface DisambiguateViewProps {
  query: string;
  candidates: MatchCandidate[];
  onSelect: (guest: GuestRecord) => void;
  onBack: () => void;
}

export function DisambiguateView({
  query,
  candidates,
  onSelect,
  onBack,
}: DisambiguateViewProps) {
  return (
    <main className="relative z-10 min-h-[100svh] flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-[400px] sm:max-w-[420px] min-h-[590px] aspect-[9/15.2] animate-fade-up">
        <PatrikaLeaf>
          <div className="flex flex-col items-center">
            <FloralSprig className="w-24 mb-2" />

            <p className="font-serif-caps text-[10px] tracking-[0.24em] text-[var(--gold-text)] uppercase mb-2">
              Confirm Your Name
            </p>

            <h2
              className="font-display font-medium text-[var(--accent)] leading-[1.15] mb-2"
              style={{
                fontSize: 'clamp(1.75rem, 4.2vw, 2.25rem)',
                textWrap: 'balance',
              }}
            >
              Did you mean&hellip;
            </h2>

            <p className="text-xs text-[var(--muted)] mb-6">
              Select your name for &ldquo;{query.trim()}&rdquo;
            </p>

            <div className="w-full max-h-[310px] overflow-y-auto border-t border-[var(--border)]">
              {candidates.map(({ guest }) => (
                <button
                  key={guest.id}
                  type="button"
                  onClick={() => onSelect(guest)}
                  className="w-full min-h-[50px] py-2.5 px-2 flex items-center justify-between gap-3 border-b border-[var(--border)] text-left group hover:bg-[var(--accent-soft)]/55 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-display text-[21px] text-[var(--foreground)] leading-snug">
                      {guest.displayName.includes('/')
                        ? (() => {
                            const [primary, ...rest] = guest.displayName.split('/').map((s) => s.trim()).filter(Boolean);
                            return rest.length > 0 ? `${primary} (${rest.join(', ')})` : primary;
                          })()
                        : guest.displayName}
                    </div>
                    {guest.familyName && (
                      <div className="text-[11px] text-[var(--muted)]">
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
              onClick={onBack}
              className="mt-6 min-h-[44px] inline-flex items-center gap-2 font-serif-caps text-[11px] tracking-[0.18em] uppercase text-[var(--muted)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
          </div>
        </PatrikaLeaf>
      </div>
    </main>
  );
}
