import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { AppError } from './errors';

export type AllowedImageMime = 'image/jpeg' | 'image/png';

const DEFAULT_MAX_MB = 10;

export function detectImageMimeFromMagicBytes(buf: Buffer): AllowedImageMime | null {
  if (buf.length < 8) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (pngSig.every((byte, idx) => buf[idx] === byte)) {
    return 'image/png';
  }

  return null;
}

export function validateEvidenceBuffer(buf: Buffer, maxSizeMb?: number): AllowedImageMime {
  const limitMb = maxSizeMb ?? Number(process.env.MAX_EVIDENCE_SIZE_MB || DEFAULT_MAX_MB);
  const maxBytes = limitMb * 1024 * 1024;

  if (buf.length === 0) {
    throw new AppError(400, 'EMPTY_FILE', 'Berkas bukti tidak boleh kosong.');
  }
  if (buf.length > maxBytes) {
    throw new AppError(413, 'FILE_TOO_LARGE', `Ukuran berkas melebihi batas maksimum ${limitMb} MB.`);
  }

  const mime = detectImageMimeFromMagicBytes(buf);
  if (!mime) {
    throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Format berkas tidak didukung. Gunakan gambar JPG atau PNG asli.');
  }

  return mime;
}

export function getPrivateStorageDir(): string {
  const configured = process.env.UPLOAD_STORAGE_DIR || './storage/private/evidence';
  return path.resolve(process.cwd(), configured);
}

export function savePrivateEvidence(buf: Buffer, originalName: string): { storageKey: string; mimeType: AllowedImageMime; fileSize: number; fileName: string } {
  const mimeType = validateEvidenceBuffer(buf);
  const ext = mimeType === 'image/png' ? '.png' : '.jpg';
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const dir = getPrivateStorageDir();
  fs.mkdirSync(dir, { recursive: true });
  const fullPath = path.join(dir, storageKey);
  fs.writeFileSync(fullPath, buf);

  return {
    storageKey,
    mimeType,
    fileSize: buf.length,
    fileName: path.basename(originalName || `bukti${ext}`).slice(0, 180),
  };
}

export function readPrivateEvidence(storageKey: string): Buffer {
  const safeKey = path.basename(storageKey);
  if (safeKey !== storageKey) {
    throw new AppError(400, 'INVALID_KEY', 'Kunci berkas tidak valid.');
  }
  const fullPath = path.join(getPrivateStorageDir(), safeKey);
  if (!fs.existsSync(fullPath)) {
    throw new AppError(404, 'FILE_NOT_FOUND', 'Berkas bukti tidak ditemukan.');
  }
  return fs.readFileSync(fullPath);
}

export function deletePrivateEvidence(storageKey: string): void {
  const safeKey = path.basename(storageKey);
  if (safeKey !== storageKey) return;
  const fullPath = path.join(getPrivateStorageDir(), safeKey);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}
