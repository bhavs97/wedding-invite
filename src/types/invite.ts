export interface EventScheduleItem {
  time: string;
  label: string;
}

export interface WeddingEvent {
  id: string;
  title: string;
  tagline?: string;
  dateLabel: string;
  timeLabel: string;
  schedule?: EventScheduleItem[];
  venue: string;
  address?: string;
  mapUrl?: string;
  dressCode?: string;
  note?: string;
  order: number;
}

export interface GuestRecord {
  id: string;
  /** Primary display name used on the personalized greeting page */
  displayName: string;
  /** Optional family/household grouping from the master sheet */
  familyName?: string;
  /** Optional greeting override, e.g. "Dear Sharma Family" */
  greetingLine?: string;
  /** Optional alternate spellings, nicknames, or split slash names for fuzzy lookup */
  aliases?: string[];
  /** Optional context shown only during disambiguation */
  contextLabel?: string;
  /** Optional seat count / plus-one label */
  seats?: string;
  /** Optional personal note shown on the greeting page */
  personalNote?: string;
  /** IDs of WeddingEvent items this guest is invited to */
  eventIds: string[];
  /** Optional per-event invitation note (e.g. "Family Any 2") */
  eventNotes?: Record<string, string>;
}

export type InviteSide = 'bhavya' | 'rajvi';

export interface FamilyMemberDetail {
  name: string;
  relationLine: string;
  parentsLine: string;
  originLine?: string;
}

export interface FamilyCardMeta {
  invocations: string;
  title: string;
  intro: string;
  primary: FamilyMemberDetail;
  partner: FamilyMemberDetail;
  closing: string;
}

export interface CoupleMeta {
  side?: InviteSide;
  primaryName: string;
  partnerName: string;
  names: string;
  dateLabel: string;
  locationLabel: string;
  hostLine: string;
  headline: string;
  subline: string;
  closingNote: string;
  familyCard?: FamilyCardMeta;
}

export interface InviteSnapshot {
  source: 'static_finalized';
  sourceName: string;
  sheetTabName?: string;
  spreadsheetId?: string;
  syncedAt?: string;
  meta: CoupleMeta;
  events: WeddingEvent[];
  guests: GuestRecord[];
}

export interface MatchCandidate {
  guest: GuestRecord;
  score: number;
  matchedOn: string;
}

export type MatchResult =
  | { kind: 'single'; guest: GuestRecord; score: number; matchedOn?: string }
  | { kind: 'ambiguous'; candidates: MatchCandidate[] }
  | { kind: 'none' };
