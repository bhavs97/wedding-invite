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
    .replace(/[^a-z0-9\s+]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Collapses common Indian/English transliteration & spelling variants
 * (e.g. Neeta/Nita, Piyush/Piysh, Ria/Riya, Aishwaria/Aishwarya).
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
    .replace(/jh/g, 'j')
    .replace(/ch/g, 'c')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/ai/g, 'e')
    .replace(/ay/g, 'e')
    .replace(/ey/g, 'e')
    .replace(/ia/g, 'ya')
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
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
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

function stripIndianSuffix(token: string): string {
  const m = token.match(/^([a-z]{3,}?)(?:bhai|ben)$/);
  return m ? m[1] : token;
}

function tokenSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1.0;

  const rawSim = similarity(a, b);
  const pa = phoneticNormalize(a);
  const pb = phoneticNormalize(b);
  if (pa === pb) return 0.96;

  // Handle Indian honorific suffixes attached to names (e.g. Popat <-> Popatbhai,
  // Rajesh <-> Rajeshbhai, Madhu <-> Madhuben, Vasanti <-> Vasantiben).
  const sa = stripIndianSuffix(a);
  const sb = stripIndianSuffix(b);
  if (sa !== a || sb !== b) {
    if (sa === sb) return 0.97;
    const psa = phoneticNormalize(sa);
    const psb = phoneticNormalize(sb);
    if (psa === psb) return 0.95;
  }

  const phonSim = similarity(pa, pb) * 0.94;
  return Math.max(rawSim, phonSim);
}

/**
 * Collapses entries that share identical name, family, and invite details
 * (e.g. accidental exact duplicate rows in the master sheet).
 */
function dedupeCandidates(candidates: MatchCandidate[]): MatchCandidate[] {
  const out: MatchCandidate[] = [];
  const seen = new Set<string>();
  for (const item of candidates) {
    const sig = [
      normalizeRaw(item.guest.displayName),
      normalizeRaw(item.guest.familyName ?? ''),
      [...item.guest.eventIds].sort().join(','),
      JSON.stringify(item.guest.eventNotes ?? {}),
    ].join('|');
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push(item);
  }
  return out;
}

function finalizeList(list: MatchCandidate[]): MatchResult {
  const deduped = dedupeCandidates([...list].sort((a, b) => b.score - a.score));
  if (deduped.length === 0) return { kind: 'none' };
  if (deduped.length === 1) {
    return {
      kind: 'single',
      guest: deduped[0].guest,
      score: deduped[0].score,
      matchedOn: deduped[0].matchedOn,
    };
  }
  return { kind: 'ambiguous', candidates: deduped.slice(0, 8) };
}

function getGuestNameEntries(guest: GuestRecord): {
  label: string;
  tokens: string[];
  firstToken: string;
  lastTokens: string[];
  isAlias: boolean;
}[] {
  const result: {
    label: string;
    tokens: string[];
    firstToken: string;
    lastTokens: string[];
    isAlias: boolean;
  }[] = [];

  const push = (label: string, isAlias: boolean) => {
    const tokens = meaningfulTokens(label);
    if (tokens.length === 0) return;
    result.push({
      label,
      tokens,
      firstToken: tokens[0],
      lastTokens: tokens.slice(1),
      isAlias,
    });
  };

  push(guest.displayName, false);
  for (const alias of guest.aliases ?? []) {
    if (alias.trim()) push(alias, true);
  }
  return result;
}

/**
 * First-Name-First Priority Fuzzy Matcher
 *
 * Resolution order:
 * 1. Exact full-name match (e.g. "Hetal Doshi", "Bhavin Sanghvi", "Aman Shah").
 * 2. Exact / strong first-name match — priority is ALWAYS first name over surname!
 *    - If only 1 guest matches that first name (e.g. "Neeta Doshi" -> "Neeta",
 *      "Rajesh Shah" -> "Rajesh"), return that guest immediately and NEVER leak
 *      unrelated guests who share the surname.
 *    - If multiple guests share that first name (e.g. "Hetal", "Bhavin", "Poonam"),
 *      use the typed surname/family name ONLY to narrow within those guests.
 *      If the typed surname matches none of them, disambiguate ONLY among the
 *      guests who share that first name.
 * 3. Exact / strong family-name match (e.g. "Dilip Doshi", "Popat Gala", "Brijesh Shah").
 * 4. Surname-only match (when user typed just a surname like "Doshi", "Gala", "Sanghvi").
 * 5. Careful fuzzy fallback for genuine typos.
 */
export function matchGuestName(query: string, guests: GuestRecord[]): MatchResult {
  const qNorm = normalizeRaw(query);
  if (!qNorm || qNorm.length < 2 || guests.length === 0) {
    return { kind: 'none' };
  }

  const qTokens = meaningfulTokens(query);
  if (qTokens.length === 0) return { kind: 'none' };
  const qFirst = qTokens[0];
  const qRest = qTokens.slice(1);

  // ── Tier 1: Exact normalized multi-word full-name match (including aliases) ──
  // Single-word queries fall through to Tier 2 so e.g. "Poonam" still disambiguates
  // between "Poonam" and "Poonam Rambhia".
  if (qTokens.length >= 2) {
    const exactFull: MatchCandidate[] = [];
    for (const guest of guests) {
      const entries = getGuestNameEntries(guest);
      for (const entry of entries) {
        if (normalizeRaw(entry.label) === qNorm) {
          exactFull.push({ guest, score: entry.isAlias ? 0.99 : 1.0, matchedOn: entry.label });
          break;
        }
      }
    }
    if (exactFull.length > 0) {
      return finalizeList(exactFull);
    }

    // Exact household name match for multi-person labels like "Disha & Umang Gosar"
    // so they return the entire household rather than only the first person named.
    if (qTokens.length >= 3 || qNorm.includes(' and ')) {
      const exactFamily: MatchCandidate[] = [];
      for (const guest of guests) {
        if (guest.familyName && normalizeRaw(guest.familyName) === qNorm) {
          exactFamily.push({ guest, score: 0.99, matchedOn: guest.familyName });
        }
      }
      if (exactFamily.length > 0) {
        return finalizeList(exactFamily);
      }
    }
  }

  // ── Tier 2: First-Name Priority Match ──
  // Compute best first-name similarity for every guest (checking displayName + aliases).
  const firstMatches: {
    guest: GuestRecord;
    firstScore: number;
    entry: ReturnType<typeof getGuestNameEntries>[number];
  }[] = [];

  for (const guest of guests) {
    const entries = getGuestNameEntries(guest);
    let bestFirst = 0;
    let bestEntry = entries[0];
    for (const entry of entries) {
      const s = tokenSimilarity(qFirst, entry.firstToken);
      const adjusted = entry.isAlias ? s * 0.995 : s;
      if (adjusted > bestFirst) {
        bestFirst = adjusted;
        bestEntry = entry;
      }
    }
    if (bestEntry) {
      firstMatches.push({ guest, firstScore: bestFirst, entry: bestEntry });
    }
  }

  // Prioritize exact first-name hits first (1.0) so e.g. "Bhavi" doesn't mix with "Bhavin"
  // and "Bhavin" doesn't mix with "Bhavi".
  const exactFirstHits = firstMatches.filter((m) => m.firstScore >= 0.99);
  const strongFirstHits =
    exactFirstHits.length > 0
      ? exactFirstHits
      : firstMatches.filter((m) => m.firstScore >= 0.93); // phonetic exact (Nita -> Neeta, Riy -> Riya)

  const FIRST_FUZZY_THRESHOLD = 0.78;
  const fuzzyFirstHits =
    strongFirstHits.length > 0
      ? strongFirstHits
      : firstMatches.filter((m) => {
          if (m.firstScore < FIRST_FUZZY_THRESHOLD) return false;
          // Ensure top fuzzy hit isn't wildly stronger than this candidate
          const topFirst = Math.max(...firstMatches.map((x) => x.firstScore));
          return m.firstScore >= topFirst - 0.08;
        });

  if (fuzzyFirstHits.length > 0) {
    // If query includes a surname / second token, try narrowing WITHIN the first-name matches ONLY!
    // Include phonetic-exact first-name matches (e.g. "Bhumi Gala" -> "Bhoomi Gala") while narrowing,
    // but fall back strictly to fuzzyFirstHits if the surname doesn't match any of them.
    if (qRest.length > 0) {
      const surnamePool =
        strongFirstHits.length > 0
          ? firstMatches.filter((m) => m.firstScore >= 0.93)
          : fuzzyFirstHits;
      const narrowed = surnamePool
        .map((m) => {
          const surnameTokens = [
            ...m.entry.lastTokens,
            ...(m.guest.familyName ? meaningfulTokens(m.guest.familyName) : []),
          ];
          let bestLast = 0;
          for (const qt of qRest) {
            for (const st of surnameTokens) {
              const s = tokenSimilarity(qt, st);
              if (s > bestLast) bestLast = s;
            }
          }
          return {
            guest: m.guest,
            matchedOn: m.entry.label,
            firstScore: m.firstScore,
            lastScore: bestLast,
            score: m.firstScore * 0.6 + bestLast * 0.4,
          };
        })
        .sort((a, b) => b.score - a.score);

      // If at least one same-first-name guest actually matches the typed surname, return ONLY those.
      const strongLastMatches = narrowed.filter((n) => n.lastScore >= 0.8);
      if (strongLastMatches.length > 0) {
        const topScore = strongLastMatches[0].score;
        const winners = strongLastMatches.filter((n) => n.score >= topScore - 0.06);
        return finalizeList(
          winners.map((w) => ({
            guest: w.guest,
            score: w.score,
            matchedOn: w.matchedOn,
          }))
        );
      }
    }

    // No surname narrowing matched (or query was first-name only):
    // Return ONLY the guest(s) matching the first name — NEVER leak other surnames!
    return finalizeList(
      fuzzyFirstHits.map((m) => ({
        guest: m.guest,
        score: m.firstScore,
        matchedOn: m.entry.label,
      }))
    );
  }

  // ── Tier 3: Household / Family Name Match (e.g. "Dilip Doshi", "Popat Gala", "Dilip", "Popat") ──
  const familyHits: MatchCandidate[] = [];
  for (const guest of guests) {
    if (!guest.familyName) continue;
    const fTokens = meaningfulTokens(guest.familyName);
    if (fTokens.length === 0) continue;

    // Full family name match (multi-word queries, stripping -bhai/-ben suffixes)
    if (qTokens.length >= 2) {
      const qStripped = qTokens.map(stripIndianSuffix).join(' ');
      const fStripped = fTokens.map(stripIndianSuffix).join(' ');
      const fullSim = Math.max(
        similarity(qNorm, normalizeRaw(guest.familyName)),
        similarity(phoneticNormalize(qNorm), phoneticNormalize(guest.familyName)) * 0.96,
        similarity(qStripped, fStripped) * 0.97
      );
      if (fullSim >= 0.82 && fTokens.length >= 2) {
        familyHits.push({ guest, score: fullSim, matchedOn: guest.familyName });
        continue;
      }
    }

    // Family head first name match (e.g. "Dilip" -> Dilip Doshi family, "Popat" -> Popat Gala family)
    const famFirstScore = tokenSimilarity(qFirst, fTokens[0]);
    if (famFirstScore >= 0.88) {
      familyHits.push({ guest, score: famFirstScore, matchedOn: guest.familyName });
    }
  }
  if (familyHits.length > 0) {
    const topFam = Math.max(...familyHits.map((f) => f.score));
    const bestFam = familyHits.filter((f) => f.score >= topFam - 0.05);
    return finalizeList(bestFam);
  }

  // ── Tier 4: Surname-Only Match (e.g. "Doshi", "Shah", "Gala", "Sanghvi") ──
  if (qTokens.length === 1) {
    const surnameHits: MatchCandidate[] = [];
    for (const guest of guests) {
      const entries = getGuestNameEntries(guest);
      const lastPool = [
        ...entries.flatMap((e) => e.lastTokens),
        ...(guest.familyName ? meaningfulTokens(guest.familyName).slice(1) : []),
      ];
      let bestLast = 0;
      for (const st of lastPool) {
        const s = tokenSimilarity(qFirst, st);
        if (s > bestLast) bestLast = s;
      }
      // Require exact or near-exact surname match so "Shah" never drags in "Sahil"
      if (bestLast >= 0.92) {
        surnameHits.push({ guest, score: bestLast, matchedOn: guest.displayName });
      }
    }
    if (surnameHits.length > 0) {
      return finalizeList(surnameHits);
    }
  }

  // ── Tier 5: Careful Full-String Fuzzy Fallback (for rare typos on full name) ──
  const fallbackHits: MatchCandidate[] = [];
  for (const guest of guests) {
    const entries = getGuestNameEntries(guest);
    let best = 0;
    let bestLabel = guest.displayName;
    for (const entry of entries) {
      const s = Math.max(
        similarity(qNorm, normalizeRaw(entry.label)),
        similarity(phoneticNormalize(qNorm), phoneticNormalize(entry.label)) * 0.95
      );
      if (s > best) {
        best = s;
        bestLabel = entry.label;
      }
    }
    if (best >= 0.72) {
      fallbackHits.push({ guest, score: best, matchedOn: bestLabel });
    }
  }

  if (fallbackHits.length > 0) {
    fallbackHits.sort((a, b) => b.score - a.score);
    const topScore = fallbackHits[0].score;
    const close = fallbackHits.filter((c) => c.score >= topScore - 0.08);
    return finalizeList(close);
  }

  return { kind: 'none' };
}
