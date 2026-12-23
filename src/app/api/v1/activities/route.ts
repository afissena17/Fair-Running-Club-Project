import { NextRequest } from 'next/server';
import { ActivitySource, ReviewFlag } from '@prisma/client';
import { requireAuth } from '@/lib/auth';
import { AppError, jsonError, jsonOk } from '@/lib/errors';
import { activitySourceEnum, reviewFlagEnum } from '@/modules/activities/schema';
import { listActivities } from '@/modules/activities/service';
import { parsePositiveIntId } from '@/modules/members/schema';

export async function GET(req: NextRequest) {
  try {
    const actor = await requireAuth();
    const sp = req.nextUrl.searchParams;

    let memberId: number | undefined;
    const rawMemberId = sp.get('memberId');
    if (rawMemberId) {
      memberId = parsePositiveIntId(rawMemberId, 'ID Member');
    }

    let source: ActivitySource | undefined;
    const rawSource = sp.get('source');
    if (rawSource) {
      const parsed = activitySourceEnum.safeParse(rawSource);
      if (!parsed.success) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter source harus Garmin, COROS, atau Manual.');
      }
      source = parsed.data;
    }

    let flag: ReviewFlag | undefined;
    const rawFlag = sp.get('flag');
    if (rawFlag) {
      const parsed = reviewFlagEnum.safeParse(rawFlag);
      if (!parsed.success) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter flag harus Imported, Flagged, atau ManualApproved.');
      }
      flag = parsed.data;
    }

    const from = sp.get('from') ?? undefined;
    const to = sp.get('to') ?? undefined;

    const activities = await listActivities(actor, { memberId, source, flag, from, to });
    return jsonOk(activities, { total: activities.length });
  } catch (err) {
    return jsonError(err);
  }
}
