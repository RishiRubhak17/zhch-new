/**
 * ZERO HOUR HACKATHON 2027 — SINGLE SOURCE OF TRUTH CONFIGURATION
 */

export const EVENT_NAME = 'Zero Hour Hackathon 2027';
export const EVENT_SHORT = 'Zero Hour';
export const WORDMARK_LINE_1 = 'ZERO HOUR';
export const WORDMARK_LINE_2 = 'HACKATHON 2027';

export const EVENT_START = '2027-01-08T09:30:00+05:30';
export const EVENT_END = '2027-01-08T16:00:00+05:30';

export const FEE_PER_HEAD = 250;
export const TEAM_MIN = 2;
export const TEAM_MAX = 4;
export const PARTICIPANT_CAP = 500;
export const FINALISTS = 20;
export const BRAINSTORM_MINUTES = 5;

export const TEAM_ID_PREFIX = 'ZH-2027-';
export const CONTACT_EMAIL = 'zerocrisis@axiomsecurecrafts.com';

const rawOwnerEmail =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_OWNER_EMAIL
    ? String(import.meta.env.VITE_OWNER_EMAIL).trim().toLowerCase()
    : 'syntaxsirius13@gmail.com';

export const OWNER_EMAIL = rawOwnerEmail || 'syntaxsirius13@gmail.com';

export const ORGANISERS = {
  technicalPartner: {
    name: 'Axiom Secure Crafts',
    shortName: 'ASC',
    role: 'Technical Partner & Internship Sponsor',
    description:
      'Axiom Secure Crafts (ASC) co-organises Zero Hour Hackathon 2027, overseeing technical project screening, crisis challenge design, jury coordination, and the one-month internship opportunity for the top two teams.',
    email: CONTACT_EMAIL,
  },
  hostInstitution: {
    name: 'Sri Vijay Vidyalaya College of Arts and Science',
    shortName: 'Sri Vijay Vidyalaya College',
    role: 'Host Institution & Co-Organiser',
    description:
      'Sri Vijay Vidyalaya College of Arts and Science hosts Zero Hour Hackathon 2027, coordinating institutional campus access, participant eligibility, ₹250 per head fee verification, and official institutional awards.',
    email: CONTACT_EMAIL,
  },
} as const;

export const THEMES = [
  'FinTech',
  'Cybersecurity',
  'EduTech',
  'HealthTech',
  'AgriTech',
] as const;

export type ThemeName = (typeof THEMES)[number];

export function formatTeamId(seq: number): string {
  return `${TEAM_ID_PREFIX}${String(seq).padStart(3, '0')}`;
}
