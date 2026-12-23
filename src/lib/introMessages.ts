import type { GuestRecord } from '../types/invite';

/**
 * Shared pool of warm, understated personal intro messages.
 * A deterministic hash maps each guest to the exact same message on every visit.
 */
export const PERSONAL_INTRO_MESSAGES: readonly string[] = [
  'Our celebration would feel incomplete without your warmth, laughter, and blessings beside us.',
  'Some journeys are meant to be shared with the people who matter most — we would be honored to have you there.',
  'From quiet memories to this joyful chapter, your presence has always meant so much to us.',
  'With hearts full of gratitude, we warmly invite you to gather with us as we begin our forever.',
  'The simplest gatherings hold the deepest joy — come celebrate these special days with us and our families.',
  'Your blessings have carried us this far, and we cannot wait to share these unforgettable moments with you.',
  'As two families come together in love and celebration, we would truly love to see you there.',
  'Life feels richer when shared with loved ones — thank you for being part of our story.',
  'We are saving a place for your smiles, stories, and blessings as we step into this new beginning.',
  'Between the music, the rituals, and the joy, having you with us is what will make it truly special.',
  'Your love and good wishes mean the world to us — come make new memories with us this wedding season.',
  'Every great chapter deserves familiar faces and warm hearts. We would be thrilled to celebrate with you.',
  'More than the venue or the lights, it is people like you who turn a celebration into a cherished memory.',
  'With open hearts and grateful smiles, we invite you to join us in celebrating the love we found.',
];

/**
 * Deterministic 32-bit FNV-1a hash from a guest's stable identifier/name.
 */
export function hashGuestKey(input: string): number {
  const normalized = input.trim().toLowerCase();
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function getPersonalIntroMessage(guest: Pick<GuestRecord, 'id' | 'displayName'>): string {
  const primaryName = guest.displayName.includes('/')
    ? guest.displayName.split('/')[0].trim()
    : guest.displayName.trim();
  // Key strictly on normalized primary name so the same person always receives the same message.
  const idx = hashGuestKey(primaryName) % PERSONAL_INTRO_MESSAGES.length;
  return PERSONAL_INTRO_MESSAGES[idx];
}
