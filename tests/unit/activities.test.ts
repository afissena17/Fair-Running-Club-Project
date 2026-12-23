import { describe, expect, it } from 'vitest';
import {
  detectDuplicateCandidates,
  flagActivitySchema,
  manualReportInputSchema,
  rejectManualReportSchema,
} from '@/modules/activities/schema';

describe('activities & manual report schemas + duplicate detection', () => {
  it('preserves empty optional metrics as null (never 0 — BR-14)', () => {
    const parsed = manualReportInputSchema.parse({
      activity_date: '2026-12-22',
      activity_type: 'Easy Run',
      distance: '5.5',
      duration: '',
      moving_time: null,
      average_pace: undefined,
      average_heart_rate: '',
      cadence: '',
      elevation_gain: '',
      calories: '',
    });

    expect(parsed.distance).toBe(5.5);
    expect(parsed.duration).toBeNull();
    expect(parsed.moving_time).toBeNull();
    expect(parsed.average_pace).toBeNull();
    expect(parsed.average_heart_rate).toBeNull();
    expect(parsed.cadence).toBeNull();
    expect(parsed.elevation_gain).toBeNull();
    expect(parsed.calories).toBeNull();
  });

  it('rejects negative distance or invalid date', () => {
    expect(() =>
      manualReportInputSchema.parse({
        activity_date: 'not-a-date',
        activity_type: 'Easy Run',
        distance: '-3',
      })
    ).toThrow();
  });

  it('detects duplicate candidates on same date within 5% tolerance', () => {
    const warnings = detectDuplicateCandidates(
      {
        activityDate: '2026-12-21',
        activityType: 'Long Run',
        distance: 8.0,
        duration: 50,
      },
      [
        {
          id: 10,
          activityDate: new Date('2026-12-21T06:00:00Z'),
          activityType: 'Long Run',
          distance: 7.9,
          duration: 49,
          source: 'Garmin',
        },
        {
          id: 11,
          activityDate: new Date('2026-12-20T06:00:00Z'),
          activityType: 'Long Run',
          distance: 8.0,
          duration: 50,
          source: 'Garmin',
        },
      ],
      [
        {
          id: 22,
          activityDate: new Date('2026-12-21T00:00:00Z'),
          activityType: 'Easy Run',
          distance: 3.0,
          duration: 20,
          source: 'Manual',
          status: 'Pending',
        },
      ]
    );

    expect(warnings).toHaveLength(1);
    expect(warnings[0].kind).toBe('activity');
    expect(warnings[0].id).toBe(10);
    expect(warnings[0].source).toBe('Garmin');
  });

  it('validates rejectManualReportSchema and flagActivitySchema', () => {
    expect(rejectManualReportSchema.parse({ rejection_reason: 'Bukti buram' }).rejection_reason).toBe('Bukti buram');
    expect(() => rejectManualReportSchema.parse({ rejection_reason: 'no' })).toThrow();
    expect(flagActivitySchema.parse({ flag_reason: 'GPS anomaly' }).flag_reason).toBe('GPS anomaly');
    expect(() => flagActivitySchema.parse({ flag_reason: 'x' })).toThrow();
  });
});
