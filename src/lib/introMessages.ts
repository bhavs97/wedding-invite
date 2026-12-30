import type { GuestRecord } from '../types/invite';

/**
 * 100 distinct, warm, semi-casual wedding greeting messages with a light playful touch.
 * A deterministic collision-free assignment maps each guest on the active list
 * to their own unique message (same guest always receives the exact same note).
 */
export const PERSONAL_INTRO_MESSAGES: readonly string[] = [
  'Fair warning: there will be way too much food, loud laughter, and happy dancing — and we really want you right in the middle of it.',
  'Good weddings are made of great people, not just fancy lights. So please save us a date and come celebrate!',
  'We promised to keep things simple, then remembered how fun our favorite people are. Come make this celebration unforgettable.',
  'Our playlist is ready, our hearts are full, and the only thing missing now is you celebrating right beside us.',
  'Consider this your official excuse to dress up, eat well, and celebrate our big day with us.',
  'Honestly, half the fun of getting married is having all our favorite humans in one place. Hope to see you there!',
  'We could throw the biggest party in town, and it still wouldn’t feel right without you smiling in the crowd.',
  'Bring your appetite, your blessings, and maybe your dancing shoes — we want you with us for every happy moment.',
  'Two families, one big celebration, and plenty of memories waiting to happen. Come join the fun with us!',
  'No fancy speech needed — we just really love having you in our lives and would be so happy to celebrate together.',
  'Expect warm hugs, questionable dance moves, and very good food. Please come help us make it a wedding to remember.',
  'We picked the dates, booked the music, and now we’re just waiting on our favorite guest — you!',
  'If there’s one week we want you to clear your calendar for, it’s this one. Come celebrate with us!',
  'Less stiff formality, more genuine laughter and good company. We’d truly love to see you there.',
  'Every good story needs its favorite characters at the big chapter — we can’t celebrate this one without you.',
  'Between the Haldi chaos and the wedding vows, having you cheering us on is what we’re most excited about.',
  'Your presence is literally our favorite wedding gift (zero pressure, just show up and celebrate with us!).',
  'We’re trading quiet weekends for marigolds, music, and a whole lot of joy — come be part of it!',
  'A celebration feels ten times warmer when familiar smiles walk through the door. Can’t wait to welcome you.',
  'Mark the calendar, tell your alarm it’s off duty, and come celebrate the start of our forever with us.',
  'From heartfelt rituals to second helpings of dessert, we want to share all the best bits of this wedding with you.',
  'We didn’t want a wedding that just looks pretty — we wanted one filled with people we genuinely love celebrating with.',
  'Turns out finding “the one” is great, and celebrating it with you makes it even better. See you there!',
  'Come for the blessings and traditions, stay for the laughter, the food, and a really good time together.',
  'Our favorite part of planning this wedding? Picturing you there, smiling, laughing, and celebrating with us.',
  'Big day, big smiles, and a guest list full of hearts we treasure. We’d love nothing more than to see you.',
  'Let’s skip the “wish we could make it” text — come be there in person and celebrate this happy week with us!',
  'We’re bringing the love, the music, and the good vibes; you just bring yourself and that wonderful smile.',
  'A little sparkle, a lot of warmth, and all the people who matter most — that includes you!',
  'Think of this as a happy reunion disguised as a wedding. We can’t wait to catch up and celebrate with you.',
  'Whether you’re here for the emotional vows or the snack counter, we’re just thrilled to have you with us.',
  'Some days deserve extra laughter and full plates — ours is coming up, and we’d love you right there.',
  'No formal RSVP essay required: just say yes, show up happy, and help us kick off this new chapter.',
  'We’re pretty sure a wedding isn’t officially official until our favorite people are there cheering. That’s you!',
  'Good music hits harder and happy moments last longer when shared with people like you. Come celebrate!',
  'From the first toast to the last photo, we want your warmth and laughter sprinkled all over our wedding week.',
  'We saved you a spot among the people who mean the absolute most to us. Hope you’re ready to celebrate!',
  'Getting married is exciting — celebrating it surrounded by people we actually adore is the real magic.',
  'Put your out-of-office message on and come soak in a few joyful days of love, food, and family with us.',
  'Our guest list is basically a highlight reel of people who made our lives better — so of course we want you there!',
  'There’s nothing quite like looking across a happy room and spotting a face that feels like home. Come join us.',
  'Warning: heartfelt smiles, happy tears, and generous dessert portions ahead. We really hope to see you there!',
  'We’re finally tying the knot, and we couldn’t picture saying “I do” without having you celebrate with us.',
  'The best memories aren’t staged for photos — they happen when good people gather to celebrate. Come make some with us!',
  'Come share a laugh, grab a plate, and send us into married life with all your wonderful energy and blessings.',
  'We love our families, we love our story, and we’d love having you right beside us as it all comes together.',
  'Skip the scrolling and come live the moments with us — music, marigolds, blessings, and lots of fun await.',
  'Just two happy people asking one simple thing: please come celebrate our favorite week of the year with us!',
  'Great company is the secret ingredient to every unforgettable wedding, and you’re right at the top of our list.',
  'You’ve cheered us on through plenty of moments — now come help us celebrate our biggest, happiest one yet!',
  'We’re dusting off our finest outfits and biggest smiles, and we can’t wait to welcome you to the celebration.',
  'If joy had a guest list, your name would be written in gold right at the top. Please come celebrate with us!',
  'Tradition meets a whole lot of heart — come laugh, dance, eat well, and celebrate our new beginning.',
  'Not to brag, but we think this wedding is going to be pretty special — especially with you right there.',
  'Bring your stories, your brightest smile, and your best mood — we’ll take care of the music and celebrations!',
  'One ring, two hearts, and a whole crowd of favorite people. Wouldn’t feel complete without you there!',
  'We’ve been looking forward to hugging you, catching up, and celebrating together for the longest time.',
  'The lights are going up and the countdown is officially on — we’d be over the moon to have you celebrate with us.',
  'Sure, the decor will be lovely, but watching our loved ones laugh together is what we’re really here for.',
  'Life gets busy fast, so let’s pause everything for a couple of days and celebrate something truly happy together.',
  'Consider this your golden ticket to joyful rituals, warm company, and way too many sweets with us.',
  'We want the kind of wedding you still smile about months later — and that starts with having you with us.',
  'Every chapter gets brighter when the right people show up. Thank you for being one of ours — see you there!',
  'Good times are even better when shared, and we can’t think of anyone better to share our wedding joy with.',
  'Come for the ceremony, stay for the fun, leave with a full heart (and hopefully a very full stomach).',
  'We’re keeping the mood joyful, the food memorable, and the guest list full of people we truly love — like you.',
  'Your blessings have always meant the world to us; now come celebrate this happy leap in person!',
  'Honestly, we just want a room buzzing with laughter and love, and you’re a big part of that picture.',
  'Let’s trade everyday routines for a few colorful, music-filled days celebrating love together.',
  'You’re not just invited to watch us get married — we want you right beside us soaking in all the happiness!',
  'Counting down the days until we get to welcome you with big smiles, warm vibes, and proper wedding joy.',
  'A little bit of tradition, a whole lot of laughter, and the best company we could ask for — hope to see you!',
  'We’ve waited so long for this celebration, and sharing it with you makes every moment twice as sweet.',
  'Please bring your happiest energy — ours is already sky high, and we’d love to celebrate side by side!',
  'It takes a lot of love to build a wedding week this warm, and you’re right at the heart of why it’s special.',
  'Forget formal invitations for a second: we genuinely just want you there celebrating this day with us!',
  'There will be music, blessings, chai, and probably a few surprise dance steps. Come join the celebration!',
  'Our favorite sound in the world? Our favorite people laughing together. Please come fill the room with yours.',
  'We’re so ready to start this adventure, and kicking it off with you by our side would mean everything.',
  'Come celebrate two hearts saying yes — and enjoy a genuinely warm, lively gathering while you’re at it.',
  'Real talk: the wedding wouldn’t feel nearly as joyful without your familiar smile welcoming us into forever.',
  'Pack your favorite festive outfit and come share a few unforgettable days of love and laughter with us.',
  'From quiet blessings to loud cheers, we want you right there for the moments we’ll remember forever.',
  'Think warm welcomes, happy conversations, and zero boring moments — we’d be thrilled to have you join us!',
  'We love celebrating life’s big wins with the people who make ordinary days great too. That means you!',
  'Our calendar is circled in gold and we’re hoping yours is too — come celebrate our wedding with us!',
  'There’s no better way to begin our forever than surrounded by kindness, laughter, and you.',
  'Ready for good tunes, great food, and even better company? Because we’d love to save a seat just for you.',
  'More smiles, more warmth, more memories together — that’s our whole wedding wishlist, starting with you!',
  'We’re bringing our families and favorite people under one roof, and saving a special welcome for you.',
  'Whether you tear up at the vows or head straight for the mithai, we just want you celebrating right with us!',
  'It’s finally happening — and we wouldn’t dream of celebrating this milestone without inviting you to share it.',
  'Come laugh with us, bless our journey, and enjoy a couple of days where happiness is the only agenda.',
  'Our story just got its biggest upgrade, and we want you there in person to celebrate the next chapter!',
  'Simply put: you mean a lot to us, and having you there to celebrate makes our wedding feel complete.',
  'Bring your camera, your appetite, and your warm heart — we’re making memories you won’t want to miss.',
  'We can’t promise we won’t smile the entire week, especially if you’re right there celebrating with us!',
  'Here’s to happy reunions, timeless traditions, and celebrating love the joyful way — right alongside you.',
  'No long speech, just an honest invitation: come share the laughter, the food, and the joy of our big day!',
  'The countdown is on, the excitement is real, and we honestly can’t wait to celebrate every bit with you.',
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
