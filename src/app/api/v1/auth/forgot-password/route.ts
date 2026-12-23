import { NextRequest } from 'next/server';
import { z } from 'zod';
import { jsonError, jsonOk } from '@/lib/errors';
import { requestPasswordReset } from '@/modules/auth/password-reset';

const forgotSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid.'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = forgotSchema.parse(body);
    await requestPasswordReset(input.email);
    return jsonOk({
      message:
        'Jika email tersebut terdaftar dan aktif, tautan reset password (berlaku 30 menit) telah dikirim melalui Email/WhatsApp.',
    });
  } catch (err) {
    return jsonError(err);
  }
}
