import type { GuestRecord } from '../types/invite';

/**
 * 100 distinct, warm, understated wedding greeting messages.
 * A deterministic collision-free assignment maps each guest on the active list
 * to their own unique message (same guest always receives the exact same note).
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
  'Moments become treasures when shared with you — please come bless our new beginning together.',
  'Our biggest hope for these days is a room full of warmth, and you are right at the heart of it.',
  'From the first phera to the final dance, it would mean everything to have you cheering us on.',
  'Good company turns every milestone into magic — we cannot wait to welcome you to our wedding.',
  'We feel truly blessed to count you among the people we want beside us on our happiest days.',
  'Here is to laughter that lingers, blessings that last, and having you there to share them all.',
  'No celebration feels whole until we see your smile — please join us as our story takes this leap.',
  'Two hearts, two homes, and one joyous gathering — it simply would not be the same without you.',
  'We have been dreaming of this week for so long, and celebrating it with you makes it complete.',
  'Your kindness and grace have always brightened our lives; come light up our wedding days too.',
  'As we tie the knot, we want to look around and see the faces that make life feel like home.',
  'With joy in every step and gratitude in every thought, we warmly invite you to celebrate with us.',
  'Every beautiful tradition feels warmer when shared with family and friends we cherish like you.',
  'Come raise a toast, share a laugh, and send us into forever with your heartfelt blessings.',
  'Our love story brought us here, and your presence will make this chapter even more memorable.',
  'We would be deeply honored to have you witness the promises we make to each other.',
  'There is no sweeter gift than having our favorite people gathered under one roof.',
  'From the gentle morning rituals to the joyful evening lights, we hope you share every moment with us.',
  'Your presence has always been a quiet blessing — please join us as we begin this new life.',
  'When we imagine our wedding days, we picture laughter, music, and you smiling right beside us.',
  'Love grows brighter when celebrated together — thank you for being part of our happiest chapter.',
  'Please bring your stories, your blessings, and your brightest smile to celebrate our union.',
  'It takes a village of love to build a marriage, and we are grateful you are part of ours.',
  'We cannot wait to welcome you with open arms, warm tea, and joyful celebration.',
  'As our two worlds blend into one, your presence is the grace note we are hoping for.',
  'May these days be filled with music, warmth, and the comfort of celebrating right beside you.',
  'Having you with us as we say yes to forever would fill our hearts with immense joy.',
  'Some memories stay golden forever — come help us create the very best ones this spring.',
  'Your good wishes mean more than words can carry; we would love to thank you in person.',
  'Here is to new beginnings, timeless traditions, and celebrating every beat of it with you.',
  'Every smile in the crowd tells our story — we would be honored for yours to be one of them.',
  'With love gathered across years and miles, we invite you to share our wedding joy.',
  'The finest part of any wedding is welcoming back the people who mean the most.',
  'Come celebrate the quiet magic that brought us together and the bright years still ahead.',
  'Your warmth has shaped so many happy memories — let us make a few more unforgettable ones.',
  'We are stepping into a lifetime of togetherness and would love your blessings as we begin.',
  'In a season full of lights and marigolds, your presence will shine brightest of all.',
  'May we celebrate simply, laugh deeply, and treasure every moment we get to share with you.',
  'Our hearts are full as we prepare for this day, and celebrating with you makes it sweeter still.',
  'From our families to yours, thank you for being part of the love surrounding our wedding.',
  'We hope you can join us for a few days of color, melody, tradition, and heartfelt company.',
  'Your laughter belongs at our celebration — please come make our big days even brighter.',
  'As the shehnai plays and the lamps glow, nothing would make us happier than seeing you there.',
  'We treasure the bond we share with you and cannot wait to celebrate this milestone together.',
  'Come witness a promise made with love, surrounded by the people who inspire us every day.',
  'Each guest brings a piece of warmth to our story — we would truly love for you to bring yours.',
  'With joyful anticipation, we invite you to share in the blessings and beauty of our wedding.',
  'Life gives us a handful of truly unforgettable days; we would love to spend ours with you.',
  'Thank you for filling our lives with warmth — now come help us fill our wedding with joy.',
  'Let us gather for music, blessings, shared meals, and memories that stay long after the lights dim.',
  'Your presence is the kind of blessing no invitation card could ever fully describe.',
  'We are counting down the days until we can hug you, smile with you, and celebrate together.',
  'Come be part of the laughter during Haldi, the rhythm of Sangeet, and the grace of our vows.',
  'Every step toward forever feels lighter when walked beside people we love and admire.',
  'May these joyful days bring us closer still — we would be thrilled to celebrate with you.',
  'It is not just the vows we look forward to, but welcoming everyone we hold dear.',
  'We feel deeply lucky to share this milestone with a heart as warm as yours.',
  'Here is to bright mornings, starlit evenings, and sharing every joyous hour with you.',
  'As our families unite, your gracious presence will make our celebration truly complete.',
  'We would love nothing more than to see you smiling alongside us as we begin anew.',
  'Traditions feel timeless when the people around you mean the world — please join us.',
  'Come share in our happiness as two lives, two stories, and two families become one.',
  'Your blessings are the treasure we hope to carry into every chapter ahead of us.',
  'Between heartfelt rituals and happy reunions, this celebration was made for moments with you.',
  'We look forward to celebrating with warmth, simplicity, and your cherished company.',
  'The best stories are written alongside wonderful people — thank you for being in ours.',
  'With gratitude for the past and joy for the future, we invite you to our wedding.',
  'Nothing adds grace to a celebration quite like the presence of those we genuinely adore.',
  'Come soak in the warmth, savor the celebrations, and bless our journey ahead.',
  'We are thrilled to finally celebrate this love and would be honored to have you there.',
  'Let our wedding be a joyful pause to gather, laugh, and celebrate everything that matters.',
  'Your encouragement and affection have meant so much — please join us in celebrating our joy.',
  'Every song feels sweeter and every blessing feels deeper when shared right beside you.',
  'We cannot wait to look out across the celebration and catch your familiar smile.',
  'May our home begin with the blessings of the people who have warmed our hearts — like you.',
  'Please join us for these happy days of love, light, family, and timeless memories.',
  'Sharing this milestone with you is something we have truly been looking forward to.',
  'Here is to celebrating love the way it deserves — with warmth, grace, and cherished company.',
  'Come add your laughter to our memories and your blessings to the start of our forever.',
  'As the festivities unfold, we would be honored to share every joyful moment with you.',
  'Your company turns ordinary days bright and wedding days unforgettable — please come celebrate.',
  'With full hearts and grateful minds, we invite you to share in our wedding celebrations.',
  'We have saved a special welcome for you as our families come together in love.',
  'From the warmth of our homes to the joy of the celebrations, we truly hope to see you there.',
  'This journey has been full of quiet magic, and having you there completes the picture.',
  'Thank you for being someone we can always celebrate with — see you at the wedding.',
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
