import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/errors';
import { registerSchema } from '@/modules/auth/schema';
import { registerMember } from '@/modules/auth/service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = registerSchema.parse(body);
    const result = await registerMember(input);
    const message = result.payment
      ? 'Pendaftaran tercatat. Silakan selesaikan pembayaran Midtrans untuk mengaktifkan akun secara otomatis.'
      : 'Pengajuan jalur Atlet berhasil dikirim dan berstatus Pending menunggu seleksi Coach.';
    return jsonOk(
      {
        message,
        user: result.user,
        registration: result.registration,
        payment: result.payment,
      },
      undefined,
      201
    );
  } catch (err) {
    return jsonError(err);
  }
}
