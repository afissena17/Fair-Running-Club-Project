import { describe, expect, it } from 'vitest';
import { AppError } from '@/lib/errors';
import {
  approveRegistrationSchema,
  assertNoForbiddenProfileFields,
  parsePositiveIntId,
  rejectRegistrationSchema,
  updateMemberCategorySchema,
  updateMemberStatusSchema,
  updateMyProfileSchema,
} from '@/modules/members/schema';

describe('members Zod schemas & privilege escalation guard', () => {
  it('validates 3-path member categories (Atlet, PrivateRunners, Casis)', () => {
    expect(approveRegistrationSchema.parse({ category: 'Atlet' })).toEqual({ category: 'Atlet' });
    expect(updateMemberCategorySchema.parse({ category: 'PrivateRunners' }).category).toBe('PrivateRunners');
    expect(updateMemberCategorySchema.parse({ category: 'Casis' }).category).toBe('Casis');
    expect(() => updateMemberCategorySchema.parse({ category: 'Runners' })).toThrow();
    expect(() => approveRegistrationSchema.parse({ category: 'Admin' })).toThrow();
  });

  it('validates rejectRegistrationSchema requires meaningful reason', () => {
    expect(rejectRegistrationSchema.parse({ rejection_reason: '  Data tidak lengkap  ' })).toEqual({
      rejection_reason: 'Data tidak lengkap',
    });
    expect(() => rejectRegistrationSchema.parse({ rejection_reason: 'x' })).toThrow();
  });

  it('blocks forbidden self-profile fields including package_id with 403 AppError', () => {
    for (const field of ['role', 'category', 'account_status', 'accountStatus', 'package_id', 'packageId']) {
      let caught: unknown;
      try {
        assertNoForbiddenProfileFields({ [field]: 'Coach' });
      } catch (err) {
        caught = err;
      }
      expect(caught).toBeInstanceOf(AppError);
      expect((caught as AppError).status).toBe(403);
    }
    expect(() => assertNoForbiddenProfileFields({ phone: '08123456789' })).not.toThrow();
  });

  it('validates updateMyProfileSchema, status, and numeric IDs', () => {
    expect(
      updateMyProfileSchema.parse({
        name: 'Andi Atlet',
        phone: '0812-3456-7890',
        birth_date: '2003-05-10',
        gender: 'Laki-laki',
        address: 'Padang',
      }).birth_date
    ).toBe('2003-05-10');

    expect(updateMemberStatusSchema.parse({ account_status: 'Inactive' }).account_status).toBe('Inactive');
    expect(parsePositiveIntId('42')).toBe(42);
    expect(() => parsePositiveIntId('abc')).toThrow();
    expect(() => parsePositiveIntId('0')).toThrow();
  });
});
