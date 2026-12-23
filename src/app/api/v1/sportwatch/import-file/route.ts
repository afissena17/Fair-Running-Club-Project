import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { requireRole } from '@/lib/auth';
import { AppError, jsonError, jsonOk } from '@/lib/errors';
import { importWatchFile } from '@/modules/sportwatch/service';

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  try {
    const member = await requireRole(UserRole.Member);
    const formData = await req.formData();
    const entry = formData.get('file');

    if (!(entry instanceof File)) {
      throw new AppError(400, 'FILE_REQUIRED', 'Pilih file .tcx atau .gpx untuk diimpor.');
    }
    if (entry.size <= 0) {
      throw new AppError(400, 'EMPTY_FILE', 'File aktivitas kosong.');
    }
    if (entry.size > MAX_BYTES) {
      throw new AppError(400, 'FILE_TOO_LARGE', 'Ukuran file maksimal 10 MB.');
    }

    const content = await entry.text();
    const result = await importWatchFile(member.id, entry.name, content);

    return jsonOk(
      {
        message: result.skipped_duplicate
          ? 'File aktivitas ini sudah pernah diimpor sebelumnya (duplikat dilewati).'
          : `Berhasil mengimpor aktivitas ${result.activity.activityType} dari ${result.source} (${result.format.toUpperCase()}).`,
        ...result,
      },
      undefined,
      result.skipped_duplicate ? 200 : 201
    );
  } catch (err) {
    return jsonError(err);
  }
}

