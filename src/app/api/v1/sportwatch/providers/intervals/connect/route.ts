import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import { jsonError, jsonOk } from '@/lib/errors';
import { connectIntervalsIcu } from '@/modules/sportwatch/service';

const intervalsConnectSchema = z.object({
  athlete_id: z.string().trim().max(40).optional().default('0'),
  api_key: z.string().trim().min(6, 'API Key Intervals.icu tidak valid.').max(200),
});

export async function POST(req: NextRequest) {
  try {
    const member = await requireRole(UserRole.Member);
    const body = await req.json();
    const input = intervalsConnectSchema.parse(body);
    const result = await connectIntervalsIcu(
      member.id,
      input.athlete_id || '0',
      input.api_key
    );
    return jsonOk({
      message: `Berhasil terhubung ke Intervals.icu (${result.athleteName}). Klik Sinkronkan Sekarang untuk menarik aktivitas Garmin Connect / COROS.`,
      ...result,
    });
  } catch (err) {
    return jsonError(err);
  }
}

