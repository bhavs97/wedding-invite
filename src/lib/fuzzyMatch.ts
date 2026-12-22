import type { GuestRecord, MatchCandidate, MatchResult } from '../types/invite';

const HONORIFICS = new Set([
  'mr',
  'mrs',
  'ms',
  'miss',
  'dr',
  'prof',
  'shri',
  'sri',
  'smt',
  'late',
  'the',
  'and',
  'with',
  'plus',
  'guest',
  'guests',
  'family',
  'fam',
  'parivar',
  'ji',
  'uncle',
  'aunty',
  'auntie',
]);

function normalizeRaw(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Collapses common transliteration & spelling variants so names like
 * "Ria"/"Riya", "Arav"/"Aarav", "Shreya"/"Sreya", "Bhavya"/"Bhawya" stay close.
 */
function phoneticNormalize(input: string): string {
  return normalizeRaw(input)
    .replace(/ph/g, 'f')
    .replace(/sh/g, 's')
    .replace(/bh/g, 'b')
    .replace(/dh/g, 'd')
    .replace(/th/g, 't')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/ch/g, 'c')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/ai/g, 'e')
    .replace(/ay/g, 'e')
    .replace(/ey/g, 'e')
    .replace(/y/g, 'i')
    .replace(/w/g, 'v')
    .replace(/z/g, 'j')
    .replace(/q/g, 'k')
    .replace(/(.)\1+/g, '$1')
    .trim();
}

function meaningfulTokens(input: string): string[] {
  const tokens = normalizeRaw(input)
    .split(' ')
    .filter((t) => t.length > 0 && !HONORIFICS.has(t));
  return tokens.length > 0 ? tokens : normalizeRaw(input).split(' ').filter(Boolean);
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j += 1) {
    prev[j] = j;
  }

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j];
    }
  }

  return prev[b.length];
}

function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  return 1 - levenshtein(a, b) / maxLen;
}

function scorePair(queryRaw: string, candidateRaw: string): number {
  const qNorm = normalizeRaw(queryRaw);
  const cNorm = normalizeRaw(candidateRaw);
  if (!qNorm || !cNorm) return 0;

  // Exact match
  if (qNorm === cNorm) return 1.0;

  const qPhon = phoneticNormalize(queryRaw);
  const cPhon = phoneticNormalize(candidateRaw);
  if (qPhon === cPhon) return 0.96;

  // Direct string similarities
  const fullSim = similarity(qNorm, cNorm);
  const phonSim = similarity(qPhon, cPhon);

  // Token-based matching (handles partial names, swapped order, "& Family" suffixes)
  const qTokens = meaningfulTokens(queryRaw);
  const cTokens = meaningfulTokens(candidateRaw);

  if (qTokens.length === 0 || cTokens.length === 0) {
    return Math.max(fullSim, phonSim * 0.95);
  }

  let matchedSum = 0;
  let strongTokenMatches = 0;

  for (const qt of qTokens) {
    const qtp = phoneticNormalize(qt);
    let best = 0;
    for (const ct of cTokens) {
      const ctp = phoneticNormalize(ct);
      let s = Math.max(similarity(qt, ct), similarity(qtp, ctp) * 0.97);
      // Slight prefix bonus when typing at least 3 characters (e.g. "Raj" -> "Rajesh")
      if (qt.length >= 3 && (ct.startsWith(qt) || ctp.startsWith(qtp))) {
        const ratio = Math.min(qt.length / ct.length, 1);
        s = Math.max(s, 0.72 + ratio * 0.22);
      }
      if (s > best) best = s;
    }
    matchedSum += best;
    if (best >= 0.78) strongTokenMatches += 1;
  }

  const queryCoverage = matchedSum / qTokens.length;

  // Penalize slightly if query matches only 1 token of a multi-token name (e.g. just "Sharma")
  // so that "Rajesh Sharma" easily beats "Sharma" ambiguities while two "Sharma" entries tie closely.
  const specificityRatio = Math.min(qTokens.length / cTokens.length, 1);
  const tokenScore = queryCoverage * (0.86 + 0.14 * specificityRatio);

  // Exact full-name token set match (handles "Patel Aarav" matching "Aarav Patel")
  if (
    qTokens.length === cTokens.length &&
    strongTokenMatches === qTokens.length &&
    queryCoverage >= 0.94
  ) {
    return Math.max(0.95, tokenScore);
  }

  return Math.max(fullSim, phonSim * 0.96, tokenScore);
}

/**
 * Matches a guest query against the guest list.
 * - Jumps directly to `single` when there is a clear top match.
 * - Returns `ambiguous` (up to 4 options) only when multiple guests score closely.
 * - Returns `none` when no guest clears the minimum confidence threshold.
 */
export function matchGuestName(query: string, guests: GuestRecord[]): MatchResult {
  const cleaned = normalizeRaw(query);
  if (!cleaned || cleaned.length < 2 || guests.length === 0) {
    return { kind: 'none' };
  }

  const scored: MatchCandidate[] = guests.map((guest) => {
    const entries: { label: string; weight: number }[] = [
      { label: guest.displayName, weight: 1.0 },
      ...(guest.aliases ?? []).map((label) => ({ label, weight: 0.99 })),
      ...(guest.familyName ? [{ label: guest.familyName, weight: 0.78 }] : []),
    ].filter((entry) => Boolean(entry.label));

    let bestScore = 0;
    let bestLabel = guest.displayName;

    for (const entry of entries) {
      const s = scorePair(query, entry.label) * entry.weight;
      if (s > bestScore) {
        bestScore = s;
        bestLabel = entry.label;
      }
    }

    return { guest, score: bestScore, matchedOn: bestLabel };
  });

  scored.sort((a, b) => b.score - a.score);

  const top = scored[0];
  const MIN_MATCH_SCORE = 0.56;

  if (!top || top.score < MIN_MATCH_SCORE) {
    return { kind: 'none' };
  }

  // Collapse entries that are completely identical in name, family, and invite details
  const deduped: MatchCandidate[] = [];
  const seenSignatures = new Set<string>();
  for (const item of scored) {
    const sig = [
      normalizeRaw(item.guest.displayName),
      normalizeRaw(item.guest.familyName ?? ''),
      [...item.guest.eventIds].sort().join(','),
      JSON.stringify(item.guest.eventNotes ?? {}),
    ].join('|');
    if (seenSignatures.has(sig)) continue;
    seenSignatures.add(sig);
    deduped.push(item);
  }

  const best = deduped[0];
  const runnerUp = deduped[1];
  if (!runnerUp) {
    return { kind: 'single', guest: best.guest, score: best.score };
  }

  const margin = best.score - runnerUp.score;
  const AMBIGUITY_GAP = 0.085;
  const isCloseTie =
    runnerUp.score >= MIN_MATCH_SCORE &&
    (margin < AMBIGUITY_GAP || (best.score < 0.9 && runnerUp.score >= best.score - 0.12));

  if (isCloseTie) {
    const closeCandidates = deduped
      .filter((c) => c.score >= Math.max(MIN_MATCH_SCORE, best.score - 0.12))
      .slice(0, 6);
    if (closeCandidates.length >= 2) {
      return { kind: 'ambiguous', candidates: closeCandidates };
    }
  }

  return { kind: 'single', guest: best.guest, score: best.score };
}
