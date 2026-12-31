import type { GuestRecord } from '../types/invite';

/**
 * 100 distinct, short, warm semi-formal wedding greeting messages.
 * A deterministic collision-free assignment maps each guest on the active list
 * to their own unique message (same guest always receives the exact same note).
 */
export const PERSONAL_INTRO_MESSAGES: readonly string[] = [
  'It wouldn’t feel the same without you celebrating beside us.',
  'We’d truly love to have you there as we begin our forever.',
  'Save the date — we can’t wait to celebrate this with you.',
  'Your warmth and smiles are exactly what this celebration needs.',
  'Come share the laughter, blessings, and joy of our wedding.',
  'Our favorite moments are always better with you in the room.',
  'We’re saving a special seat just for you — please join us.',
  'Here’s to love, laughter, and celebrating right beside you.',
  'Having you with us will make this week truly unforgettable.',
  'We’d be so happy to welcome you to our wedding celebrations.',
  'Two families, one joyful celebration — come be part of it.',
  'Bring your blessings and your brightest smile to celebrate with us.',
  'No celebration feels complete until you’re there with us.',
  'We’ve been looking forward to celebrating this milestone with you.',
  'Come celebrate love, good company, and a joyful new beginning.',
  'Your presence means the world — we’d love to see you there.',
  'Join us for warm memories, music, and heartfelt celebrations.',
  'We’d be honored to have you cheering us on this wedding week.',
  'Good times are sweeter when shared with people like you.',
  'Let’s make some wonderful memories together — see you there.',
  'Your love and blessings make this chapter even more special.',
  'Come join our families as we celebrate this happy beginning.',
  'We can’t wait to catch up, smile, and celebrate with you.',
  'Thank you for being part of our story — come celebrate it.',
  'A joyful gathering just isn’t the same without your warmth.',
  'We’d love nothing more than to see you celebrating with us.',
  'Join us for laughter, blessings, and a celebration from the heart.',
  'Every beautiful milestone deserves familiar smiles like yours.',
  'Come share in our happiness as we tie the knot.',
  'Please mark your calendar — we truly hope to see you there.',
  'Celebrating with you is what we’re looking forward to most.',
  'May we share this happy week of music, love, and warmth.',
  'Your company turns every celebration into a cherished memory.',
  'We’re so excited to welcome you and celebrate together.',
  'Here’s to happy reunions and celebrating our big day with you.',
  'Our wedding wishlist starts with having you right beside us.',
  'Come enjoy good food, great company, and heartfelt celebrations.',
  'We’d love your blessings as we step into this new chapter.',
  'It means so much to share these special days with you.',
  'Join us in celebrating the love, laughter, and journey ahead.',
  'We’re counting down the days until we can celebrate with you.',
  'Warm smiles and cherished company — that’s what we’re hoping for.',
  'Please come bless our new beginning and share the joy.',
  'Nothing adds warmth to a wedding quite like your presence.',
  'We’d be thrilled to have you with us for the festivities.',
  'Come be part of the music, rituals, and joyful moments.',
  'Celebrating our favorite chapter with our favorite people — you.',
  'Let’s pause the rush and celebrate something truly happy together.',
  'Your kindness has always mattered — come celebrate our joy.',
  'We warmly invite you to share in our wedding happiness.',
  'Expect warm welcomes, joyful music, and great memories together.',
  'We couldn’t picture this celebration without seeing you there.',
  'Come add your warmth and laughter to our special days.',
  'So grateful to have you in our lives — see you at the wedding.',
  'Join us as two families gather in love and celebration.',
  'Your presence is the sweetest gift we could ask for.',
  'Here’s to joyful traditions and celebrating every bit with you.',
  'We’d truly appreciate having you share this milestone with us.',
  'Come celebrate a promise of love surrounded by warmth.',
  'A celebration feels brighter the moment you walk in.',
  'Looking forward to sharing smiles, stories, and blessings with you.',
  'Our hearts are full — come share this happy week with us.',
  'We’re saving a warm welcome for you at our celebration.',
  'May these joyful days bring us together in the best way.',
  'Please join us to laugh, celebrate, and bless our journey.',
  'Every joyful memory ahead gets even better with you there.',
  'We’d love to look out and see your familiar smile.',
  'Come toast to love, togetherness, and happy days ahead.',
  'Having you celebrate with us makes everything feel complete.',
  'From our families to yours — we’d love to welcome you.',
  'Join us for a few unforgettable days of love and light.',
  'We hope you can celebrate this special occasion with us.',
  'Your blessings have carried us here — come celebrate with us.',
  'Good food, warm laughter, and you — the perfect wedding.',
  'We’re delighted to invite you to share in our celebration.',
  'Come share the happiness of two hearts becoming one.',
  'Nothing beats celebrating life’s big moments with loved ones.',
  'Let’s gather for blessings, music, and wonderful company.',
  'We’re thrilled to celebrate this milestone alongside you.',
  'Your warmth makes every gathering feel right at home.',
  'Come celebrate our union with smiles, music, and joy.',
  'It’s finally happening — we’d love for you to join us.',
  'Thank you for always wishing us well — come celebrate now.',
  'We look forward to welcoming you with open arms and joy.',
  'Here’s to new beginnings, timeless bonds, and your company.',
  'Please join us as we turn this joyful page together.',
  'Sharing this celebration with you means more than words say.',
  'Come enjoy the rituals, laughter, and warmth of our wedding.',
  'We’d be so grateful to celebrate our big days with you.',
  'Every moment feels brighter when celebrated side by side.',
  'Mark your dates for love, blessings, and joyful company.',
  'We’d genuinely love to share this happy chapter with you.',
  'Come help us fill these special days with warmth and smiles.',
  'Celebrating love is even sweeter when you’re right there.',
  'Join us for heartfelt moments and happy celebrations together.',
  'Your blessings and good wishes are truly dear to us.',
  'We can’t wait to host you and celebrate in style.',
  'Come share the joy, the music, and a memorable week.',
  'Our celebration awaits your warmth, smiles, and blessings.',
  'Simply put — we’d love to have you celebrate with us.',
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

/**
 * Build a deterministic, collision-free mapping from guest ID -> unique message
 * across the active side's guest list (guaranteed unique whenever guestCount <= 100).
 */
export function assignUniqueIntroMessages(
  guests: readonly Pick<GuestRecord, 'id' | 'displayName'>[]
): Map<string, string> {
  const total = PERSONAL_INTRO_MESSAGES.length;
  const used = new Set<number>();
  const map = new Map<string, string>();

  const ordered = [...guests].sort((a, b) => a.id.localeCompare(b.id));
  for (const guest of ordered) {
    const primaryName = guest.displayName.includes('/')
      ? guest.displayName.split('/')[0].trim()
      : guest.displayName.trim();
    let idx = hashGuestKey(`${primaryName}::${guest.id}`) % total;
    if (used.size < total) {
      while (used.has(idx)) {
        idx = (idx + 1) % total;
      }
      used.add(idx);
    }
    map.set(guest.id, PERSONAL_INTRO_MESSAGES[idx]);
  }
  return map;
}

export function getPersonalIntroMessage(
  guest: Pick<GuestRecord, 'id' | 'displayName'>,
  messageMap?: Map<string, string>
): string {
  const mapped = messageMap?.get(guest.id);
  if (mapped) return mapped;
  const primaryName = guest.displayName.includes('/')
    ? guest.displayName.split('/')[0].trim()
    : guest.displayName.trim();
  const idx = hashGuestKey(primaryName) % PERSONAL_INTRO_MESSAGES.length;
  return PERSONAL_INTRO_MESSAGES[idx];
}
