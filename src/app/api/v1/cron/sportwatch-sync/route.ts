import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { getSessionUser } from '@/lib/auth';
import { AppError, jsonError, jsonOk } from '@/lib/errors';
import { getSchedulerStatus, runScheduledSportwatchSync } from '@/modules/sportwatch/scheduler';

function hasValidCronSecret(req: NextRequest): boolean {
  const secret = (process.env.CRON_SECRET ?? '').trim();
  if (secret.length < 8) return false;
  const auth = req.headers.get('authorization') ?? '';
  const bearer = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
  const headerSecret = (req.headers.get('x-cron-secret') ?? '').trim();
  const provided = bearer || headerSecret;
  if (!provided) return false;

  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(secret, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) throw new AppError(401, 'UNAUTHORIZED', 'Silakan login terlebih dahulu.');
    return jsonOk(getSchedulerStatus());
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const authorizedBySecret = hasValidCronSecret(req);
    if (!authorizedBySecret) {
      const user = await getSessionUser();
      if (!user || user.role !== UserRole.Coach) {
        throw new AppError(
          403,
          'FORBIDDEN',
          'Endpoint cron memerlukan CRON_SECRET yang valid atau sesi Coach.'
        );
      }
    }

    const body = await req.json().catch(() => ({}));
    const force = Boolean(body?.force);
    const result = await runScheduledSportwatchSync({ force });
    return jsonOk(result);
  } catch (err) {
    return jsonError(err);
  }
}
