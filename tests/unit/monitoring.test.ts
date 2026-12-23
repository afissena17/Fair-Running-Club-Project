import { describe, expect, it } from 'vitest';
import { computeProgressMetrics, createEvaluationSchema } from '@/modules/monitoring/schema';

describe('monitoring metrics & evaluation schema', () => {
  it('computes accurate totals from official activities and handles nulls', () => {
    const metrics = computeProgressMetrics(
      [
        { distance: 5.5, duration: 35, reviewFlag: 'ManualApproved' },
        { distance: 10.25, duration: 64, reviewFlag: 'Imported' },
        { distance: null, duration: null, reviewFlag: 'Flagged' },
      ],
      [
        { status: 'Completed' },
        { status: 'Completed' },
        { status: 'Scheduled' },
        { status: 'Missed' },
      ]
    );

    expect(metrics.activityCount).toBe(3);
    expect(metrics.totalDistanceKm).toBe(15.75);
    expect(metrics.totalDurationMin).toBe(99);
    expect(metrics.flaggedCount).toBe(1);
    expect(metrics.totalSchedules).toBe(4);
    expect(metrics.completedSchedules).toBe(2);
    expect(metrics.missedSchedules).toBe(1);
    expect(metrics.compliancePercent).toBe(50);
  });

  it('returns zeroes cleanly without NaN when empty', () => {
    const metrics = computeProgressMetrics([], []);
    expect(metrics.totalDistanceKm).toBe(0);
    expect(metrics.compliancePercent).toBe(0);
  });

  it('validates createEvaluationSchema', () => {
    const parsed = createEvaluationSchema.parse({
      member_id: '2',
      program_id: '',
      evaluation_date: '2026-12-22',
      summary: 'Progres sangat baik',
      notes: 'Pertahankan easy run di zona aerobik.',
    });
    expect(parsed.member_id).toBe(2);
    expect(parsed.program_id).toBeNull();
    expect(() =>
      createEvaluationSchema.parse({ member_id: 2, summary: 'ok', notes: 'x' })
    ).toThrow();
  });
});
