import { z } from 'zod';

function parseOptionalNumber(raw: unknown): number | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed === '') return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : NaN;
  }
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : NaN;
  }
  return NaN;
}

const optionalPositiveFloat = (label: string, max: number) =>
  z.preprocess(
    parseOptionalNumber,
    z
      .number({ invalid_type_error: `${label} harus berupa angka.` })
      .positive(`${label} harus lebih besar dari 0.`)
      .max(max, `${label} maksimal ${max}.`)
      .nullable()
      .optional()
      .transform((v) => (v === undefined ? null : v))
  );

const optionalPositiveInt = (label: string, max: number) =>
  z.preprocess(
    parseOptionalNumber,
    z
      .number({ invalid_type_error: `${label} harus berupa angka bulat.` })
      .int(`${label} harus berupa angka bulat.`)
      .positive(`${label} harus lebih besar dari 0.`)
      .max(max, `${label} maksimal ${max}.`)
      .nullable()
      .optional()
      .transform((v) => (v === undefined ? null : v))
  );

const optionalNonNegFloat = (label: string, max: number) =>
  z.preprocess(
    parseOptionalNumber,
    z
      .number({ invalid_type_error: `${label} harus berupa angka.` })
      .min(0, `${label} tidak boleh bernilai negatif.`)
      .max(max, `${label} maksimal ${max}.`)
      .nullable()
      .optional()
      .transform((v) => (v === undefined ? null : v))
  );

export const manualReportInputSchema = z.object({
  activity_date: z
    .string({ required_error: 'Tanggal aktivitas wajib diisi.' })
    .trim()
    .refine(
      (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) || !Number.isNaN(Date.parse(v)),
      'Format tanggal aktivitas tidak valid.'
    ),
  activity_type: z
    .string({ required_error: 'Jenis aktivitas wajib diisi.' })
    .trim()
    .min(2, 'Jenis aktivitas minimal 2 karakter.')
    .max(80, 'Jenis aktivitas maksimal 80 karakter.'),
  distance: optionalPositiveFloat('Jarak (km)', 500),
  duration: optionalPositiveInt('Durasi (detik/menit)', 100000),
  moving_time: optionalPositiveInt('Moving time', 100000),
  average_pace: optionalPositiveFloat('Average pace', 60),
  average_heart_rate: optionalPositiveInt('Average heart rate', 260),
  cadence: optionalPositiveInt('Cadence', 300),
  elevation_gain: optionalNonNegFloat('Elevation gain', 20000),
  calories: optionalPositiveInt('Calories', 30000),
});

export const rejectManualReportSchema = z.object({
  rejection_reason: z
    .string({ required_error: 'Alasan penolakan wajib diisi.' })
    .trim()
    .min(3, 'Alasan penolakan minimal 3 karakter.')
    .max(500, 'Alasan penolakan maksimal 500 karakter.'),
});

export const flagActivitySchema = z.object({
  flag_reason: z
    .string({ required_error: 'Alasan penandaan (flag) wajib diisi.' })
    .trim()
    .min(3, 'Alasan penandaan minimal 3 karakter.')
    .max(500, 'Alasan penandaan maksimal 500 karakter.'),
});

export const manualReportStatusEnum = z.enum(['Pending', 'Approved', 'Rejected']);
export const activitySourceEnum = z.enum(['Garmin', 'COROS', 'Manual']);
export const reviewFlagEnum = z.enum(['Imported', 'Flagged', 'ManualApproved']);

export interface DuplicateCandidate {
  kind: 'activity' | 'manual_report';
  id: number;
  source: string;
  status?: string;
  activityDate: string;
  activityType: string;
  distance: number | null;
  duration: number | null;
  reason: string;
}

export interface ComparableRecord {
  id: number;
  activityDate: Date | string;
  activityType: string;
  distance: number | null;
  duration: number | null;
  source: string;
  status?: string;
}

function toIsoDateOnly(d: Date | string): string {
  const dt = typeof d === 'string' ? new Date(d) : d;
  return dt.toISOString().slice(0, 10);
}

function withinTolerance(a: number, b: number, pct = 0.05): boolean {
  const base = Math.max(Math.abs(a), Math.abs(b));
  if (base === 0) return true;
  return Math.abs(a - b) / base <= pct;
}

export function detectDuplicateCandidates(
  candidate: {
    activityDate: Date | string;
    activityType: string;
    distance: number | null;
    duration: number | null;
  },
  existingActivities: ComparableRecord[],
  existingReports: ComparableRecord[]
): DuplicateCandidate[] {
  const targetDay = toIsoDateOnly(candidate.activityDate);
  const targetType = candidate.activityType.trim().toLowerCase();
  const warnings: DuplicateCandidate[] = [];

  const checkList = (list: ComparableRecord[], kind: 'activity' | 'manual_report') => {
    for (const row of list) {
      if (toIsoDateOnly(row.activityDate) !== targetDay) continue;

      const reasons: string[] = [];
      if (candidate.distance !== null && row.distance !== null && withinTolerance(candidate.distance, row.distance, 0.05)) {
        reasons.push(`jarak mirip (${row.distance} km vs ${candidate.distance} km, ≤5%)`);
      }
      if (candidate.duration !== null && row.duration !== null && withinTolerance(candidate.duration, row.duration, 0.05)) {
        reasons.push(`durasi mirip (${row.duration} vs ${candidate.duration}, ≤5%)`);
      }
      if (
        reasons.length === 0 &&
        (candidate.distance === null || row.distance === null) &&
        (candidate.duration === null || row.duration === null) &&
        row.activityType.trim().toLowerCase() === targetType
      ) {
        reasons.push(`tanggal & jenis aktivitas sama (${row.activityType})`);
      }

      if (reasons.length > 0) {
        warnings.push({
          kind,
          id: row.id,
          source: row.source,
          ...(row.status ? { status: row.status } : {}),
          activityDate: toIsoDateOnly(row.activityDate),
          activityType: row.activityType,
          distance: row.distance,
          duration: row.duration,
          reason: `Tanggal sama (${targetDay}): ${reasons.join(' & ')}.`,
        });
      }
    }
  };

  checkList(existingActivities, 'activity');
  checkList(existingReports, 'manual_report');
  return warnings;
}

export type ManualReportInput = z.infer<typeof manualReportInputSchema>;
export type RejectManualReportInput = z.infer<typeof rejectManualReportSchema>;
export type FlagActivityInput = z.infer<typeof flagActivitySchema>;
