import { requireAuth } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';

export async function GET() {
  try {
    const user = await requireAuth();
    return jsonOk({ user });
  } catch (err) {
    return jsonError(err);
  }
}
