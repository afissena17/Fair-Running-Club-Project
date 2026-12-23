import { NextRequest } from 'next/server';
import { ManualReportStatus, UserRole } from '@prisma/client';
import { requireAuth, requireRole } from '@/lib/auth';
import { AppError, jsonError, jsonOk } from '@/lib/errors';
import { manualReportInputSchema, manualReportStatusEnum } from '@/modules/activities/schema';
import { listManualReports, submitManualReport } from '@/modules/activities/service';

export async function GET(req: NextRequest) {
  try {
    const actor = await requireAuth();
    const rawStatus = req.nextUrl.searchParams.get('status');
    let status: ManualReportStatus | undefined;
    if (rawStatus) {
      const parsed = manualReportStatusEnum.safeParse(rawStatus);
      if (!parsed.success) {
        throw new AppError(400, 'INVALID_FILTER', 'Parameter status harus Pending, Approved, atau Rejected.');
      }
      status = parsed.data;
    }

    const reports = await listManualReports(actor, status);
    return jsonOk(reports, { total: reports.length });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const member = await requireRole(UserRole.Member);
    const formData = await req.formData();

    const parsed = manualReportInputSchema.parse({
      activity_date: formData.get('activity_date'),
      activity_type: formData.get('activity_type'),
      distance: formData.get('distance'),
      duration: formData.get('duration'),
      moving_time: formData.get('moving_time'),
      average_pace: formData.get('average_pace'),
      average_heart_rate: formData.get('average_heart_rate'),
      cadence: formData.get('cadence'),
      elevation_gain: formData.get('elevation_gain'),
      calories: formData.get('calories'),
    });

    const entries = formData.getAll('evidence');
    const rawFiles: Array<{ name: string; buffer: Buffer }> = [];
    for (const entry of entries) {
      if (entry instanceof File && entry.size > 0) {
        const arrayBuf = await entry.arrayBuffer();
        rawFiles.push({ name: entry.name, buffer: Buffer.from(arrayBuf) });
      }
    }

    const report = await submitManualReport(member.id, parsed, rawFiles);
    return jsonOk(
      {
        message: 'Laporan latihan manual berhasil dikirim dan berstatus Pending.',
        report,
      },
      undefined,
      201
    );
  } catch (err) {
    return jsonError(err);
  }
}
