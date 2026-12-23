import { describe, expect, it } from 'vitest';
import {
  assignProgramSchema,
  computePauseDurationDays,
  computeScheduledDate,
  createProgramSchema,
  formatIsoDateUtc,
  isValidAssignmentStatusTransition,
  isValidProgramStatusTransition,
  parseIsoDateUtc,
  shiftDateByDays,
} from '@/modules/programs/schema';

describe('programs UTC schedule math & status transitions (TBD-08/09)', () => {
  it('computes scheduled_date = start_date + (day_number - 1) days in UTC', () => {
    const start = parseIsoDateUtc('2027-01-04');
    expect(formatIsoDateUtc(computeScheduledDate(start, 1))).toBe('2027-01-04');
    expect(formatIsoDateUtc(computeScheduledDate(start, 3))).toBe('2027-01-06');
    expect(formatIsoDateUtc(computeScheduledDate(start, 5))).toBe('2027-01-08');
  });

  it('computes pause duration days and shifts remaining dates accurately', () => {
    const pausedAt = new Date('2027-01-05T08:00:00Z');
    const resumedAt = new Date('2027-01-09T14:30:00Z');
    const days = computePauseDurationDays(pausedAt, resumedAt);
    expect(days).toBe(4);
    expect(formatIsoDateUtc(shiftDateByDays(parseIsoDateUtc('2027-01-06'), days))).toBe('2027-01-10');
  });

  it('enforces separated status domains for program master vs assignment', () => {
    expect(isValidProgramStatusTransition('Draft', 'Active')).toBe(true);
    expect(isValidProgramStatusTransition('Active', 'Archived')).toBe(true);
    expect(isValidProgramStatusTransition('Archived', 'Active')).toBe(false);
    expect(isValidProgramStatusTransition('Active', 'Draft')).toBe(false);

    expect(isValidAssignmentStatusTransition('Active', 'Paused')).toBe(true);
    expect(isValidAssignmentStatusTransition('Paused', 'Active')).toBe(true);
    expect(isValidAssignmentStatusTransition('Paused', 'Completed')).toBe(true);
    expect(isValidAssignmentStatusTransition('Completed', 'Active')).toBe(false);
    expect(isValidAssignmentStatusTransition('Cancelled', 'Active')).toBe(false);
  });

  it('validates createProgramSchema & assignProgramSchema', () => {
    const p = createProgramSchema.parse({
      name: 'Program 10K Dasar',
      template_id: 1,
      sessions: [{ day_number: 1, workout_type: 'Easy Run', target_distance: '5', target_duration: '35' }],
    });
    expect(p.sessions?.[0].target_distance).toBe(5);
    expect(p.sessions?.[0].target_pace).toBeNull();

    const a = assignProgramSchema.parse({ member_ids: [2, 3], start_date: '2027-01-04' });
    expect(a.member_ids).toEqual([2, 3]);
    expect(() => assignProgramSchema.parse({ member_ids: [], start_date: '04-01-2027' })).toThrow();
  });
});
