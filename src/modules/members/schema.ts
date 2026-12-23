import { z } from 'zod';
import { AppError } from '@/lib/errors';

export const memberCategoryEnum = z.enum(['Atlet', 'PrivateRunners', 'Casis']);
export const registrationStatusEnum = z.enum(['Pending', 'Approved', 'Rejected']);
export const manageableAccountStatusEnum = z.enum(['Active', 'Inactive']);

export const approveRegistrationSchema = z.object({
  category: memberCategoryEnum.optional(),
});

export const rejectRegistrationSchema = z.object({
  rejection_reason: z
    .string({ required_error: 'Alasan penolakan wajib diisi.' })
    .trim()
    .min(3, 'Alasan penolakan minimal 3 karakter.')
    .max(500, 'Alasan penolakan maksimal 500 karakter.'),
});

export const FORBIDDEN_SELF_PROFILE_FIELDS = [
  'role',
  'category',
  'account_status',
  'accountStatus',
  'package_id',
  'packageId',
] as const;

export function assertNoForbiddenProfileFields(body: unknown): void {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return;
  const record = body as Record<string, unknown>;
  const hit = FORBIDDEN_SELF_PROFILE_FIELDS.filter((field) => field in record);
  if (hit.length > 0) {
    throw new AppError(
      403,
      'FORBIDDEN_FIELD',
      `Anda tidak diizinkan mengubah atribut terproteksi: ${hit.join(', ')}.`,
      { forbidden_fields: hit }
    );
  }
}

export const updateMyProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter.')
    .max(120, 'Nama lengkap maksimal 120 karakter.')
    .optional(),
  phone: z
    .string()
    .trim()
    .min(8, 'Nomor telepon minimal 8 digit.')
    .max(25, 'Nomor telepon maksimal 25 karakter.')
    .regex(/^[0-9+\-\s()]+$/, 'Nomor telepon hanya boleh berisi angka dan simbol +, -, ().')
    .nullable()
    .optional(),
  birth_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal lahir harus YYYY-MM-DD.')
    .or(z.literal(''))
    .nullable()
    .optional(),
  gender: z
    .enum(['Laki-laki', 'Perempuan'])
    .or(z.literal(''))
    .nullable()
    .optional(),
  address: z
    .string()
    .trim()
    .max(300, 'Alamat maksimal 300 karakter.')
    .nullable()
    .optional(),
});

export const updateMemberCategorySchema = z.object({
  category: memberCategoryEnum,
});

export const updateMemberStatusSchema = z.object({
  account_status: manageableAccountStatusEnum,
});

export function parsePositiveIntId(raw: string, label = 'ID'): number {
  if (!/^\d+$/.test(raw)) {
    throw new AppError(400, 'INVALID_ID', `${label} harus berupa angka bulat positif.`);
  }
  const n = Number(raw);
  if (!Number.isSafeInteger(n) || n <= 0) {
    throw new AppError(400, 'INVALID_ID', `${label} tidak valid.`);
  }
  return n;
}

export type ApproveRegistrationInput = z.infer<typeof approveRegistrationSchema>;
export type RejectRegistrationInput = z.infer<typeof rejectRegistrationSchema>;
export type UpdateMyProfileInput = z.infer<typeof updateMyProfileSchema>;
export type UpdateMemberCategoryInput = z.infer<typeof updateMemberCategorySchema>;
export type UpdateMemberStatusInput = z.infer<typeof updateMemberStatusSchema>;
