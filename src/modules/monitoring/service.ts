import {
  AccountStatus,
  AssignmentStatus,
  ManualReportStatus,
  MemberCategory,
  PaymentStatus,
  Prisma,
  ProgramStatus,
  RegistrationStatus,
  UserRole,
} from '@prisma/client';
import type { AuthenticatedUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { computeProgressMetrics, computeWeeklyTrends, type CreateEvaluationInput } from './schema';

function decToNum(v: Prisma.Decimal | null | undefined): number | null {
  return v === null || v === undefined ? null : Number(v);
}

export async function getCoachDashboardSummary() {
  const [
    activeMembers,
    activeAtlet,
    activePrivateRunners,
    activeCasis,
    pendingAtletRegistrations,
    paidTransactionsCount,
    pendingReports,
    activePrograms,
    recentPendingRegs,
    recentPendingReports,
    recentActivities,
  ] = await Promise.all([
    prisma.user.count({ where: { role: UserRole.Member, accountStatus: AccountStatus.Active } }),
    prisma.user.count({
      where: {
        role: UserRole.Member,
        accountStatus: AccountStatus.Active,
        profile: { is: { category: MemberCategory.Atlet } },
      },
    }),
    prisma.user.count({
      where: {
        role: UserRole.Member,
        accountStatus: AccountStatus.Active,
        profile: { is: { category: MemberCategory.PrivateRunners } },
      },
    }),
    prisma.user.count({
      where: {
        role: UserRole.Member,
        accountStatus: AccountStatus.Active,
        profile: { is: { category: MemberCategory.Casis } },
      },
    }),
    prisma.registration.count({
      where: { status: RegistrationStatus.Pending, requestedCategory: MemberCategory.Atlet },
    }),
    prisma.paymentTransaction.count({ where: { status: PaymentStatus.Paid } }),
    prisma.manualTrainingReport.count({ where: { status: ManualReportStatus.Pending } }),
    prisma.trainingProgram.count({ where: { status: ProgramStatus.Active } }),
    prisma.registration.findMany({
      where: { status: RegistrationStatus.Pending, requestedCategory: MemberCategory.Atlet },
      orderBy: { submittedAt: 'desc' },
      take: 5,
      select: { id: true, submittedAt: true, user: { select: { name: true, email: true } } },
    }),
    prisma.manualTrainingReport.findMany({
      where: { status: ManualReportStatus.Pending },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        activityDate: true,
        activityType: true,
        distance: true,
        duplicateWarningJson: true,
        user: { select: { name: true } },
      },
    }),
    prisma.activity.findMany({
      orderBy: [{ activityDate: 'desc' }, { id: 'desc' }],
      take: 6,
      select: {
        id: true,
        activityDate: true,
        activityType: true,
        source: true,
        distance: true,
        reviewFlag: true,
        user: { select: { name: true } },
      },
    }),
  ]);

  return {
    counts: {
      activeMembers,
      activeAtlet,
      activePrivateRunners,
      activeCasis,
      pendingAtletRegistrations,
      paidTransactionsCount,
      pendingReports,
      activePrograms,
    },
    recentPendingRegs: recentPendingRegs.map((r) => ({
      id: r.id,
      name: r.user.name,
      email: r.user.email,
      submittedAt: r.submittedAt.toISOString().slice(0, 10),
    })),
    recentPendingReports: recentPendingReports.map((r) => ({
      id: r.id,
      memberName: r.user.name,
      activityDate: r.activityDate.toISOString().slice(0, 10),
      activityType: r.activityType,
      distance: decToNum(r.distance),
      hasDuplicateWarning: Array.isArray(r.duplicateWarningJson) && r.duplicateWarningJson.length > 0,
    })),
    recentActivities: recentActivities.map((a) => ({
      id: a.id,
      memberName: a.user.name,
      activityDate: a.activityDate.toISOString().slice(0, 10),
      activityType: a.activityType,
      source: a.source,
      distance: decToNum(a.distance),
      reviewFlag: a.reviewFlag,
    })),
  };
}

export async function getMemberDashboardSummary(userId: number) {
  const [
    profile,
    activeAssignments,
    activityCount,
    unreadNotifications,
    connection,
    upcomingSchedules,
    recentActivities,
    trendActivities,
    recentEvaluations,
  ] = await Promise.all([
    prisma.memberProfile.findUnique({
      where: { userId },
      select: {
        category: true,
        packageExpiresAt: true,
        package: {
          select: { name: true, priceIdr: true, billingType: true, trainingMode: true },
        },
      },
    }),
    prisma.programAssignment.count({ where: { memberId: userId, status: AssignmentStatus.Active } }),
    prisma.activity.count({ where: { userId } }),
    prisma.notification.count({ where: { userId, isRead: false } }),
    prisma.sportwatchConnection.findFirst({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: { provider: true, status: true, isSimulation: true, lastSyncAt: true },
    }),
    prisma.trainingSchedule.findMany({
      where: { assignment: { memberId: userId }, status: 'Scheduled' },
      orderBy: [{ scheduledDate: 'asc' }, { id: 'asc' }],
      take: 5,
      include: {
        assignment: { select: { program: { select: { name: true } } } },
        session: { select: { workoutType: true, targetDistance: true, targetDuration: true } },
      },
    }),
    prisma.activity.findMany({
      where: { userId },
      orderBy: [{ activityDate: 'desc' }, { id: 'desc' }],
      take: 5,
      select: {
        id: true,
        activityDate: true,
        activityType: true,
        source: true,
        distance: true,
        reviewFlag: true,
      },
    }),
    prisma.activity.findMany({
      where: {
        userId,
        activityDate: { gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
      },
      select: { activityDate: true, distance: true, duration: true },
    }),
    prisma.programEvaluation.findMany({
      where: { memberId: userId },
      orderBy: [{ evaluationDate: 'desc' }, { id: 'desc' }],
      take: 3,
      include: { coach: { select: { name: true } }, program: { select: { name: true } } },
    }),
  ]);

  const expiresAt = profile?.packageExpiresAt ?? null;
  const daysRemaining = expiresAt
    ? Math.ceil((expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000))
    : null;

  return {
    activePackage: profile?.package ?? null,
    packageExpiresAt: expiresAt?.toISOString() ?? null,
    daysRemaining,
    weeklyTrends: computeWeeklyTrends(
      trendActivities.map((a) => ({
        activityDate: a.activityDate,
        distance: decToNum(a.distance),
        duration: a.duration,
      })),
      8
    ),
    counts: {
      activeAssignments,
      activityCount,
      unreadNotifications,
    },
    connection: connection
      ? {
          provider: connection.provider,
          status: connection.status,
          isSimulation: connection.isSimulation,
          lastSyncAt: connection.lastSyncAt?.toISOString() ?? null,
        }
      : null,
    upcomingSchedules: upcomingSchedules.map((s) => ({
      id: s.id,
      scheduledDate: s.scheduledDate.toISOString().slice(0, 10),
      programName: s.assignment.program.name,
      workoutType: s.session.workoutType,
      targetDistance: decToNum(s.session.targetDistance),
      targetDuration: s.session.targetDuration,
    })),
    recentActivities: recentActivities.map((a) => ({
      id: a.id,
      activityDate: a.activityDate.toISOString().slice(0, 10),
      activityType: a.activityType,
      source: a.source,
      distance: decToNum(a.distance),
      reviewFlag: a.reviewFlag,
    })),
    recentEvaluations: recentEvaluations.map((e) => ({
      id: e.id,
      evaluationDate: e.evaluationDate.toISOString().slice(0, 10),
      summary: e.summary,
      notes: e.notes,
      coachName: e.coach.name,
      programName: e.program?.name ?? null,
    })),
  };
}

export async function getMemberMonitoring(memberId: number, from?: string, to?: string) {
  const member = await prisma.user.findUnique({
    where: { id: memberId },
    select: {
      id: true,
      name: true,
      email: true,
      accountStatus: true,
      profile: {
        select: {
          category: true,
          package: { select: { name: true, priceIdr: true, billingType: true } },
        },
      },
    },
  });
  if (!member) throw new AppError(404, 'NOT_FOUND', 'Member tidak ditemukan.');

  const dateFilter: Prisma.DateTimeFilter = {};
  if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
    dateFilter.gte = new Date(`${from}T00:00:00.000Z`);
  }
  if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    const end = new Date(`${to}T00:00:00.000Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    dateFilter.lt = end;
  }

  const [activities, schedules, assignments, evaluations] = await Promise.all([
    prisma.activity.findMany({
      where: {
        userId: memberId,
        ...(Object.keys(dateFilter).length > 0 ? { activityDate: dateFilter } : {}),
      },
      orderBy: [{ activityDate: 'desc' }, { id: 'desc' }],
    }),
    prisma.trainingSchedule.findMany({
      where: {
        assignment: { memberId },
        ...(Object.keys(dateFilter).length > 0 ? { scheduledDate: dateFilter } : {}),
      },
      select: { id: true, status: true, scheduledDate: true },
    }),
    prisma.programAssignment.findMany({
      where: { memberId },
      orderBy: [{ assignedAt: 'desc' }, { id: 'desc' }],
      include: { program: { select: { id: true, name: true, status: true } } },
    }),
    prisma.programEvaluation.findMany({
      where: { memberId },
      orderBy: [{ evaluationDate: 'desc' }, { id: 'desc' }],
      include: { coach: { select: { name: true } }, program: { select: { name: true } } },
    }),
  ]);

  const metrics = computeProgressMetrics(
    activities.map((a) => ({
      distance: decToNum(a.distance),
      duration: a.duration,
      reviewFlag: a.reviewFlag,
    })),
    schedules.map((s) => ({ status: s.status }))
  );

  const weeklyTrends = computeWeeklyTrends(
    activities.map((a) => ({
      activityDate: a.activityDate,
      distance: decToNum(a.distance),
      duration: a.duration,
    })),
    8
  );

  return {
    member: {
      id: member.id,
      name: member.name,
      email: member.email,
      accountStatus: member.accountStatus,
      category: member.profile?.category ?? null,
      package: member.profile?.package ?? null,
    },
    metrics,
    weeklyTrends,
    activities: activities.map((a) => ({
      id: a.id,
      activityDate: a.activityDate.toISOString().slice(0, 10),
      activityType: a.activityType,
      source: a.source,
      distance: decToNum(a.distance),
      duration: a.duration,
      averagePace: decToNum(a.averagePace),
      reviewFlag: a.reviewFlag,
      flagReason: a.flagReason,
    })),
    assignments: assignments.map((a) => ({
      id: a.id,
      status: a.status,
      startDate: a.startDate.toISOString().slice(0, 10),
      endDate: a.endDate ? a.endDate.toISOString().slice(0, 10) : null,
      programId: a.program.id,
      programName: a.program.name,
    })),
    evaluations: evaluations.map((e) => ({
      id: e.id,
      evaluationDate: e.evaluationDate.toISOString().slice(0, 10),
      summary: e.summary,
      notes: e.notes,
      coachName: e.coach.name,
      programName: e.program?.name ?? null,
    })),
  };
}

export async function listEvaluations(actor: AuthenticatedUser, memberId?: number) {
  const targetMemberId = actor.role === UserRole.Member ? actor.id : memberId;
  const rows = await prisma.programEvaluation.findMany({
    where: targetMemberId ? { memberId: targetMemberId } : undefined,
    orderBy: [{ evaluationDate: 'desc' }, { id: 'desc' }],
    include: {
      member: { select: { id: true, name: true, email: true } },
      coach: { select: { id: true, name: true } },
      program: { select: { id: true, name: true } },
    },
  });

  return rows.map((e) => ({
    id: e.id,
    evaluationDate: e.evaluationDate.toISOString().slice(0, 10),
    summary: e.summary,
    notes: e.notes,
    member: e.member,
    coach: e.coach,
    program: e.program,
  }));
}

export async function createEvaluation(coachId: number, input: CreateEvaluationInput) {
  const member = await prisma.user.findUnique({
    where: { id: input.member_id },
    select: { id: true, role: true, name: true },
  });
  if (!member || member.role !== UserRole.Member) {
    throw new AppError(404, 'NOT_FOUND', 'Akun Member tidak ditemukan.');
  }

  const evalDateStr = input.evaluation_date || new Date().toISOString().slice(0, 10);
  const evaluationDate = new Date(`${evalDateStr}T00:00:00.000Z`);

  return prisma.$transaction(async (tx) => {
    const created = await tx.programEvaluation.create({
      data: {
        memberId: input.member_id,
        coachId,
        programId: input.program_id,
        evaluationDate,
        summary: input.summary,
        notes: input.notes,
      },
      include: {
        coach: { select: { name: true } },
        program: { select: { name: true } },
      },
    });

    await tx.notification.create({
      data: {
        userId: input.member_id,
        type: 'evaluation_added',
        title: 'Catatan Evaluasi Baru dari Coach',
        message: `${input.summary} (${evalDateStr})`,
        relatedEntityType: 'evaluation',
        relatedEntityId: created.id,
      },
    });

    return {
      id: created.id,
      evaluationDate: created.evaluationDate.toISOString().slice(0, 10),
      summary: created.summary,
      notes: created.notes,
      coachName: created.coach.name,
      programName: created.program?.name ?? null,
    };
  });
}
