import { NextRequest } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { changeUserPassword } from '@/modules/auth/password-reset';

const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Password saat ini wajib diisi.'),
  new_password: z.string().min(8, 'Password baru minimal 8 karakter.').max(128),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const input = changePasswordSchema.parse(body);
    await changeUserPassword(user.id, input.current_password, input.new_password);
    return jsonOk({ message: 'Password akun berhasil diperbarui.' });
  } catch (err) {
    return jsonError(err);
  }
}
