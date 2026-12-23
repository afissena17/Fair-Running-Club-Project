import { z } from 'zod';

export const createEvaluationSchema = z.object({
  member_id: z.coerce.number().int().positive('ID Member wajib dipilih.'),
  program_id: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().int().positive().nullable().optional().transform((v) => v ?? null)
  ),
  evaluation_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal evaluasi harus YYYY-MM-DD.')
    .optional(),
  summary: z
    .string({ required_error: 'Ringkasan evaluasi wajib diisi.' })
    .trim()
    .min(3, 'Ringkasan evaluasi minimal 3 karakter.')
    .max(200, 'Ringkasan evaluasi maksimal 200 karakter.'),
  notes: z
    .string({ required_error: 'Catatan evaluasi wajib diisi.' })
    .trim()
    .min(3, 'Catatan evaluasi minimal 3 karakter.')
    .max(2000, 'Catatan evaluasi maksimal 2000 karakter.'),
});

export interface ProgressActivityInput {
  distance: number | null;
  duration: number | null;
  reviewFlag: string;
}

export interface ProgressScheduleInput {
  status: string;
}

export interface ProgressMetrics {
  activityCount: number;
  totalDistanceKm: number;
  totalDurationMin: number;
  flaggedCount: number;
  totalSchedules: number;
  completedSchedules: number;
  missedSchedules: number;
  skippedSchedules: number;
  compliancePercent: number;
}

export function computeProgressMetrics(
  activities: ProgressActivityInput[],
  schedules: ProgressScheduleInput[]
): ProgressMetrics {
  const activityCount = activities.length;
  let totalDistance = 0;
  let totalDuration = 0;
  let flaggedCount = 0;

  for (const a of activities) {
    if (a.distance !== null && Number.isFinite(a.distance)) totalDistance += a.distance;
    if (a.duration !== null && Number.isFinite(a.duration)) totalDuration += a.duration;
    if (a.reviewFlag === 'Flagged') flaggedCount += 1;
  }

  const totalSchedules = schedules.length;
  const completedSchedules = schedules.filter((s) => s.status === 'Completed').length;
  const missedSchedules = schedules.filter((s) => s.status === 'Missed').length;
  const skippedSchedules = schedules.filter((s) => s.status === 'Skipped').length;
  const compliancePercent =
    totalSchedules > 0 ? Math.round((completedSchedules / totalSchedules) * 100) : 0;

  return {
    activityCount,
    totalDistanceKm: Math.round(totalDistance * 100) / 100,
    totalDurationMin: Math.round(totalDuration),
    flaggedCount,
    totalSchedules,
    completedSchedules,
    missedSchedules,
    skippedSchedules,
    compliancePercent,
  };
}

export interface WeeklyTrendPoint {
  weekStart: string;
  weekLabel: string;
  totalDistanceKm: number;
  totalDurationMin: number;
  avgPace: number | null;
  activityCount: number;
}

export function computeWeeklyTrends(
  activities: Array<{ activityDate: Date | string; distance: number | null; duration: number | null }>,
  weeks = 8,
  nowRef: Date = new Date()
): WeeklyTrendPoint[] {
  // Monday-based UTC week bucket
  const startOfCurrentWeek = new Date(Date.UTC(nowRef.getUTCFullYear(), nowRef.getUTCMonth(), nowRef.getUTCDate()));
  const day = startOfCurrentWeek.getUTCDay();
  const diffToMon = (day + 6) % 7;
  startOfCurrentWeek.setUTCDate(startOfCurrentWeek.getUTCDate() - diffToMon);

  const buckets: Array<{
    startMs: number;
    endMs: number;
    weekStart: string;
    weekLabel: string;
    distance: number;
    duration: number;
    paceSum: number;
    paceCount: number;
    count: number;
  }> = [];

  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(startOfCurrentWeek.getTime() - i * 7 * 24 * 60 * 60 * 1000);
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    const label = `${String(start.getUTCDate()).padStart(2, '0')}/${String(start.getUTCMonth() + 1).padStart(2, '0')}`;
    buckets.push({
      startMs: start.getTime(),
      endMs: end.getTime(),
      weekStart: start.toISOString().slice(0, 10),
      weekLabel: label,
      distance: 0,
      duration: 0,
      paceSum: 0,
      paceCount: 0,
      count: 0,
    });
  }

  for (const a of activities) {
    const t = typeof a.activityDate === 'string' ? Date.parse(a.activityDate) : a.activityDate.getTime();
    if (!Number.isFinite(t)) continue;
    const b = buckets.find((bk) => t >= bk.startMs && t < bk.endMs);
    if (!b) continue;
    b.count += 1;
    const d = a.distance !== null && Number.isFinite(a.distance) ? a.distance : 0;
    const m = a.duration !== null && Number.isFinite(a.duration) ? a.duration : 0;
    b.distance += d;
    b.duration += m;
    if (d > 0 && m > 0) {
      b.paceSum += m / d;
      b.paceCount += 1;
    }
  }

  return buckets.map((b) => ({
    weekStart: b.weekStart,
    weekLabel: b.weekLabel,
    totalDistanceKm: Math.round(b.distance * 100) / 100,
    totalDurationMin: Math.round(b.duration),
    avgPace: b.paceCount > 0 ? Math.round((b.paceSum / b.paceCount) * 100) / 100 : null,
    activityCount: b.count,
  }));
}

export type CreateEvaluationInput = z.infer<typeof createEvaluationSchema>;
