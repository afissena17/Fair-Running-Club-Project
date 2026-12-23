import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '@/lib/password';

describe('password hashing', () => {
  it('hashes password and never stores plaintext', async () => {
    const hash = await hashPassword('Rahasia123!');
    expect(hash).not.toBe('Rahasia123!');
    expect(hash.startsWith('$2')).toBe(true);
    expect(await verifyPassword('Rahasia123!', hash)).toBe(true);
    expect(await verifyPassword('Salah123!', hash)).toBe(false);
  });
});
