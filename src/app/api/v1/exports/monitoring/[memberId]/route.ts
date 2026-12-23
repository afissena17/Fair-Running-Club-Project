import { NextRequest, NextResponse } from 'next/server';
import { assertOwnership, requireAuth } from '@/lib/auth';
import { buildCsv } from '@/lib/csv';
import { jsonError } from '@/lib/errors';
import { parsePositiveIntId } from '@/modules/members/schema';
import { getMemberMonitoring } from '@/modules/monitoring/service';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ memberId: string }> }
) {
  try {
    const actor = await requireAuth();
    const { memberId: rawId } = await context.params;
    const memberId = parsePositiveIntId(rawId, 'ID Member');
    assertOwnership(memberId, actor);

    const from = req.nextUrl.searchParams.get('from') ?? undefined;
    const to = req.nextUrl.searchParams.get('to') ?? undefined;
    const data = await getMemberMonitoring(memberId, from, to);

    const csv = buildCsv(
      ['Tanggal', 'Member', 'Jalur', 'Jenis Latihan', 'Sumber', 'Jarak (km)', 'Durasi (mnt)', 'Pace (mnt/km)', 'Status Flag', 'Alasan Flag'],
      data.activities.map((a) => [
        a.activityDate,
        data.member.name,
        data.member.category || '-',
        a.activityType,
        a.source,
        a.distance ?? '',
        a.duration ?? '',
        a.averagePace ?? '',
        a.reviewFlag,
        a.flagReason ?? '',
      ])
    );

    const safeName = data.member.name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="Rekap-Monitoring-${safeName}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
