import assert from 'node:assert/strict';
import bhavyaData from '../src/data/bhavyaSnapshot.json';
import rajviData from '../src/data/rajviSnapshot.json';
import { matchGuestName } from '../src/lib/fuzzyMatch';
import {
  assignUniqueIntroMessages,
  getPersonalIntroMessage,
  PERSONAL_INTRO_MESSAGES,
} from '../src/lib/introMessages';
import type { GuestRecord, InviteSnapshot, MatchResult } from '../src/types/invite';

const bhavya = bhavyaData as InviteSnapshot;
const rajvi = rajviData as InviteSnapshot;

const failures: { group: string; name: string; message: string }[] = [];
let passed = 0;

function test(group: string, name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
  } catch (err) {
    failures.push({
      group,
      name,
      message: err instanceof Error ? err.message : String(err),
    });
  }
}

function matchedNames(res: MatchResult): string[] {
  if (res.kind === 'none') return [];
  if (res.kind === 'single') return [res.guest.displayName];
  return res.candidates.map((c) => c.guest.displayName);
}

function greetingName(guest: GuestRecord): string {
  return guest.displayName.includes('/')
    ? guest.displayName.split('/')[0].trim()
    : guest.displayName;
}

function firstToken(name: string): string {
  return name.toLowerCase().trim().split(/[\s/]+/)[0];
}

// ── 1. Data Invariants ──────────────────────────────────────────────────────
test('data', 'Bhavya side has 93 guests and 5 events (with Baraat and Pre-Wedding)', () => {
  assert.equal(bhavya.guests.length, 93);
  assert.equal(bhavya.events.length, 5);
  assert.equal(bhavya.meta.primaryName, 'Bhavya');
  assert.equal(bhavya.meta.partnerName, 'Rajvi');
  assert.equal(bhavya.meta.names, 'Bhavya & Rajvi');
  assert.equal(bhavya.meta.familyCard?.primary.name, 'Bhavya');
  assert.equal(bhavya.meta.familyCard?.partner.name, 'Rajvi');
  const wed = bhavya.events.find((e) => e.id === '2nd-mar-wedding');
  assert.ok(wed?.schedule?.some((s) => /baraat/i.test(s.label)));
});

test('data', 'Rajvi side has 35 guests and 4 events with zero Pre-Wedding and no Baraat', () => {
  assert.equal(rajvi.guests.length, 35);
  assert.equal(rajvi.events.length, 4);
  assert.equal(rajvi.meta.primaryName, 'Rajvi');
  assert.equal(rajvi.meta.partnerName, 'Bhavya');
  assert.equal(rajvi.meta.names, 'Rajvi & Bhavya');
  assert.equal(rajvi.meta.familyCard?.primary.name, 'Rajvi');
  assert.equal(rajvi.meta.familyCard?.partner.name, 'Bhavya');
  const wed = rajvi.events.find((e) => e.id === '2nd-mar-wedding');
  assert.equal(wed?.schedule?.some((s) => /baraat/i.test(s.label)) ?? false, false);
  assert.equal(
    rajvi.events.some((e) => e.id === '26th-feb-pre-wedding'),
    false,
    'Rajvi events must not include Pre-Wedding'
  );
  for (const g of rajvi.guests) {
    assert.equal(
      g.eventIds.includes('26th-feb-pre-wedding'),
      false,
      `Guest ${g.displayName} on Rajvi side must not include Pre-Wedding`
    );
    assert.equal(g.eventIds.length, 4, `${g.displayName} should have 4 events`);
  }
});

test('data', 'No duplicate displayName+familyName rows within either side', () => {
  for (const [side, snap] of [
    ['bhavya', bhavya],
    ['rajvi', rajvi],
  ] as const) {
    const seen = new Set<string>();
    for (const g of snap.guests) {
      const key = `${g.displayName.toLowerCase().trim()}|${(g.familyName ?? '').toLowerCase().trim()}`;
      assert.equal(seen.has(key), false, `Duplicate row in ${side}: ${key}`);
      seen.add(key);
    }
  }
});

test('data', 'No trailing/leading whitespace in displayName or familyName', () => {
  for (const [side, snap] of [
    ['bhavya', bhavya],
    ['rajvi', rajvi],
  ] as const) {
    for (const g of snap.guests) {
      assert.equal(g.displayName, g.displayName.trim(), `${side} untrimmed displayName: "${g.displayName}"`);
      if (g.familyName) {
        assert.equal(g.familyName, g.familyName.trim(), `${side} untrimmed familyName: "${g.familyName}"`);
      }
    }
  }
});

test('data', 'Prithvi and Ishika are Wedding only (no Reception)', () => {
  for (const name of ['Prithvi', 'Ishika']) {
    const g = bhavya.guests.find((x) => x.displayName === name);
    assert.ok(g, `Missing ${name}`);
    assert.deepEqual(g.eventIds, ['2nd-mar-wedding']);
  }
});

test('data', 'No Family Any 2 notes remain on either side', () => {
  for (const [side, snap] of [
    ['bhavya', bhavya],
    ['rajvi', rajvi],
  ] as const) {
    for (const g of snap.guests) {
      const notes = Object.values(g.eventNotes ?? {});
      assert.equal(
        notes.some((n) => /family\s+any\s+2/i.test(n)),
        false,
        `${side}: ${g.displayName} still has Family Any 2 note`
      );
    }
  }
});

test('data', 'All guests reference only valid event IDs for their side', () => {
  for (const [side, snap] of [
    ['bhavya', bhavya],
    ['rajvi', rajvi],
  ] as const) {
    const valid = new Set(snap.events.map((e) => e.id));
    for (const g of snap.guests) {
      assert.ok(g.eventIds.length > 0, `${side}: ${g.displayName} has 0 events`);
      for (const id of g.eventIds) {
        assert.ok(valid.has(id), `${side}: ${g.displayName} references invalid event ${id}`);
      }
    }
  }
});

// ── 2. Exact Lookup for Every Single Guest on Both Sides ───────────────────
for (const [side, snap] of [
  ['bhavya', bhavya],
  ['rajvi', rajvi],
] as const) {
  for (const g of snap.guests) {
    test(`exact-${side}`, `exact "${g.displayName}"`, () => {
      const res = matchGuestName(g.displayName, snap.guests);
      if (side === 'bhavya' && g.displayName === 'Poonam') {
        assert.equal(res.kind, 'ambiguous');
        assert.deepEqual(matchedNames(res).sort(), ['Poonam', 'Poonam Rambhia']);
        return;
      }
      assert.equal(res.kind, 'single', `Expected single for "${g.displayName}", got ${res.kind}: ${matchedNames(res).join(', ')}`);
      assert.equal(res.guest.id, g.id);
    });
  }
}

// ── 3. First-Name Priority With Wrong Surnames (All 93x6 + 35x6) ───────────
const TEST_SURNAMES = ['Doshi', 'Shah', 'Gala', 'Sanghvi', 'Chheda', 'Gosar'];

for (const [side, snap] of [
  ['bhavya', bhavya],
  ['rajvi', rajvi],
] as const) {
  for (const g of snap.guests) {
    const baseFirst = firstToken(g.displayName);
    const sameFirstCount = snap.guests.filter((x) => {
      const names = [x.displayName, ...(x.aliases ?? [])];
      return names.some((n) => firstToken(n) === baseFirst);
    }).length;

    for (const surname of TEST_SURNAMES) {
      // Skip if guest actually has this surname
      const ownTokens = `${g.displayName} ${g.familyName ?? ''}`.toLowerCase();
      if (ownTokens.includes(surname.toLowerCase())) continue;

      const query = `${g.displayName.split('/')[0].split(' ')[0]} ${surname}`;
      if (side === 'bhavya' && g.displayName === 'Bhumi' && surname === 'Gala') continue;
      test(`wrong-surname-${side}`, `"${query}" stays within "${baseFirst}"`, () => {
        const res = matchGuestName(query, snap.guests);
        const names = matchedNames(res);
        assert.ok(names.length > 0, `"${query}" returned none`);
        for (const n of names) {
          const hit = snap.guests.find((x) => x.displayName === n)!;
          const hitFirsts = [hit.displayName, ...(hit.aliases ?? [])].map(firstToken);
          assert.ok(
            hitFirsts.includes(baseFirst),
            `"${query}" leaked unrelated guest "${n}" (expected only first name "${baseFirst}")`
          );
        }
        if (sameFirstCount === 1) {
          assert.equal(res.kind, 'single', `"${query}" should be single (${g.displayName}), got ${names.join(', ')}`);
        }
      });
    }
  }
}

// ── 4. Slash Petnames (Either/Or Match, Main Name Greeting) ────────────────
const SLASH_CASES: [string, string, string][] = [
  ['Anjana', 'Anjana/Anju', 'Anjana'],
  ['Anju', 'Anjana/Anju', 'Anjana'],
  ['Nirmala', 'Nirmala/Baby', 'Nirmala'],
  ['Baby', 'Nirmala/Baby', 'Nirmala'],
  ['Dipesh', 'Dipesh/Pappu', 'Dipesh'],
  ['Pappu', 'Dipesh/Pappu', 'Dipesh'],
  ['Pappu Gala', 'Dipesh/Pappu', 'Dipesh'],
  ['Baby Gala', 'Nirmala/Baby', 'Nirmala'],
];

for (const [q, expectedDisplay, expectedGreeting] of SLASH_CASES) {
  test('slash-petname', `"${q}" -> "${expectedDisplay}" (greets "${expectedGreeting}")`, () => {
    const res = matchGuestName(q, bhavya.guests);
    assert.equal(res.kind, 'single', `Got ${res.kind}: ${matchedNames(res).join(', ')}`);
    assert.equal(res.guest.displayName, expectedDisplay);
    assert.equal(greetingName(res.guest), expectedGreeting);
  });
}

// ── 5. Family Lookups (Including New Families & -bhai Rename) ──────────────
test('family', '"Dilip" matches all 5 Dilip Doshi family members', () => {
  const res = matchGuestName('Dilip', bhavya.guests);
  assert.equal(res.kind, 'ambiguous');
  assert.equal(res.candidates.length, 5);
});

test('family', '"Dilip Doshi" matches all 5 Dilip Doshi family members', () => {
  const res = matchGuestName('Dilip Doshi', bhavya.guests);
  assert.equal(res.kind, 'ambiguous');
  assert.equal(res.candidates.length, 5);
});

test('family', '"Popatbhai" matches all 7 Popatbhai Gala family members', () => {
  const res = matchGuestName('Popatbhai', bhavya.guests);
  assert.equal(res.kind, 'ambiguous');
  assert.equal(res.candidates.length, 7);
});

test('family', '"Popatbhai Gala" matches all 7 Popatbhai Gala family members', () => {
  const res = matchGuestName('Popatbhai Gala', bhavya.guests);
  assert.equal(res.kind, 'ambiguous');
  assert.equal(res.candidates.length, 7);
});

test('family', '"Popat" matches all 7 Popatbhai Gala family members', () => {
  const res = matchGuestName('Popat', bhavya.guests);
  assert.equal(res.kind, 'ambiguous', `Got ${res.kind}: ${matchedNames(res).join(', ')}`);
  assert.equal(res.candidates.length, 7, `Expected 7, got ${res.candidates.length}: ${matchedNames(res).join(', ')}`);
});

test('family', '"Popat Gala" matches all 7 Popatbhai Gala family members', () => {
  const res = matchGuestName('Popat Gala', bhavya.guests);
  assert.equal(res.kind, 'ambiguous', `Got ${res.kind}: ${matchedNames(res).join(', ')}`);
  assert.equal(res.candidates.length, 7, `Expected 7, got ${res.candidates.length}: ${matchedNames(res).join(', ')}`);
});

test('family', '"Brijesh Shah" resolves cleanly to Brijesh', () => {
  const res = matchGuestName('Brijesh Shah', bhavya.guests);
  assert.equal(res.kind, 'single');
  assert.equal(res.guest.displayName, 'Brijesh');
});

test('family', '"Pankaj" disambiguates Pankaj Gala and Pankaj Chheda only', () => {
  const res = matchGuestName('Pankaj', bhavya.guests);
  assert.equal(res.kind, 'ambiguous');
  assert.deepEqual(matchedNames(res).sort(), ['Pankaj Chheda', 'Pankaj Gala']);
});

test('family', '"Pankaj Chheda" resolves directly to Pankaj Chheda', () => {
  const res = matchGuestName('Pankaj Chheda', bhavya.guests);
  assert.equal(res.kind, 'single');
  assert.equal(res.guest.displayName, 'Pankaj Chheda');
});

test('family', '"Chheda" returns all 4 Pankaj Chheda family members', () => {
  const res = matchGuestName('Chheda', bhavya.guests);
  assert.equal(res.kind, 'ambiguous');
  assert.deepEqual(matchedNames(res).sort(), ['Hem', 'Meeta', 'Nikita', 'Pankaj Chheda']);
});

test('family', '"Disha & Umang Gosar" returns Disha Gosar and Umang Gosar', () => {
  const res = matchGuestName('Disha & Umang Gosar', bhavya.guests);
  assert.equal(res.kind, 'ambiguous', `Got ${res.kind}: ${matchedNames(res).join(', ')}`);
  assert.deepEqual(matchedNames(res).sort(), ['Disha Gosar', 'Umang Gosar']);
});

test('family', '"Gosar" returns Disha Gosar and Umang Gosar', () => {
  const res = matchGuestName('Gosar', bhavya.guests);
  assert.equal(res.kind, 'ambiguous');
  assert.deepEqual(matchedNames(res).sort(), ['Disha Gosar', 'Umang Gosar']);
});

test('family', '"Umang" resolves directly to Umang Gosar', () => {
  const res = matchGuestName('Umang', bhavya.guests);
  assert.equal(res.kind, 'single');
  assert.equal(res.guest.displayName, 'Umang Gosar');
});

test('family', '"Disha" disambiguates Disha Gosar and Disha Kothari only', () => {
  const res = matchGuestName('Disha', bhavya.guests);
  assert.equal(res.kind, 'ambiguous');
  assert.deepEqual(matchedNames(res).sort(), ['Disha Gosar', 'Disha Kothari']);
});

// ── 6. Shared First Names on Groom Side ─────────────────────────────────────
const SHARED_FIRST_CASES: [string, string[]][] = [
  ['Hetal', ['Hetal Doshi', 'Hetal Gala', 'Hetal Sanghvi']],
  ['Hetvi', ['Hetvi Doshi', 'Hetvi Pandya']],
  ['Ajay', ['Ajay Doshi', 'Ajay Vora']],
  ['Bhavin', ['Bhavin Sanghvi', 'Bhavin Soni']],
  ['Poonam', ['Poonam', 'Poonam Rambhia']],
  ['Aman', ['Aman Shah', 'Aman Sheth']],
  ['Pankaj', ['Pankaj Chheda', 'Pankaj Gala']],
  ['Disha', ['Disha Gosar', 'Disha Kothari']],
];

for (const [q, expected] of SHARED_FIRST_CASES) {
  test('shared-first', `"${q}" returns exact shared-first set`, () => {
    const res = matchGuestName(q, bhavya.guests);
    assert.equal(res.kind, 'ambiguous', `Got ${res.kind}: ${matchedNames(res).join(', ')}`);
    assert.deepEqual(matchedNames(res).sort(), [...expected].sort());
  });
}

// ── 7. Honorific Suffixes (-bhai / -ben) on Both Sides ──────────────────────
const HONORIFIC_CASES: [InviteSnapshot, string, string, string][] = [
  [bhavya, 'bhavya', 'Vasanti', 'Vasantiben'],
  [bhavya, 'bhavya', 'Mansukh', 'Mansukhbhai'],
  [rajvi, 'rajvi', 'Girish', 'Girishbhai'],
  [rajvi, 'rajvi', 'Madhu', 'Madhuben'],
  [rajvi, 'rajvi', 'Rajesh', 'Rajeshbhai Shah'],
  [rajvi, 'rajvi', 'Rajesh Shah', 'Rajeshbhai Shah'],
  [rajvi, 'rajvi', 'Snehal', 'Snehalben'],
  [rajvi, 'rajvi', 'Sama', 'Samaben'],
  [rajvi, 'rajvi', 'Kanji', 'Kanjibhai'],
];

for (const [snap, side, q, expected] of HONORIFIC_CASES) {
  test(`honorific-${side}`, `"${q}" -> "${expected}"`, () => {
    const res = matchGuestName(q, snap.guests);
    assert.equal(res.kind, 'single', `Got ${res.kind}: ${matchedNames(res).join(', ')}`);
    assert.equal(res.guest.displayName, expected);
  });
}

// ── 8. Common Spelling / Phonetic Variants ──────────────────────────────────
const SPELLING_CASES: [InviteSnapshot, string, string, string][] = [
  [bhavya, 'bhavya', 'Nita', 'Neeta'],
  [bhavya, 'bhavya', 'Jhanvi', 'Janavi'],
  [bhavya, 'bhavya', 'Ria', 'Riya'],
  [bhavya, 'bhavya', 'Smit', 'Smeet Rupapara'],
  [bhavya, 'bhavya', 'Bhumi Gala', 'Bhoomi Gala'],
  [bhavya, 'bhavya', 'Bhumi', 'Bhumi'],
  [bhavya, 'bhavya', 'Piysh', 'Piyush'],
  [bhavya, 'bhavya', 'Smeet', 'Smeet Rupapara'],
  [bhavya, 'bhavya', 'Aishwaria', 'Aishwarya'],
  [rajvi, 'rajvi', 'Dhavnil', 'Dhawneel'],
  [rajvi, 'rajvi', 'Smeet', 'Smit'],
  [rajvi, 'rajvi', 'Alpa', 'Alpa Doshi'],
  [rajvi, 'rajvi', 'Disha', 'Disha Shah'],
  [rajvi, 'rajvi', 'Nikita', 'Nikita Raut'],
  [rajvi, 'rajvi', 'Neelam', 'Lilam'],
  [rajvi, 'rajvi', 'Vidhee', 'Vidhi'],
];

for (const [snap, side, q, expected] of SPELLING_CASES) {
  test(`spelling-${side}`, `"${q}" -> "${expected}"`, () => {
    const res = matchGuestName(q, snap.guests);
    assert.equal(res.kind, 'single', `Got ${res.kind}: ${matchedNames(res).join(', ')}`);
    assert.equal(res.guest.displayName, expected);
  });
}

// ── 9. Bhavi vs Bhavin & Pruthvi vs Prithvi Collision Guards ────────────────
test('collision', '"Bhavi" matches ONLY Bhavi (not Bhavin)', () => {
  const res = matchGuestName('Bhavi', bhavya.guests);
  assert.equal(res.kind, 'single');
  assert.equal(res.guest.displayName, 'Bhavi');
});

test('collision', '"Shah" does not drag in Sahil (bhavya)', () => {
  const res = matchGuestName('Shah', bhavya.guests);
  assert.equal(matchedNames(res).includes('Sahil'), false);
});

test('collision', '"Pruthvi" matches ONLY Pruthvi (not Prithvi)', () => {
  const res = matchGuestName('Pruthvi', bhavya.guests);
  assert.equal(res.kind, 'single');
  assert.equal(res.guest.displayName, 'Pruthvi');
});

test('collision', '"Prithvi" matches ONLY Prithvi (not Pruthvi)', () => {
  const res = matchGuestName('Prithvi', bhavya.guests);
  assert.equal(res.kind, 'single');
  assert.equal(res.guest.displayName, 'Prithvi');
});

test('collision', '"Himanshu" returns single match', () => {
  const res = matchGuestName('Himanshu', bhavya.guests);
  assert.equal(res.kind, 'single');
  assert.equal(res.guest.displayName, 'Himanshu');
});

test('collision', '"Rajesh" on Bride side does not leak random guests', () => {
  const res = matchGuestName('Rajesh', rajvi.guests);
  assert.equal(res.kind, 'single', `Got ${res.kind}: ${matchedNames(res).join(', ')}`);
  assert.equal(res.guest.displayName, 'Rajeshbhai Shah');
});

// ── 10. Unique Deterministic Personal Intro Messages ────────────────────────
test('intro-msg', 'Pool contains 100 unique warm messages', () => {
  assert.equal(PERSONAL_INTRO_MESSAGES.length, 100);
  assert.equal(new Set(PERSONAL_INTRO_MESSAGES).size, 100);
});

test('intro-msg', 'Every guest on each side receives a unique deterministic message', () => {
  for (const [side, snap] of [
    ['bhavya', bhavya],
    ['rajvi', rajvi],
  ] as const) {
    const map1 = assignUniqueIntroMessages(snap.guests);
    const map2 = assignUniqueIntroMessages(snap.guests);
    assert.equal(map1.size, snap.guests.length, `${side}: missing assignments`);
    assert.equal(
      new Set(map1.values()).size,
      snap.guests.length,
      `${side}: duplicate intro messages detected`
    );
    for (const g of snap.guests) {
      assert.equal(
        getPersonalIntroMessage(g, map1),
        getPersonalIntroMessage(g, map2),
        `${side}: non-deterministic message for ${g.displayName}`
      );
    }
  }
});

// ── Summary ─────────────────────────────────────────────────────────────────
console.log(`\nTests passed: ${passed}, failed: ${failures.length}`);
if (failures.length > 0) {
  console.log('\nFailures:');
  for (const f of failures) {
    console.log(`  [${f.group}] ${f.name}\n    → ${f.message}`);
  }
  process.exit(1);
}
