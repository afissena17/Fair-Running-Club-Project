import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from '@/modules/auth/schema';

describe('auth Zod schemas', () => {
  it('accepts valid Atlet registration without package_code', () => {
    const parsed = registerSchema.parse({
      name: '  Sena Atlet ',
      email: 'SENA@Example.COM',
      phone: '0812-3456-7890',
      password: 'Password123!',
      category: 'Atlet',
    });
    expect(parsed.name).toBe('Sena Atlet');
    expect(parsed.email).toBe('sena@example.com');
    expect(parsed.category).toBe('Atlet');
  });

  it('requires package_code for PrivateRunners and Casis, rejects for Atlet', () => {
    expect(() =>
      registerSchema.parse({
        name: 'Budi PR',
        email: 'budi@example.com',
        phone: '08123456789',
        password: 'Password123!',
        category: 'PrivateRunners',
      })
    ).toThrow();

    expect(() =>
      registerSchema.parse({
        name: 'Rafi Casis',
        email: 'rafi@example.com',
        phone: '08123456789',
        password: 'Password123!',
        category: 'Casis',
      })
    ).toThrow();

    expect(() =>
      registerSchema.parse({
        name: 'Andi Atlet',
        email: 'andi@example.com',
        phone: '08123456789',
        password: 'Password123!',
        category: 'Atlet',
        package_code: 'PR_ONLINE',
      })
    ).toThrow();

    const casis = registerSchema.parse({
      name: 'Rafi Casis',
      email: 'rafi@example.com',
      phone: '08123456789',
      password: 'Password123!',
      category: 'Casis',
      package_code: 'CASIS_SAMPAI_TEST',
    });
    expect(casis.package_code).toBe('CASIS_SAMPAI_TEST');
  });

  it('rejects short password or invalid phone', () => {
    expect(() =>
      registerSchema.parse({
        name: 'A',
        email: 'bademail',
        phone: 'abc',
        password: '123',
        category: 'Atlet',
      })
    ).toThrow();
  });

  it('accepts valid login input', () => {
    const parsed = loginSchema.parse({ email: 'Coach@Club.local', password: 'x' });
    expect(parsed.email).toBe('coach@club.local');
  });
});
