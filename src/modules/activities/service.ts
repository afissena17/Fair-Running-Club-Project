import {
  ActivitySource,
  ManualReportStatus,
  Prisma,
  ReviewFlag,
  UserRole,
} from '@prisma/client';
import { assertOwnership, type AuthenticatedUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { AppError } from '@/lib/errors';
import {
  deletePrivateEvidence,
  readPrivateEvidence,
  savePrivateEvidence,
} from '@/lib/file-storage';
import {
  detectDuplicateCandidates,
  type DuplicateCandidate,
  type ManualReportInput,
} from './schema';

function decToNum(v: Prisma.Decimal | null | undefined): number | null {
  return v === null || v === undefined ? null : Number(v);
}

function parseDateValue(raw: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return new Date(`${raw}T00:00:00.000Z`);
  }
  return new Date(raw);
}

export async function submitManualReport(
  userId: number,
  input: ManualReportInput,
  rawFiles: Array<{ name: string; buffer: Buffer }>
) {
  if (!rawFiles || rawFiles.length === 0) {
    throw new AppError(
      400,
      'EVIDENCE_REQUIRED',
      'Laporan latihan manual wajib melampirkan minimal 1 berkas bukti pendukung (JPG/PNG).'
    );
  }
  if (rawFiles.length > 5) {
    throw new AppError(400, 'TOO_MANY_FILES', 'Maksimal 5 berkas bukti per laporan manual.');
  }

  const savedFiles: Array<{
    storageKey: string;
    mimeType: string;
    fileSize: number;
    fileName: string;
  }> = [];

  try {
    // Save validated files to private storage (outside public/)
    for (const f of rawFiles) {
      savedFiles.push(savePrivateEvidence(f.buffer, f.name));
    }

    const activityDate = parseDateValue(input.activity_date);
    const dayStart = new Date(activityDate);
    dayStart.setUTCHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

    // Fetch same-day official activities & non-rejected reports for duplicate warning
    const [existingActivities, existingReports] = await Promise.all([
      prisma.activity.findMany({
        where: { userId, activityDate: { gte: dayStart, lt: dayEnd } },
        select: { id: true, activityDate: true, activityType: true, distance: true, duration: true, source: true },
      }),
      prisma.manualTrainingReport.findMany({
        where: {
          userId,
          status: { in: [ManualReportStatus.Pending, ManualReportStatus.Approved] },
          activityDate: { gte: dayStart, lt: dayEnd },
        },
        select: { id: true, activityDate: true, activityType: true, distance: true, duration: true, status: true },
      }),
    ]);

    const duplicateWarnings: DuplicateCandidate[] = detectDuplicateCandidates(
      {
        activityDate,
        activityType: input.activity_type,
        distance: input.distance,
        duration: input.duration,
      },
      existingActivities.map((a) => ({
        id: a.id,
        activityDate: a.activityDate,
        activityType: a.activityType,
        distance: decToNum(a.distance),
        duration: a.duration,
        source: a.source,
      })),
      existingReports.map((r) => ({
        id: r.id,
        activityDate: r.activityDate,
        activityType: r.activityType,
        distance: decToNum(r.distance),
        duration: r.duration,
        source: 'Manual',
        status: r.status,
      }))
    );

    const report = await prisma.$transaction(async (tx) => {
      return tx.manualTrainingReport.create({
        data: {
          userId,
          activityDate,
          activityType: input.activity_type,
          distance: input.distance,
          duration: input.duration,
          movingTime: input.moving_time,
          averagePace: input.average_pace,
          averageHeartRate: input.average_heart_rate,
          cadence: input.cadence,
          elevationGain: input.elevation_gain,
          calories: input.calories,
          status: ManualReportStatus.Pending,
          duplicateWarningJson:
            duplicateWarnings.length > 0
              ? (duplicateWarnings as unknown as Prisma.InputJsonValue)
              : Prisma.JsonNull,
          evidence: {
            create: savedFiles.map((sf) => ({
              storageKey: sf.storageKey,
              fileName: sf.fileName,
              mimeType: sf.mimeType,
              fileSize: sf.fileSize,
            })),
          },
        },
        include: {
          evidence: {
            select: { id: true, fileName: true, mimeType: true, fileSize: true, uploadedAt: true },
          },
        },
      });
    });

    return serializeReport(report, duplicateWarnings);
  } catch (err) {
    // Cleanup orphaned files if validation or DB write fails
    for (const sf of savedFiles) {
      deletePrivateEvidence(sf.storageKey);
    }
    throw err;
  }
}

function serializeReport<
  T extends {
    id: number;
    userId: number;
    activityDate: Date;
    activityType: string;
    distance: Prisma.Decimal | null;
    duration: number | null;
    movingTime: number | null;
    averagePace: Prisma.Decimal | null;
    averageHeartRate: number | null;
    cadence: number | null;
    elevationGain: Prisma.Decimal | null;
    calories: number | null;
    status: ManualReportStatus;
    duplicateWarningJson: Prisma.JsonValue | null;
    reviewedBy: number | null;
    reviewedAt: Date | null;
    rejectionReason: string | null;
    createdAt: Date;
    user?: { id: number; name: string; email: string; profile?: { category: string } | null };
    reviewer?: { id: number; name: string } | null;
    evidence?: Array<{ id: number; fileName: string; mimeType: string; fileSize: number; uploadedAt: Date }>;
    activity?: { id: number } | null;
  },
>(r: T, overrideWarnings?: DuplicateCandidate[]) {
  const warnings =
    overrideWarnings ??
    (Array.isArray(r.duplicateWarningJson) ? (r.duplicateWarningJson as unknown as DuplicateCandidate[]) : []);

  return {
    id: r.id,
    userId: r.userId,
    activityDate: r.activityDate.toISOString().slice(0, 10),
    activityType: r.activityType,
    distance: decToNum(r.distance),
    duration: r.duration,
    movingTime: r.movingTime,
    averagePace: decToNum(r.averagePace),
    averageHeartRate: r.averageHeartRate,
    cadence: r.cadence,
    elevationGain: decToNum(r.elevationGain),
    calories: r.calories,
    status: r.status,
    duplicateWarnings: warnings,
    reviewedBy: r.reviewedBy,
    reviewedAt: r.reviewedAt?.toISOString() ?? null,
    rejectionReason: r.rejectionReason,
    createdAt: r.createdAt.toISOString(),
    activityId: r.activity?.id ?? null,
    ...(r.user ? { user: r.user } : {}),
    ...(r.reviewer !== undefined ? { reviewer: r.reviewer } : {}),
    ...(r.evidence ? { evidence: r.evidence } : {}),
  };
}

export async function listManualReports(actor: AuthenticatedUser, status?: ManualReportStatus) {
  const rows = await prisma.manualTrainingReport.findMany({
    where: {
      ...(actor.role === UserRole.Member ? { userId: actor.id } : {}),
      ...(status ? { status } : {}),
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: {
      user: {
        select: { id: true, name: true, email: true, profile: { select: { category: true } } },
      },
      reviewer: { select: { id: true, name: true } },
      evidence: {
        select: { id: true, fileName: true, mimeType: true, fileSize: true, uploadedAt: true },
      },
      activity: { select: { id: true } },
    },
  });

  return rows.map((r) => serializeReport(r));
}

export async function getManualReportDetail(reportId: number, actor: AuthenticatedUser) {
  const report = await prisma.manualTrainingReport.findUnique({
    where: { id: reportId },
    include: {
      user: {
        select: { id: true, name: true, email: true, profile: { select: { category: true } } },
      },
      reviewer: { select: { id: true, name: true } },
      evidence: {
        select: { id: true, fileName: true, mimeType: true, fileSize: true, uploadedAt: true },
      },
      activity: { select: { id: true } },
    },
  });

  if (!report) {
    throw new AppError(404, 'NOT_FOUND', 'Laporan latihan manual tidak ditemukan.');
  }
  assertOwnership(report.userId, actor);
  return serializeReport(report);
}

export async function getAuthorizedEvidence(evidenceId: number, actor: AuthenticatedUser) {
  const ev = await prisma.activityEvidence.findUnique({
    where: { id: evidenceId },
    include: {
      report: { select: { userId: true } },
    },
  });
  if (!ev) {
    throw new AppError(404, 'NOT_FOUND', 'Berkas bukti tidak ditemukan.');
  }
  assertOwnership(ev.report.userId, actor);

  const buffer = readPrivateEvidence(ev.storageKey);
  return {
    buffer,
    mimeType: ev.mimeType,
    fileName: ev.fileName,
    fileSize: ev.fileSize,
  };
}

export async function approveManualReport(reportId: number, coachId: number) {
  return prisma.$transaction(async (tx) => {
    const report = await tx.manualTrainingReport.findUnique({
      where: { id: reportId },
      include: { user: { select: { id: true, name: true } } },
    });

    if (!report) {
      throw new AppError(404, 'NOT_FOUND', 'Laporan latihan manual tidak ditemukan.');
    }
    if (report.status !== ManualReportStatus.Pending) {
      throw new AppError(
        409,
        'ALREADY_REVIEWED',
        `Laporan ini sudah berstatus ${report.status} dan tidak dapat disetujui ulang.`
      );
    }

    const now = new Date();

    const updatedReport = await tx.manualTrainingReport.update({
      where: { id: reportId },
      data: {
        status: ManualReportStatus.Approved,
        reviewedBy: coachId,
        reviewedAt: now,
        rejectionReason: null,
      },
    });

    // Atomic creation of official Activity linked via sourceReportId (UNIQUE)
    const activity = await tx.activity.create({
      data: {
        userId: report.userId,
        sourceReportId: report.id,
        source: ActivitySource.Manual,
        activityDate: report.activityDate,
        activityType: report.activityType,
        distance: report.distance,
        duration: report.duration,
        movingTime: report.movingTime,
        averagePace: report.averagePace,
        averageHeartRate: report.averageHeartRate,
        cadence: report.cadence,
        elevationGain: report.elevationGain,
        calories: report.calories,
        reviewFlag: ReviewFlag.ManualApproved,
      },
    });

    await tx.notification.create({
      data: {
        userId: report.userId,
        type: 'manual_report_approved',
        title: 'Laporan Manual Disetujui',
        message: `Laporan ${report.activityType} tanggal ${report.activityDate.toISOString().slice(0, 10)} telah disetujui Coach dan masuk ke Riwayat Aktivitas resmi.`,
        relatedEntityType: 'activity',
        relatedEntityId: activity.id,
      },
    });

    return {
      report: { id: updatedReport.id, status: updatedReport.status, reviewedAt: updatedReport.reviewedAt },
      activityId: activity.id,
    };
  });
}

export async function rejectManualReport(reportId: number, coachId: number, rejectionReason: string) {
  return prisma.$transaction(async (tx) => {
    const report = await tx.manualTrainingReport.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new AppError(404, 'NOT_FOUND', 'Laporan latihan manual tidak ditemukan.');
    }
    if (report.status !== ManualReportStatus.Pending) {
      throw new AppError(
        409,
        'ALREADY_REVIEWED',
        `Laporan ini sudah berstatus ${report.status} dan tidak dapat diproses ulang.`
      );
    }

    const now = new Date();

    const updatedReport = await tx.manualTrainingReport.update({
      where: { id: reportId },
      data: {
        status: ManualReportStatus.Rejected,
        reviewedBy: coachId,
        reviewedAt: now,
        rejectionReason,
      },
    });

    await tx.notification.create({
      data: {
        userId: report.userId,
        type: 'manual_report_rejected',
        title: 'Laporan Manual Ditolak',
        message: `Laporan ${report.activityType} tanggal ${report.activityDate.toISOString().slice(0, 10)} ditolak oleh Coach. Alasan: ${rejectionReason}`,
        relatedEntityType: 'manual_report',
        relatedEntityId: report.id,
      },
    });

    return {
      report: {
        id: updatedReport.id,
        status: updatedReport.status,
        reviewedAt: updatedReport.reviewedAt,
        rejectionReason: updatedReport.rejectionReason,
      },
    };
  });
}

function serializeActivity<
  T extends {
    id: number;
    userId: number;
    connectionId: number | null;
    sourceReportId: number | null;
    source: ActivitySource;
    externalActivityId: string | null;
    activityDate: Date;
    activityType: string;
    distance: Prisma.Decimal | null;
    duration: number | null;
    movingTime: number | null;
    averagePace: Prisma.Decimal | null;
    averageHeartRate: number | null;
    cadence: number | null;
    elevationGain: Prisma.Decimal | null;
    calories: number | null;
    reviewFlag: ReviewFlag;
    flagReason: string | null;
    flaggedBy: number | null;
    flaggedAt: Date | null;
    createdAt: Date;
    user?: { id: number; name: string; email: string; profile?: { category: string } | null };
    flagger?: { id: number; name: string } | null;
  },
>(a: T) {
  return {
    id: a.id,
    userId: a.userId,
    sourceReportId: a.sourceReportId,
    source: a.source,
    externalActivityId: a.externalActivityId,
    activityDate: a.activityDate.toISOString().slice(0, 10),
    activityType: a.activityType,
    distance: decToNum(a.distance),
    duration: a.duration,
    movingTime: a.movingTime,
    averagePace: decToNum(a.averagePace),
    averageHeartRate: a.averageHeartRate,
    cadence: a.cadence,
    elevationGain: decToNum(a.elevationGain),
    calories: a.calories,
    reviewFlag: a.reviewFlag,
    flagReason: a.flagReason,
    flaggedBy: a.flaggedBy,
    flaggedAt: a.flaggedAt?.toISOString() ?? null,
    createdAt: a.createdAt.toISOString(),
    ...(a.user ? { user: a.user } : {}),
    ...(a.flagger !== undefined ? { flagger: a.flagger } : {}),
  };
}

export async function listActivities(
  actor: AuthenticatedUser,
  filters: {
    memberId?: number;
    source?: ActivitySource;
    flag?: ReviewFlag;
    from?: string;
    to?: string;
  }
) {
  const dateFilter: Prisma.DateTimeFilter = {};
  if (filters.from && /^\d{4}-\d{2}-\d{2}$/.test(filters.from)) {
    dateFilter.gte = new Date(`${filters.from}T00:00:00.000Z`);
  }
  if (filters.to && /^\d{4}-\d{2}-\d{2}$/.test(filters.to)) {
    const end = new Date(`${filters.to}T00:00:00.000Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    dateFilter.lt = end;
  }

  // Strict Member scoping (anti-IDOR BR-06)
  const targetUserId = actor.role === UserRole.Member ? actor.id : filters.memberId;

  const rows = await prisma.activity.findMany({
    where: {
      ...(targetUserId ? { userId: targetUserId } : {}),
      ...(filters.source ? { source: filters.source } : {}),
      ...(filters.flag ? { reviewFlag: filters.flag } : {}),
      ...(Object.keys(dateFilter).length > 0 ? { activityDate: dateFilter } : {}),
    },
    orderBy: [{ activityDate: 'desc' }, { id: 'desc' }],
    include: {
      user: {
        select: { id: true, name: true, email: true, profile: { select: { category: true } } },
      },
      flagger: { select: { id: true, name: true } },
    },
  });

  return rows.map((a) => serializeActivity(a));
}

export async function getActivityDetail(activityId: number, actor: AuthenticatedUser) {
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: {
      user: {
        select: { id: true, name: true, email: true, profile: { select: { category: true } } },
      },
      flagger: { select: { id: true, name: true } },
    },
  });

  if (!activity) {
    throw new AppError(404, 'NOT_FOUND', 'Aktivitas tidak ditemukan.');
  }
  assertOwnership(activity.userId, actor);
  return serializeActivity(activity);
}

export async function flagActivity(activityId: number, coachId: number, flagReason: string) {
  const existing = await prisma.activity.findUnique({ where: { id: activityId } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Aktivitas tidak ditemukan.');
  }

  // Non-destructive flagging (BR-09: never deletes Activity record)
  const updated = await prisma.activity.update({
    where: { id: activityId },
    data: {
      reviewFlag: ReviewFlag.Flagged,
      flagReason,
      flaggedBy: coachId,
      flaggedAt: new Date(),
    },
    include: {
      user: {
        select: { id: true, name: true, email: true, profile: { select: { category: true } } },
      },
      flagger: { select: { id: true, name: true } },
    },
  });

  return serializeActivity(updated);
}
