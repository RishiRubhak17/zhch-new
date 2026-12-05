import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { FEE_PER_HEAD, PARTICIPANT_CAP } from '@/src/config';
import { db } from '@/src/lib/firebase/client';
import type { PublicSettings, ScheduleMilestone } from '@/src/lib/firebase/types';

export const DEFAULT_MILESTONES: ScheduleMilestone[] = [
  {
    id: 'registration_opens',
    order: 1,
    title: 'Registration Window Opens',
    label: 'REGISTRATION OPENS',
    value: 'To be announced',
    detail: 'Online team registration and proof submission portal opens.',
  },
  {
    id: 'registration_closes',
    order: 2,
    title: 'Registration Window Closes',
    label: 'REGISTRATION CLOSES',
    value: 'To be announced',
    detail: `Closes at deadline or once ${PARTICIPANT_CAP} confirmed participants are reached.`,
  },
  {
    id: 'submission_deadline',
    order: 3,
    title: 'Verification & Team ID Cutoff',
    label: 'VERIFICATION CUTOFF',
    value: 'To be announced',
    detail: 'Final cutoff for College payment reconciliation and ASC project screening.',
  },
  {
    id: 'event_venue',
    order: 4,
    title: 'Event Venue & Session Timings',
    label: 'OFFLINE VENUE & SESSIONS',
    value: 'To be announced',
    detail: '08 January 2027 · 9:30 AM – 4:00 PM IST · Exact hall & schedule slots updated once confirmed.',
  },
];

export function usePublicSettings() {
  const [settings, setSettings] = useState<PublicSettings>({
    participantsRegistered: 0,
    registrationOpen: true,
    capacity: PARTICIPANT_CAP,
    feePerHead: FEE_PER_HEAD,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const ref = doc(db, 'settings', 'public');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setSettings({
            participantsRegistered:
              typeof data.participantsRegistered === 'number' ? data.participantsRegistered : 0,
            registrationOpen:
              typeof data.registrationOpen === 'boolean' ? data.registrationOpen : true,
            capacity: typeof data.capacity === 'number' ? data.capacity : PARTICIPANT_CAP,
            feePerHead: typeof data.feePerHead === 'number' ? data.feePerHead : FEE_PER_HEAD,
          });
        }
        setLoaded(true);
      },
      () => {
        // Fallback silently if settings/public does not exist yet before first admin seed
        setLoaded(true);
      }
    );
    return unsub;
  }, []);

  const slotsRemaining = Math.max(0, settings.capacity - settings.participantsRegistered);

  return { settings, slotsRemaining, loaded };
}

export function useScheduleMilestones() {
  const [milestones, setMilestones] = useState<ScheduleMilestone[]>(DEFAULT_MILESTONES);

  useEffect(() => {
    const q = query(collection(db, 'schedule'), orderBy('order', 'asc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs.map((d) => d.data() as ScheduleMilestone);
          setMilestones(items);
        }
      },
      () => {
        // Keep default TBA milestones if collection is not yet populated
      }
    );
    return unsub;
  }, []);

  return milestones;
}
