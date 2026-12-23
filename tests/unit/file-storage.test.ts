import { describe, expect, it } from 'vitest';
import { detectImageMimeFromMagicBytes, validateEvidenceBuffer } from '@/lib/file-storage';

describe('file-storage magic byte validation', () => {
  it('accepts valid JPEG header', () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
    expect(detectImageMimeFromMagicBytes(jpeg)).toBe('image/jpeg');
    expect(validateEvidenceBuffer(jpeg, 10)).toBe('image/jpeg');
  });

  it('accepts valid PNG header', () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    expect(detectImageMimeFromMagicBytes(png)).toBe('image/png');
    expect(validateEvidenceBuffer(png, 10)).toBe('image/png');
  });

  it('rejects spoofed text/executable bytes (415)', () => {
    const fake = Buffer.from('<?php echo "evil"; ?>', 'utf8');
    expect(detectImageMimeFromMagicBytes(fake)).toBeNull();
    expect(() => validateEvidenceBuffer(fake, 10)).toThrowError(/Format berkas tidak didukung/);
  });

  it('rejects empty buffer (400)', () => {
    expect(() => validateEvidenceBuffer(Buffer.alloc(0), 10)).toThrowError(/kosong/);
  });

  it('rejects oversized buffer (413)', () => {
    const big = Buffer.alloc(2 * 1024 * 1024);
    big[0] = 0xff; big[1] = 0xd8; big[2] = 0xff;
    expect(() => validateEvidenceBuffer(big, 1)).toThrowError(/batas maksimum/);
  });
});
