import introFrameUrl from '../assets/images/refined/inner_intro.webp';
import familyFrameUrl from '../assets/images/refined/inner_family.webp';
import preWeddingFrameUrl from '../assets/images/refined/inner_pre_wedding.webp';
import haldiFrameUrl from '../assets/images/refined/inner_haldi.webp';
import sangeetFrameUrl from '../assets/images/refined/inner_sangeet.webp';
import weddingFrameUrl from '../assets/images/refined/inner_wedding.webp';
import receptionFrameUrl from '../assets/images/refined/inner_reception.webp';

export interface EventTheme {
  frameUrl: string;
  /** High-contrast ink colors for crisp legibility on bright warm-ivory cotton paper */
  accent: string;
  secondary: string;
  kicker: string;
  divider: string;
  linkColor: string;
  noteBorder: string;
}

export const INTRO_FRAME_URL = introFrameUrl;
export const FAMILY_FRAME_URL = familyFrameUrl;
export const DEFAULT_INNER_FRAME_URL = familyFrameUrl;

const DEFAULT_THEME: EventTheme = {
  frameUrl: familyFrameUrl,
  accent: '#862332',
  secondary: '#6b4e16',
  kicker: '#7a5414',
  divider: 'rgba(184, 146, 72, 0.66)',
  linkColor: '#862332',
  noteBorder: 'rgba(184, 146, 72, 0.58)',
};

/**
 * Function-specific Rajasthani royal palace stationery themes on bright warm ivory paper:
 * - Intro / Personal Greeting: Bright warm ivory, festive red & radiant champagne gold
 * - Wedding Invitation / Family: Soft dusty rose-red & honey gold
 * - Pre-Wedding: Sunlit coral-terracotta blush & antique gold
 * - Haldi: Buttercream marigold yellow & antique gold
 * - Sangeet: Powdery peacock indigo-blue & starlight gold
 * - Wedding Ceremony: Rich sindoor crimson & antique gold
 * - Reception: Slate peacock-blue, dusty blush & champagne gold
 */
export const EVENT_THEMES: Record<string, EventTheme> = {
  '26th-feb-pre-wedding': {
    frameUrl: preWeddingFrameUrl,
    accent: '#963b2d',
    secondary: '#6d5022',
    kicker: '#7c5318',
    divider: 'rgba(188, 134, 78, 0.65)',
    linkColor: '#963b2d',
    noteBorder: 'rgba(168, 92, 72, 0.48)',
  },
  '1st-mar-haldi': {
    frameUrl: haldiFrameUrl,
    accent: '#8a5d07',
    secondary: '#6b5324',
    kicker: '#7a550b',
    divider: 'rgba(196, 154, 58, 0.68)',
    linkColor: '#825706',
    noteBorder: 'rgba(182, 138, 42, 0.5)',
  },
  '1st-mar-sangeet': {
    frameUrl: sangeetFrameUrl,
    accent: '#284a73',
    secondary: '#6e5630',
    kicker: '#35567e',
    divider: 'rgba(72, 106, 146, 0.54)',
    linkColor: '#284a73',
    noteBorder: 'rgba(56, 88, 128, 0.46)',
  },
  '2nd-mar-wedding': {
    frameUrl: weddingFrameUrl,
    accent: '#7d1c2e',
    secondary: '#765418',
    kicker: '#765418',
    divider: 'rgba(148, 42, 60, 0.5)',
    linkColor: '#7d1c2e',
    noteBorder: 'rgba(148, 42, 60, 0.46)',
  },
  '4th-mar-reception': {
    frameUrl: receptionFrameUrl,
    accent: '#274263',
    secondary: '#7c475a',
    kicker: '#6d5022',
    divider: 'rgba(66, 96, 132, 0.48)',
    linkColor: '#274263',
    noteBorder: 'rgba(54, 82, 118, 0.44)',
  },
};

export function getEventTheme(eventId?: string): EventTheme {
  if (!eventId) return DEFAULT_THEME;
  return EVENT_THEMES[eventId] ?? DEFAULT_THEME;
}

export const ALL_INNER_FRAME_URLS = [
  introFrameUrl,
  familyFrameUrl,
  preWeddingFrameUrl,
  haldiFrameUrl,
  sangeetFrameUrl,
  weddingFrameUrl,
  receptionFrameUrl,
];
