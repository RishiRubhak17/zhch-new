import { TEAM_MAX, TEAM_MIN, THEMES, type ThemeName } from '@/src/config';
import type { TeamMemberInput } from '@/src/lib/firebase/types';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function normalizeUtr(utr: string): string {
  return utr.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

export function isValidPhone(phone: string): boolean {
  return /^[0-9]{10}$/.test(phone.trim());
}

export function isValidUtr(utrNormalized: string): boolean {
  return /^[A-Z0-9]{12,22}$/.test(utrNormalized);
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateReviewReason(
  decision: 'Approved' | 'Rejected' | 'Hold' | 'Duplicate UTR',
  reason: string
): { valid: boolean; error?: string } {
  const trimmed = reason.trim();
  if ((decision === 'Rejected' || decision === 'Hold' || decision === 'Duplicate UTR') && trimmed.length < 6) {
    return {
      valid: false,
      error: `Please provide a clear reason (at least 6 characters) for marking "${decision}".`,
    };
  }
  if (trimmed.length > 600) {
    return {
      valid: false,
      error: 'Reason must be under 600 characters.',
    };
  }
  return { valid: true };
}

export interface TeamRegistrationInput {
  teamName: string;
  theme: ThemeName;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  leadCollege: string;
  leadDepartment: string;
  leadYear: string;
  leadCollegeId: string;
  members: TeamMemberInput[];
  abstract: string;
  utrRaw: string;
  declarationsAccepted: boolean;
}

export function validateTeamRegistrationInput(
  input: TeamRegistrationInput
): { valid: boolean; error?: string; utrNormalized?: string } {
  const teamName = input.teamName.trim();
  if (teamName.length < 2 || teamName.length > 80) {
    return { valid: false, error: 'Team name must be between 2 and 80 characters.' };
  }

  if (!THEMES.includes(input.theme)) {
    return { valid: false, error: 'Please select one of the five official themes.' };
  }

  const leadName = input.leadName.trim();
  if (leadName.length < 2 || leadName.length > 80) {
    return { valid: false, error: 'Team lead name must be between 2 and 80 characters.' };
  }

  if (!isValidPhone(input.leadPhone)) {
    return { valid: false, error: 'Team lead phone number must be an exact 10-digit mobile number.' };
  }

  const leadCollege = input.leadCollege.trim();
  if (leadCollege.length < 2 || leadCollege.length > 120) {
    return { valid: false, error: 'Team lead college name must be between 2 and 120 characters.' };
  }

  const leadDept = input.leadDepartment.trim();
  if (leadDept.length < 2 || leadDept.length > 80) {
    return { valid: false, error: 'Team lead department must be between 2 and 80 characters.' };
  }

  const leadYear = input.leadYear.trim();
  if (leadYear.length < 1 || leadYear.length > 24) {
    return { valid: false, error: 'Please select or enter the team lead academic year.' };
  }

  const leadCollegeId = input.leadCollegeId.trim();
  if (leadCollegeId.length < 2 || leadCollegeId.length > 40) {
    return { valid: false, error: 'Team lead College ID number must be between 2 and 40 characters.' };
  }

  const totalMembers = 1 + input.members.length;
  if (totalMembers < TEAM_MIN || totalMembers > TEAM_MAX) {
    return { valid: false, error: `Team size must be between ${TEAM_MIN} and ${TEAM_MAX} members.` };
  }

  const seenEmails = new Set<string>([normalizeEmail(input.leadEmail)]);
  for (let i = 0; i < input.members.length; i += 1) {
    const m = input.members[i];
    const label = `Member ${i + 2}`;
    if (m.name.trim().length < 2 || m.name.trim().length > 80) {
      return { valid: false, error: `${label}: full name must be between 2 and 80 characters.` };
    }
    if (m.college.trim().length < 2 || m.college.trim().length > 120) {
      return { valid: false, error: `${label}: college name must be between 2 and 120 characters.` };
    }
    if (m.collegeId.trim().length < 2 || m.collegeId.trim().length > 40) {
      return { valid: false, error: `${label}: College ID number must be between 2 and 40 characters.` };
    }
    if (!isValidEmail(m.email) || m.email.trim().length > 160) {
      return { valid: false, error: `${label}: please enter a valid email address.` };
    }
    const norm = normalizeEmail(m.email);
    if (seenEmails.has(norm)) {
      return { valid: false, error: `${label}: each team member must have a unique email address.` };
    }
    seenEmails.add(norm);
  }

  if (input.abstract.trim().length > 500) {
    return { valid: false, error: 'Domain abstract must be 500 characters or fewer.' };
  }

  const utrNormalized = normalizeUtr(input.utrRaw);
  if (!isValidUtr(utrNormalized)) {
    return {
      valid: false,
      error: 'Payment UTR / Transaction Reference must be 12 to 22 alphanumeric characters.',
    };
  }

  if (!input.declarationsAccepted) {
    return {
      valid: false,
      error: 'You must accept all eligibility, rules, and AI policy declarations to submit.',
    };
  }

  return { valid: true, utrNormalized };
}

export interface CompressedProofImage {
  dataUrl: string;
  byteSize: number;
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

/**
 * Compresses a browser image File client-side into a JPEG data URL
 * bounded to maxDimension (1280px default) and <= maxBytes (150 KB default).
 */
export async function compressImageToJpeg(
  file: File,
  maxDimension = 1280,
  maxBytes = 153600
): Promise<CompressedProofImage> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Only JPG, PNG, or WebP proof images are supported.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Original image file must be under 15 MB before compression.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode the selected image file.'));
      el.src = objectUrl;
    });

    const dimensionSteps = [maxDimension, 960, 720, 560];
    const qualitySteps = [0.82, 0.72, 0.6, 0.48, 0.36, 0.28];

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable in this browser.');
    }

    for (const targetMaxDim of dimensionSteps) {
      const scale = Math.min(1, targetMaxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      canvas.width = width;
      canvas.height = height;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      for (const quality of qualitySteps) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/jpeg', quality)
        );
        if (!blob) continue;

        if (blob.size <= maxBytes) {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(new Error('Failed to read compressed image.'));
            reader.readAsDataURL(blob);
          });
          return { dataUrl, byteSize: blob.size };
        }
      }
    }

    throw new Error('Unable to compress image below 150 KB. Please choose a simpler or smaller screenshot.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
