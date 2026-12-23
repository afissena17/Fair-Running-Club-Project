import { describe, expect, it } from 'vitest';
import { decryptToken, encryptToken } from '@/lib/crypto';

const TEST_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

describe('crypto AES-256-GCM', () => {
  it('encrypts and decrypts token accurately', () => {
    const token = 'garmin_access_token_sample_xyz_123';
    const encrypted = encryptToken(token, TEST_KEY);
    expect(encrypted).not.toContain(token);
    expect(encrypted.split(':')).toHaveLength(3);
    expect(decryptToken(encrypted, TEST_KEY)).toBe(token);
  });

  it('produces different ciphertext per encryption (random IV)', () => {
    const token = 'same-token';
    expect(encryptToken(token, TEST_KEY)).not.toBe(encryptToken(token, TEST_KEY));
  });

  it('throws on tampered ciphertext', () => {
    const encrypted = encryptToken('secret-value', TEST_KEY);
    const parts = encrypted.split(':');
    parts[2] = Buffer.from('tampered').toString('base64');
    expect(() => decryptToken(parts.join(':'), TEST_KEY)).toThrow();
  });

  it('rejects invalid key length', () => {
    expect(() => encryptToken('abc', 'short-key')).toThrow();
  });
});
