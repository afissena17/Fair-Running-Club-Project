import { clearSessionCookie } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';

export async function POST() {
  try {
    await clearSessionCookie();
    return jsonOk({ message: 'Logout berhasil.' });
  } catch (err) {
    return jsonError(err);
  }
}
