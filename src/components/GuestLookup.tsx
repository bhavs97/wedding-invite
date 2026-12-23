import { useEffect, useRef, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { CoupleMeta } from '../types/invite';
import { HumMonogram, PatrikaLeaf } from './PatrikaShell';

interface GuestLookupProps {
  meta: CoupleMeta;
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: (query: string) => void;
  noMatchQuery: string | null;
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

export function GuestLookup({
  meta,
  query,
  onQueryChange,
  onSubmit,
  noMatchQuery,
}: GuestLookupProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (window.innerWidth >= 1024 && noMatchQuery) {
      inputRef.current?.focus();
    }
  }, [noMatchQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(query);
  };

  return (
    <main className="relative z-10 min-h-[100svh] flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-[400px] sm:max-w-[420px] aspect-[9/15.2] min-h-[590px]">
        <PatrikaLeaf>
          <div className="flex flex-col items-center">
            <HumMonogram showQuote className="animate-fade-up mb-5" />

            <div className="animate-fade-up-delay-1 flex flex-col items-center leading-tight">
              <h1
                className="font-serif-caps font-medium tracking-[0.16em] text-[var(--accent)]"
                style={{ fontSize: 'clamp(1.65rem, 4.5vw, 2.1rem)' }}
              >
                {meta.primaryName}
              </h1>
              <span className="my-1 font-serif-caps text-[11px] tracking-[0.26em] text-[var(--gold-text)]">
                AND
              </span>
              <h1
                className="font-serif-caps font-medium tracking-[0.16em] text-[var(--accent)]"
                style={{ fontSize: 'clamp(1.65rem, 4.5vw, 2.1rem)' }}
              >
                {meta.partnerName}
              </h1>
            </div>

            <div className="animate-fade-up-delay-1 mt-6 space-y-1">
              <p className="font-serif-caps text-[13px] tracking-[0.18em] text-[var(--gold-text)] tabular-nums">
                {renderDateLabel(meta.dateLabel)}
              </p>
              <p className="font-serif-caps text-xs tracking-[0.26em] text-[var(--gold-text)]">
                {meta.locationLabel}
              </p>
            </div>

            <div
              aria-hidden="true"
              className="animate-fade-up-delay-2 my-6 h-px w-12 bg-[var(--border-gold)]/60"
            />

            <form
              onSubmit={handleSubmit}
              className="animate-fade-up-delay-3 w-full max-w-[240px]"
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
                className="w-full min-h-[44px] bg-transparent border-b border-[var(--border-gold)]/80 focus:border-[var(--accent)] text-center text-[15px] text-[var(--foreground)] placeholder:text-[var(--muted)]/65 focus:outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={query.trim().length < 2}
                className="mt-5 min-h-[42px] inline-flex items-center justify-center gap-2 px-6 py-2 bg-[var(--accent)] text-[#fcfbf8] font-serif-caps text-[11px] tracking-[0.2em] uppercase hover:bg-[var(--accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Open Invite</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              {noMatchQuery && (
                <p
                  role="alert"
                  className="mt-4 text-xs text-[var(--danger)] leading-relaxed"
                >
                  We couldn&rsquo;t find &ldquo;{noMatchQuery}&rdquo;. Try your full name or surname.
                </p>
              )}
            </form>
          </div>
        </PatrikaLeaf>
      </div>
    </main>
  );
}
