import { AssignmentStatus, ProgramStatus } from '@prisma/client';
import { z } from 'zod';

// ============================================================
// Pure UTC Date Helpers (anti off-by-one timezone bug)
// ============================================================

export function parseIsoDateUtc(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

export function formatIsoDateUtc(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function shiftDateByDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export function computeScheduledDate(startDate: Date, dayNumber: number): Date {
  return shiftDateByDays(startDate, dayNumber - 1);
}

export function computePauseDurationDays(pausedAt: Date, resumedAt: Date): number {
  const pDay = Date.UTC(pausedAt.getUTCFullYear(), pausedAt.getUTCMonth(), pausedAt.getUTCDate());
  const rDay = Date.UTC(resumedAt.getUTCFullYear(), resumedAt.getUTCMonth(), resumedAt.getUTCDate());
  return Math.max(0, Math.floor((rDay - pDay) / (1000 * 60 * 60 * 24)));
}

// ============================================================
// Strict Status Domain Transitions (Gate 1 TBD-09 / BR-17)
// ============================================================

const ALLOWED_PROGRAM_TRANSITIONS: Record<ProgramStatus, ProgramStatus[]> = {
  Draft: [ProgramStatus.Active, ProgramStatus.Archived],
  Active: [ProgramStatus.Archived],
  Archived: [],
};

const ALLOWED_ASSIGNMENT_TRANSITIONS: Record<AssignmentStatus, AssignmentStatus[]> = {
  Active: [AssignmentStatus.Paused, AssignmentStatus.Completed, AssignmentStatus.Cancelled],
  Paused: [AssignmentStatus.Active, AssignmentStatus.Completed, AssignmentStatus.Cancelled],
  Completed: [],
  Cancelled: [],
};

export function isValidProgramStatusTransition(from: ProgramStatus, to: ProgramStatus): boolean {
  return ALLOWED_PROGRAM_TRANSITIONS[from].includes(to);
}

export function isValidAssignmentStatusTransition(from: AssignmentStatus, to: AssignmentStatus): boolean {
  return ALLOWED_ASSIGNMENT_TRANSITIONS[from].includes(to);
}

// ============================================================
// Zod Schemas
// ============================================================

function optionalNum(raw: unknown): number | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  if (typeof raw === 'string') {
    const t = raw.trim();
    if (t === '') return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : NaN;
  }
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
  return NaN;
}

export const sessionInputSchema = z.object({
  day_number: z.coerce
    .number({ invalid_type_error: 'Hari ke- harus berupa angka bulat.' })
    .int('Hari ke- harus berupa angka bulat.')
    .min(1, 'Hari ke- minimal 1.')
    .max(365, 'Hari ke- maksimal 365.'),
  workout_type: z
    .string({ required_error: 'Jenis latihan wajib diisi.' })
    .trim()
    .min(2, 'Jenis latihan minimal 2 karakter.')
    .max(100, 'Jenis latihan maksimal 100 karakter.'),
  description: z.string().trim().max(500).nullable().optional().transform((v) => v || null),
  target_distance: z.preprocess(
    optionalNum,
    z.number().positive('Target jarak harus > 0.').max(500).nullable().optional().transform((v) => (v === undefined ? null : v))
  ),
  target_duration: z.preprocess(
    optionalNum,
    z.number().int().positive('Target durasi harus > 0.').max(1000).nullable().optional().transform((v) => (v === undefined ? null : v))
  ),
  target_pace: z.preprocess(
    optionalNum,
    z.number().positive('Target pace harus > 0.').max(60).nullable().optional().transform((v) => (v === undefined ? null : v))
  ),
  notes: z.string().trim().max(500).nullable().optional().transform((v) => v || null),
});

export const createTemplateSchema = z.object({
  name: z.string().trim().min(2, 'Nama template minimal 2 karakter.').max(140),
  description: z.string().trim().max(1000).nullable().optional().transform((v) => v || null),
  sessions: z.array(sessionInputSchema).min(1, 'Template minimal memiliki 1 sesi latihan.'),
});

export const updateTemplateSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  is_active: z.boolean().optional(),
  sessions: z.array(sessionInputSchema).min(1).optional(),
});

export const createProgramSchema = z.object({
  name: z.string().trim().min(2, 'Nama program minimal 2 karakter.').max(140),
  goal: z.string().trim().max(240).nullable().optional().transform((v) => v || null),
  description: z.string().trim().max(1000).nullable().optional().transform((v) => v || null),
  template_id: z.coerce.number().int().positive().nullable().optional(),
  sessions: z.array(sessionInputSchema).optional(),
});

export const updateProgramSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  goal: z.string().trim().max(240).nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  sessions: z.array(sessionInputSchema).min(1).optional(),
});

export const updateProgramStatusSchema = z.object({
  status: z.enum(['Draft', 'Active', 'Archived']),
});

export const assignProgramSchema = z.object({
  member_ids: z
    .array(z.coerce.number().int().positive())
    .min(1, 'Pilih minimal 1 Member aktif untuk pembagian program.'),
  start_date: z
    .string({ required_error: 'Tanggal mulai wajib diisi.' })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal mulai harus YYYY-MM-DD.'),
});

export const updateAssignmentStatusSchema = z.object({
  status: z.enum(['Active', 'Paused', 'Completed', 'Cancelled']),
  shift_schedule: z.boolean().optional().default(true),
});

export const updateScheduleStatusSchema = z.object({
  status: z.enum(['Scheduled', 'Completed', 'Missed', 'Skipped']),
  notes: z.string().trim().max(500).nullable().optional(),
});

export type SessionInput = z.infer<typeof sessionInputSchema>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type CreateProgramInput = z.infer<typeof createProgramSchema>;
export type UpdateProgramInput = z.infer<typeof updateProgramSchema>;
export type AssignProgramInput = z.infer<typeof assignProgramSchema>;
export type UpdateAssignmentStatusInput = z.infer<typeof updateAssignmentStatusSchema>;
export type UpdateScheduleStatusInput = z.infer<typeof updateScheduleStatusSchema>;
