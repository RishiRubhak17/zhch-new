import {
  BRAINSTORM_MINUTES,
  CONTACT_EMAIL,
  EVENT_END,
  EVENT_NAME,
  EVENT_SHORT,
  EVENT_START,
  FEE_PER_HEAD,
  FINALISTS,
  ORGANISERS,
  OWNER_EMAIL,
  PARTICIPANT_CAP,
  TEAM_ID_PREFIX,
  TEAM_MAX,
  TEAM_MIN,
} from '@/src/config';

export interface EventTheme {
  id: 'fintech' | 'cybersecurity' | 'edutech' | 'healthtech' | 'agritech';
  index: string;
  name: string;
  shortTitle: string;
  headline: string;
  tagline: string;
  summary: string;
  illustrativeProblems: string[];
  exampleOpportunities: string[];
  crisisLens: string;
}

export interface CompetitionStage {
  id: string;
  number: string;
  shortLabel: string;
  title: string;
  mode: string;
  aiPolicyLabel: string;
  aiPolicyAllowed: boolean;
  aiPolicyDetail: string;
  deliverable: string;
  summary: string;
  details: string[];
  progressionNote: string;
}

export type FaqCategory = 'Eligibility' | 'Logistics' | 'Awards';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: FaqCategory[] = ['Eligibility', 'Logistics', 'Awards'];

export const EVENT_CONFIG = {
  identity: {
    name: EVENT_NAME,
    shortName: `${EVENT_SHORT} 2027`,
    edition: '2027',
    tagline: 'Think Under Pressure. Build Beyond Limits.',
    heroDescription:
      'An intensive crisis-engineering hackathon exclusively for women students. Build resilient, deployable systems under real-world failure scenarios across five critical technology domains.',
    organisersCombined:
      'AXIOM SECURE CRAFTS × SRI VIJAY VIDYALAYA COLLEGE OF ARTS & SCIENCE',
    ascLogoPath: '/assets/aistudio/image_ab4e0c08.png',
  },

  organisers: {
    asc: {
      name: ORGANISERS.technicalPartner.name,
      acronym: ORGANISERS.technicalPartner.shortName,
      role: ORGANISERS.technicalPartner.role,
      description: ORGANISERS.technicalPartner.description,
      officialEmail: CONTACT_EMAIL,
    },
    college: {
      name: ORGANISERS.hostInstitution.name,
      shortName: ORGANISERS.hostInstitution.shortName,
      role: ORGANISERS.hostInstitution.role,
      description: ORGANISERS.hostInstitution.description,
      officialEmail: CONTACT_EMAIL,
    },
  },

  schedule: {
    startIso: EVENT_START,
    endIso: EVENT_END,
    date: '08 January 2027',
    dayLabel: 'Friday, 08 January 2027',
    timeWindow: '9:30 AM – 4:00 PM',
    timezone: 'IST',
    venue: 'To be announced',
    registrationOpenDate: 'To be announced',
    registrationCloseDate: 'To be announced',
    submissionDeadline: 'To be announced',
    sessionTimingsNote:
      'The official event day runs from 9:30 AM to 4:00 PM IST on 08 January 2027. Confirmed milestone dates and campus venue details are published centrally here.',
  },

  participation: {
    eligibility: 'Women students only',
    teamSizeMin: TEAM_MIN,
    teamSizeMax: TEAM_MAX,
    teamSizeLabel: `${TEAM_MIN}–${TEAM_MAX} members`,
    registrationFee: `₹${FEE_PER_HEAD} per head`,
    feePerHeadINR: FEE_PER_HEAD,
    maxParticipants: PARTICIPANT_CAP,
    maxParticipantsLabel: `${PARTICIPANT_CAP} participants`,
    capacityBasis: 'Counted strictly by total individual team members across confirmed registrations',
    finalistsCount: FINALISTS,
    finalistsLabel: `${FINALISTS} teams`,
    brainstormMinutes: BRAINSTORM_MINUTES,
    prizes: 'To be announced by the institution',
    internship:
      'One-month internship from Axiom Secure Crafts (ASC) for the top two teams, subject to ASC terms.',
  },

  registration: {
    teamIdPrefix: TEAM_ID_PREFIX,
    sampleTeamId: `${TEAM_ID_PREFIX}001`,
    googleSignInNotice:
      'Team leads must sign in with a Google account before submitting. Your verified Google email is linked to your team record and real-time verification status tracker.',
    confirmationPolicy:
      `Your official Team ID (${TEAM_ID_PREFIX}001) is issued sequentially only after Sri Vijay Vidyalaya College approves your payment and Axiom Secure Crafts approves your project submission.`,
  },

  contacts: {
    email: CONTACT_EMAIL,
    ownerEmail: OWNER_EMAIL,
  },

  themes: [
    {
      id: 'fintech',
      index: '01',
      name: 'FinTech',
      shortTitle: 'Resilient Financial Systems',
      headline: 'Resilient Payment & Settlement Rails',
      tagline: 'Fault-tolerant payment rails, fraud anomaly isolation, and offline transaction integrity.',
      summary:
        'Digital payment infrastructure, fraud anomaly isolation, micro-lending workflows, and offline transaction integrity engineered to hold when networks saturate or settlement links drop.',
      illustrativeProblems: [
        'Fault-tolerant payment rails and reconciliation under sudden link degradation',
        'Real-time fraud anomaly isolation during high-volume transaction spikes',
        'Offline transaction integrity for campus and rural micro-merchants',
      ],
      exampleOpportunities: [
        'Queue-backed UPI settlement reconciler with cryptographic receipts',
        'Explainable transaction anomaly alerting for small merchants',
        'Resilient micro-credit ledger for women entrepreneurs',
      ],
      crisisLens:
        'How does your financial system behave when connectivity drops, fraud patterns shift overnight, or settlement queues back up?',
    },
    {
      id: 'cybersecurity',
      index: '02',
      name: 'Cybersecurity',
      shortTitle: 'Zero-Trust Threat Containment',
      headline: 'Zero-Trust Incident Containment & Defense',
      tagline: 'Zero-trust incident containment, credential defense, and automated threat response.',
      summary:
        'Active threat containment, credential defense, API hardening, and automated incident triage designed to isolate compromises before institutional systems cascade into failure.',
      illustrativeProblems: [
        'Zero-trust incident containment for lateral-movement breaches',
        'Credential defense against phishing, token replay, and session hijacking',
        'Automated threat response playbooks for resource-constrained campus teams',
      ],
      exampleOpportunities: [
        'Automated log anomaly triage and instant session quarantine console',
        'Zero-trust access verification and phishing domain inspector',
        'Privacy-preserving digital safety and incident escalation platform',
      ],
      crisisLens:
        'How does your architecture isolate damage and preserve critical availability when an adversary bypasses perimeter controls?',
    },
    {
      id: 'edutech',
      index: '03',
      name: 'EduTech',
      shortTitle: 'Continuity Learning Infrastructure',
      headline: 'Low-Bandwidth Continuity Learning Systems',
      tagline: 'Resilient low-bandwidth learning continuity and verified assessment pipelines.',
      summary:
        'Resilient learning platforms, offline-capable coursework sync, accessible instruction aids, and verified assessment pipelines built for interrupted connectivity and shared devices.',
      illustrativeProblems: [
        'Resilient low-bandwidth learning continuity across intermittent campus networks',
        'Verified assessment pipelines that preserve integrity without invasive surveillance',
        'Accessible assistive interfaces for regional-language and diverse learners',
      ],
      exampleOpportunities: [
        'Delta-synced offline lecture and lab simulator bundle',
        'Cryptographically signed offline-to-online exam submission pipeline',
        'Structured peer mentorship and diagnostic mastery tracker',
      ],
      crisisLens:
        'How does your educational platform sustain learning and assessment integrity when bandwidth collapses mid-session?',
    },
    {
      id: 'healthtech',
      index: '04',
      name: 'HealthTech',
      shortTitle: 'Emergency Triage & Telemetry',
      headline: 'Emergency Triage & Resilient Clinical Telemetry',
      tagline: 'Emergency triage routing, offline medical telemetry, and surge resource dispatch.',
      summary:
        'Clinical triage prioritization, offline medical telemetry capture, and surge resource coordination built with patient safety, privacy, and zero-downtime clarity.',
      illustrativeProblems: [
        'Emergency triage routing during sudden patient intake surges',
        'Offline medical telemetry buffering and conflict-free clinical handoffs',
        'Surge resource dispatch for blood banks, oxygen, and ambulance units',
      ],
      exampleOpportunities: [
        'Severity-weighted clinic triage queue with offline persistence',
        'Privacy-first women’s preventative and maternal care escalation tool',
        'Real-time emergency bed and supply availability mesh',
      ],
      crisisLens:
        'How does your health workflow remain accurate and safe when patient volume surges or primary cloud links fail?',
    },
    {
      id: 'agritech',
      index: '05',
      name: 'AgriTech',
      shortTitle: 'Supply & Climate Resilience',
      headline: 'Climate-Stress Warning & Cold-Chain Resilience',
      tagline: 'Climate-stress early warning, cold-chain monitoring, and supply resilience.',
      summary:
        'Early warning for crop and climate stress, cold-chain spoilage prevention, irrigation scheduling, and resilient smallholder supply routing under weather or transport disruption.',
      illustrativeProblems: [
        'Climate-stress early warning for erratic rainfall, heatwaves, or soil salinity',
        'Cold-chain monitoring to prevent post-harvest spoilage during power cuts',
        'Supply resilience routing when primary market corridors are blocked',
      ],
      exampleOpportunities: [
        'Low-power cold-storage anomaly monitor with SMS fallback alerts',
        'Localized crop-stress diagnostic and irrigation scheduler',
        'Direct farm-to-cooperative dispatch planner during transit disruptions',
      ],
      crisisLens:
        'How does your agricultural solution adapt when severe weather hits, cold storage loses grid power, or supply routes close?',
    },
  ] as EventTheme[],

  stages: [
    {
      id: 'stage-1',
      number: '01',
      shortLabel: 'Stage 01 // Intake',
      title: 'Registration & Domain Intake',
      mode: 'Online Registration (Cap 500 participants · ₹250 per head)',
      aiPolicyLabel: 'AI Allowed with Disclosure',
      aiPolicyAllowed: true,
      aiPolicyDetail:
        'AI tools are permitted during project preparation, provided all AI assistance is transparently declared.',
      deliverable: 'Team Registration + Domain Abstract + Payment Proof & Member IDs',
      summary:
        'Teams of 2–4 women students register under one of the five themes, upload payment receipt and member ID proofs, and enter independent dual verification.',
      details: [
        'Register a 2–4 member team of women students under FinTech, Cybersecurity, EduTech, HealthTech, or AgriTech.',
        'Pay ₹250 per head (e.g., ₹500 for 2 members, ₹750 for 3, ₹1,000 for 4) and submit the valid 12–22 character UTR.',
        'Upload your payment receipt and one college ID proof per team member.',
        'Dual verification: Sri Vijay Vidyalaya College verifies payment & UTR; Axiom Secure Crafts screens the team submission.',
        `Approved teams within the ${PARTICIPANT_CAP}-participant cap receive a sequential Team ID (${TEAM_ID_PREFIX}001).`,
      ],
      progressionNote:
        'Dual verification (College payment approval + ASC staff approval) unlocks your official Team ID.',
    },
    {
      id: 'stage-2',
      number: '02',
      shortLabel: 'Stage 02 // On-Site Sprint',
      title: 'On-Site Engineering Build & Shortlisting',
      mode: 'Offline on 08 January 2027 (9:30 AM – 4:00 PM IST)',
      aiPolicyLabel: 'AI Allowed with Disclosure',
      aiPolicyAllowed: true,
      aiPolicyDetail:
        'AI tools are permitted during the on-site build sprint, provided teams disclose how and where AI tools were used.',
      deliverable: 'Working Adapted Prototype / MVP + Live Technical Demo',
      summary:
        'Verified teams receive a crisis scenario tailored to their domain and build or adapt a working prototype under live technical jury evaluation.',
      details: [
        'Each team receives an engineering crisis constraint designed to stress-test real-world reliability.',
        'Teams build or adapt a working prototype or MVP demonstrating fault tolerance and resilience.',
        'Live technical demonstrations to the jury are mandatory; any simulated components must be declared honestly.',
        `Jury members evaluate resilience, architecture, and execution to select ${FINALISTS} finalist teams.`,
      ],
      progressionNote: `Top ${FINALISTS} teams advance to the Final Round Brainstorm.`,
    },
    {
      id: 'stage-3',
      number: '03',
      shortLabel: 'Stage 03 // Defense',
      title: 'Final Round Brainstorm',
      mode: `Offline on 08 January 2027 (Top ${FINALISTS} Finalists)`,
      aiPolicyLabel: 'AI Strictly Prohibited',
      aiPolicyAllowed: false,
      aiPolicyDetail:
        'AI tools are strictly prohibited in the Final Round. Teams rely purely on their own engineering reasoning.',
      deliverable: `${BRAINSTORM_MINUTES}-Minute Brainstorm + Live Architectural Defense`,
      summary:
        `The ${FINALISTS} finalist teams confront an unseen crisis, brainstorm for ${BRAINSTORM_MINUTES} minutes without AI, and deliver a structured architectural defense.`,
      details: [
        `The ${FINALISTS} selected finalist teams receive a brand-new, unseen crisis scenario.`,
        `Exactly ${BRAINSTORM_MINUTES} minutes of team brainstorming are provided before presenting.`,
        'AI tools are strictly prohibited during both brainstorming and presentation.',
        'Teams present a structured technical workflow and recovery architecture without live coding.',
        'Top two teams earn a one-month internship opportunity with Axiom Secure Crafts (ASC).',
      ],
      progressionNote:
        'Top 2 teams qualify for the one-month ASC internship (subject to ASC terms); institutional awards announced by Sri Vijay Vidyalaya.',
    },
  ] as CompetitionStage[],

  faqs: [
    {
      id: 'elig-1',
      category: 'Eligibility',
      question: 'Who is eligible to participate in Zero Hour Hackathon 2027?',
      answer:
        'Participation is open exclusively to women students currently enrolled in recognised colleges or universities. Each team must have 2 to 4 members and provide valid college ID proofs during registration.',
    },
    {
      id: 'log-1',
      category: 'Logistics',
      question: 'What is the registration fee and how is the 500-participant cap counted?',
      answer:
        'The registration fee is ₹250 per head (calculated automatically as members × ₹250, e.g., ₹500 for 2 members or ₹1,000 for 4 members). The 500-participant cap is counted strictly by individual participants, not team count.',
    },
    {
      id: 'log-2',
      category: 'Logistics',
      question: 'How and when do we receive our official Team ID?',
      answer:
        `After signing in with Google and submitting the registration form on this website, your submission enters dual verification. Once Sri Vijay Vidyalaya College approves your payment and Axiom Secure Crafts approves your team, your official Team ID (${TEAM_ID_PREFIX}001) appears in real time on your My Registration tracker.`,
    },
    {
      id: 'log-3',
      category: 'Logistics',
      question: 'Are AI tools allowed during the competition?',
      answer:
        'AI tools are permitted with mandatory disclosure during Stage 01 preparation and Stage 02 on-site build sprint. In Stage 03 (Final Round Brainstorm), AI tools are strictly prohibited during the 5-minute brainstorm and live defense.',
    },
    {
      id: 'awd-1',
      category: 'Awards',
      question: 'What do the top teams receive?',
      answer:
        'The top 20 teams advance to the Final Round Brainstorm. The top two winning teams qualify for a one-month internship from Axiom Secure Crafts (ASC), subject to ASC terms, alongside institutional awards announced by Sri Vijay Vidyalaya College of Arts and Science.',
    },
  ] as FaqItem[],
} as const;
