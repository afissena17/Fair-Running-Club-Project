import { NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonError, jsonOk } from '@/lib/errors';
import { resetPasswordWithToken } from '@/modules/auth/password-reset';

const resetSchema = z.object({
  token: z.string().trim().min(16, 'Token reset password tidak valid.'),
  new_password: z.string().min(8, 'Password baru minimal 8 karakter.').max(128),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = resetSchema.parse(body);
    await resetPasswordWithToken(input.token, input.new_password);
    return jsonOk({
      message: 'Password berhasil direset. Silakan masuk dengan password baru Anda.',
    });
  } catch (err) {
    return jsonError(err);
  }
}
