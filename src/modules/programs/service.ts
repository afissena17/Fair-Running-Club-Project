import {
  AccountStatus,
  AssignmentStatus,
  Prisma,
  ProgramStatus,
  ScheduleStatus,
  UserRole,
} from '@prisma/client';
import { assertOwnership, type AuthenticatedUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { AppError } from '@/lib/errors';
import {
  computePauseDurationDays,
  computeScheduledDate,
  formatIsoDateUtc,
  isValidAssignmentStatusTransition,
  isValidProgramStatusTransition,
  parseIsoDateUtc,
  shiftDateByDays,
  type CreateProgramInput,
  type CreateTemplateInput,
  type UpdateProgramInput,
  type UpdateScheduleStatusInput,
  type UpdateTemplateInput,
} from './schema';

function decToNum(v: Prisma.Decimal | null | undefined): number | null {
  return v === null || v === undefined ? null : Number(v);
}

function serializeSession<
  T extends {
    id: number;
    dayNumber: number;
    workoutType: string;
    description: string | null;
    targetDistance: Prisma.Decimal | null;
    targetDuration: number | null;
    targetPace: Prisma.Decimal | null;
    notes?: string | null;
  },
>(s: T) {
  return {
    id: s.id,
    dayNumber: s.dayNumber,
    workoutType: s.workoutType,
    description: s.description,
    targetDistance: decToNum(s.targetDistance),
    targetDuration: s.targetDuration,
    targetPace: decToNum(s.targetPace),
    notes: s.notes ?? null,
  };
}

// ============================================================
// Templates (`FR-21`)
// ============================================================

export async function listTemplates() {
  const rows = await prisma.programTemplate.findMany({
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: {
      sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] },
      _count: { select: { programs: true } },
    },
  });

  return rows.map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    isActive: t.isActive,
    programsCount: t._count.programs,
    createdAt: t.createdAt.toISOString(),
    sessions: t.sessions.map(serializeSession),
  }));
}

export async function createTemplate(coachId: number, input: CreateTemplateInput) {
  const created = await prisma.programTemplate.create({
    data: {
      coachId,
      name: input.name,
      description: input.description,
      sessions: {
        create: input.sessions.map((s) => ({
          dayNumber: s.day_number,
          workoutType: s.workout_type,
          description: s.description,
          targetDistance: s.target_distance,
          targetDuration: s.target_duration,
          targetPace: s.target_pace,
        })),
      },
    },
    include: {
      sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] },
    },
  });

  return {
    id: created.id,
    name: created.name,
    description: created.description,
    isActive: created.isActive,
    sessions: created.sessions.map(serializeSession),
  };
}

export async function updateTemplate(templateId: number, input: UpdateTemplateInput) {
  const existing = await prisma.programTemplate.findUnique({ where: { id: templateId } });
  if (!existing) throw new AppError(404, 'NOT_FOUND', 'Template program tidak ditemukan.');

  const updated = await prisma.$transaction(async (tx) => {
    if (input.sessions) {
      await tx.templateSession.deleteMany({ where: { templateId } });
    }
    return tx.programTemplate.update({
      where: { id: templateId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.is_active !== undefined ? { isActive: input.is_active } : {}),
        ...(input.sessions
          ? {
              sessions: {
                create: input.sessions.map((s) => ({
                  dayNumber: s.day_number,
                  workoutType: s.workout_type,
                  description: s.description,
                  targetDistance: s.target_distance,
                  targetDuration: s.target_duration,
                  targetPace: s.target_pace,
                })),
              },
            }
          : {}),
      },
      include: { sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] } },
    });
  });

  return {
    id: updated.id,
    name: updated.name,
    description: updated.description,
    isActive: updated.isActive,
    sessions: updated.sessions.map(serializeSession),
  };
}

// ============================================================
// Training Programs (`FR-20`, `FR-22`, `FR-23`, `FR-27`)
// ============================================================

export async function listPrograms() {
  const rows = await prisma.trainingProgram.findMany({
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: {
      template: { select: { id: true, name: true } },
      sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] },
      _count: { select: { assignments: true } },
    },
  });

  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    goal: p.goal,
    description: p.description,
    status: p.status,
    template: p.template,
    assignmentsCount: p._count.assignments,
    createdAt: p.createdAt.toISOString(),
    sessions: p.sessions.map(serializeSession),
  }));
}

export async function createProgram(coachId: number, input: CreateProgramInput) {
  let sessionsToCreate = input.sessions ?? [];

  if (sessionsToCreate.length === 0 && input.template_id) {
    const tpl = await prisma.programTemplate.findUnique({
      where: { id: input.template_id },
      include: { sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] } },
    });
    if (!tpl) {
      throw new AppError(404, 'TEMPLATE_NOT_FOUND', 'Template program tidak ditemukan.');
    }
    if (tpl.sessions.length === 0) {
      throw new AppError(400, 'EMPTY_TEMPLATE', 'Template belum memiliki sesi latihan.');
    }
    sessionsToCreate = tpl.sessions.map((s) => ({
      day_number: s.dayNumber,
      workout_type: s.workoutType,
      description: s.description,
      target_distance: decToNum(s.targetDistance),
      target_duration: s.targetDuration,
      target_pace: decToNum(s.targetPace),
      notes: null,
    }));
  }

  if (sessionsToCreate.length === 0) {
    throw new AppError(400, 'SESSIONS_REQUIRED', 'Program latihan minimal memiliki 1 sesi (atau pilih template).');
  }

  const created = await prisma.trainingProgram.create({
    data: {
      coachId,
      templateId: input.template_id ?? null,
      name: input.name,
      goal: input.goal,
      description: input.description,
      status: ProgramStatus.Draft,
      sessions: {
        create: sessionsToCreate.map((s) => ({
          dayNumber: s.day_number,
          workoutType: s.workout_type,
          description: s.description,
          targetDistance: s.target_distance,
          targetDuration: s.target_duration,
          targetPace: s.target_pace,
          notes: s.notes,
        })),
      },
    },
    include: {
      sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] },
      template: { select: { id: true, name: true } },
    },
  });

  return {
    id: created.id,
    name: created.name,
    goal: created.goal,
    description: created.description,
    status: created.status,
    template: created.template,
    sessions: created.sessions.map(serializeSession),
  };
}

export async function updateProgram(programId: number, input: UpdateProgramInput) {
  const existing = await prisma.trainingProgram.findUnique({
    where: { id: programId },
    include: { _count: { select: { assignments: true } } },
  });
  if (!existing) throw new AppError(404, 'NOT_FOUND', 'Program latihan tidak ditemukan.');

  if (input.sessions && existing._count.assignments > 0) {
    throw new AppError(
      409,
      'PROGRAM_ALREADY_ASSIGNED',
      'Program yang sudah dibagikan ke Member tidak boleh mengganti daftar sesi secara destruktif. Gunakan fitur Salin Kustom (FR-23).'
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (input.sessions) {
      await tx.trainingSession.deleteMany({ where: { programId } });
    }
    return tx.trainingProgram.update({
      where: { id: programId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.goal !== undefined ? { goal: input.goal } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.sessions
          ? {
              sessions: {
                create: input.sessions.map((s) => ({
                  dayNumber: s.day_number,
                  workoutType: s.workout_type,
                  description: s.description,
                  targetDistance: s.target_distance,
                  targetDuration: s.target_duration,
                  targetPace: s.target_pace,
                  notes: s.notes,
                })),
              },
            }
          : {}),
      },
      include: { sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] } },
    });
  });

  return {
    id: updated.id,
    name: updated.name,
    goal: updated.goal,
    description: updated.description,
    status: updated.status,
    sessions: updated.sessions.map(serializeSession),
  };
}

export async function customizeProgram(programId: number, coachId: number, customName?: string) {
  const source = await prisma.trainingProgram.findUnique({
    where: { id: programId },
    include: { sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] } },
  });
  if (!source) throw new AppError(404, 'NOT_FOUND', 'Program sumber tidak ditemukan.');

  const clone = await prisma.trainingProgram.create({
    data: {
      coachId,
      templateId: source.templateId,
      name: customName?.trim() || `${source.name} (Salinan Kustom)`,
      goal: source.goal,
      description: source.description,
      status: ProgramStatus.Draft,
      sessions: {
        create: source.sessions.map((s) => ({
          dayNumber: s.dayNumber,
          workoutType: s.workoutType,
          description: s.description,
          targetDistance: s.targetDistance,
          targetDuration: s.targetDuration,
          targetPace: s.targetPace,
          notes: s.notes,
        })),
      },
    },
    include: { sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] } },
  });

  return {
    id: clone.id,
    name: clone.name,
    status: clone.status,
    sessions: clone.sessions.map(serializeSession),
  };
}

export async function updateProgramStatus(programId: number, nextStatus: ProgramStatus) {
  const program = await prisma.trainingProgram.findUnique({
    where: { id: programId },
    include: { _count: { select: { sessions: true } } },
  });
  if (!program) throw new AppError(404, 'NOT_FOUND', 'Program latihan tidak ditemukan.');

  if (program.status === nextStatus) return { id: program.id, status: program.status };
  if (!isValidProgramStatusTransition(program.status, nextStatus)) {
    throw new AppError(
      409,
      'INVALID_STATUS_TRANSITION',
      `Transisi status program dari ${program.status} ke ${nextStatus} tidak diizinkan.`
    );
  }
  if (nextStatus === ProgramStatus.Active && program._count.sessions === 0) {
    throw new AppError(400, 'EMPTY_PROGRAM', 'Program tanpa sesi latihan tidak dapat diaktifkan.');
  }

  return prisma.trainingProgram.update({
    where: { id: programId },
    data: { status: nextStatus },
    select: { id: true, name: true, status: true },
  });
}

// ============================================================
// Assignments & Auto-Schedules (`FR-24`–`FR-27`, `FR-31`, `FR-34`, `FR-38`)
// ============================================================

export async function assignProgram(
  programId: number,
  coachId: number,
  memberIds: number[],
  startDateStr: string
) {
  const uniqueMemberIds = [...new Set(memberIds)];
  const startDate = parseIsoDateUtc(startDateStr);

  const program = await prisma.trainingProgram.findUnique({
    where: { id: programId },
    include: { sessions: { orderBy: [{ dayNumber: 'asc' }, { id: 'asc' }] } },
  });
  if (!program) throw new AppError(404, 'NOT_FOUND', 'Program latihan tidak ditemukan.');
  if (program.status === ProgramStatus.Archived) {
    throw new AppError(409, 'PROGRAM_ARCHIVED', 'Program berstatus Archived tidak dapat dibagikan.');
  }
  if (program.sessions.length === 0) {
    throw new AppError(400, 'EMPTY_PROGRAM', 'Program belum memiliki sesi latihan.');
  }

  const validMembers = await prisma.user.findMany({
    where: {
      id: { in: uniqueMemberIds },
      role: UserRole.Member,
      accountStatus: AccountStatus.Active,
    },
    select: { id: true, name: true },
  });

  if (validMembers.length !== uniqueMemberIds.length) {
    throw new AppError(
      400,
      'INVALID_MEMBER',
      'Program hanya dapat dibagikan kepada akun Member berstatus Active.'
    );
  }

  const maxDay = Math.max(...program.sessions.map((s) => s.dayNumber));
  const endDate = computeScheduledDate(startDate, maxDay);

  return prisma.$transaction(async (tx) => {
    const createdAssignments = [];

    for (const member of validMembers) {
      const assignment = await tx.programAssignment.create({
        data: {
          programId: program.id,
          memberId: member.id,
          assignedBy: coachId,
          startDate,
          endDate,
          status: AssignmentStatus.Active,
          schedules: {
            create: program.sessions.map((s) => ({
              sessionId: s.id,
              scheduledDate: computeScheduledDate(startDate, s.dayNumber),
              status: ScheduleStatus.Scheduled,
            })),
          },
        },
        select: {
          id: true,
          memberId: true,
          startDate: true,
          endDate: true,
          status: true,
        },
      });

      await tx.notification.create({
        data: {
          userId: member.id,
          type: 'program_assigned',
          title: 'Program Latihan Baru Ditugaskan',
          message: `Coach membagikan program "${program.name}" mulai tanggal ${startDateStr} (${program.sessions.length} sesi).`,
          relatedEntityType: 'program_assignment',
          relatedEntityId: assignment.id,
        },
      });

      createdAssignments.push({
        id: assignment.id,
        memberId: assignment.memberId,
        memberName: member.name,
        startDate: formatIsoDateUtc(assignment.startDate),
        endDate: assignment.endDate ? formatIsoDateUtc(assignment.endDate) : null,
        status: assignment.status,
      });
    }

    if (program.status === ProgramStatus.Draft) {
      await tx.trainingProgram.update({
        where: { id: program.id },
        data: { status: ProgramStatus.Active },
      });
    }

    return {
      programId: program.id,
      assignments: createdAssignments,
      schedulesCreated: createdAssignments.length * program.sessions.length,
    };
  });
}

export async function listAssignments(
  actor: AuthenticatedUser,
  filters: { memberId?: number; status?: AssignmentStatus }
) {
  const targetMemberId = actor.role === UserRole.Member ? actor.id : filters.memberId;

  const rows = await prisma.programAssignment.findMany({
    where: {
      ...(targetMemberId ? { memberId: targetMemberId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    },
    orderBy: [{ assignedAt: 'desc' }, { id: 'desc' }],
    include: {
      program: { select: { id: true, name: true, goal: true, status: true } },
      member: { select: { id: true, name: true, email: true, profile: { select: { category: true } } } },
      schedules: {
        orderBy: [{ scheduledDate: 'asc' }, { id: 'asc' }],
        select: { id: true, status: true, scheduledDate: true },
      },
    },
  });

  return rows.map((a) => {
    const total = a.schedules.length;
    const completed = a.schedules.filter((s) => s.status === ScheduleStatus.Completed).length;
    return {
      id: a.id,
      status: a.status,
      startDate: formatIsoDateUtc(a.startDate),
      endDate: a.endDate ? formatIsoDateUtc(a.endDate) : null,
      pausedAt: a.pausedAt ? a.pausedAt.toISOString() : null,
      assignedAt: a.assignedAt.toISOString(),
      program: a.program,
      member: a.member,
      progress: { total, completed, percent: total > 0 ? Math.round((completed / total) * 100) : 0 },
    };
  });
}

export async function updateAssignmentStatus(
  assignmentId: number,
  nextStatus: AssignmentStatus,
  shiftSchedule = true
) {
  return prisma.$transaction(async (tx) => {
    const assignment = await tx.programAssignment.findUnique({
      where: { id: assignmentId },
      include: {
        program: { select: { name: true } },
        schedules: { orderBy: [{ scheduledDate: 'asc' }, { id: 'asc' }] },
      },
    });
    if (!assignment) throw new AppError(404, 'NOT_FOUND', 'Assignment program tidak ditemukan.');

    if (assignment.status === nextStatus) {
      return {
        id: assignment.id,
        status: assignment.status,
        shiftedDays: 0,
      };
    }

    if (!isValidAssignmentStatusTransition(assignment.status, nextStatus)) {
      throw new AppError(
        409,
        'INVALID_STATUS_TRANSITION',
        `Transisi status assignment dari ${assignment.status} ke ${nextStatus} tidak diizinkan.`
      );
    }

    const now = new Date();
    let shiftedDays = 0;
    let newPausedAt: Date | null = assignment.pausedAt;
    let newEndDate: Date | null = assignment.endDate;

    // Gate 1 TBD-08: Pause freezes remaining Scheduled sessions; Resume shifts forward by default
    if (assignment.status === AssignmentStatus.Active && nextStatus === AssignmentStatus.Paused) {
      newPausedAt = now;
    } else if (assignment.status === AssignmentStatus.Paused && nextStatus === AssignmentStatus.Active) {
      if (assignment.pausedAt && shiftSchedule) {
        shiftedDays = computePauseDurationDays(assignment.pausedAt, now);
        if (shiftedDays > 0) {
          const remaining = assignment.schedules.filter((s) => s.status === ScheduleStatus.Scheduled);
          for (const sch of remaining) {
            await tx.trainingSchedule.update({
              where: { id: sch.id },
              data: { scheduledDate: shiftDateByDays(sch.scheduledDate, shiftedDays) },
            });
          }
          if (newEndDate) {
            newEndDate = shiftDateByDays(newEndDate, shiftedDays);
          }
        }
      }
      newPausedAt = null;
    } else {
      newPausedAt = null;
    }

    const updated = await tx.programAssignment.update({
      where: { id: assignmentId },
      data: {
        status: nextStatus,
        pausedAt: newPausedAt,
        endDate: newEndDate,
      },
      select: { id: true, status: true, pausedAt: true, endDate: true, memberId: true },
    });

    await tx.notification.create({
      data: {
        userId: updated.memberId,
        type: 'program_status_changed',
        title: 'Perubahan Status Program',
        message:
          shiftedDays > 0
            ? `Program "${assignment.program.name}" dilanjutkan (${nextStatus}) dan jadwal tersisa digeser +${shiftedDays} hari.`
            : `Status program "${assignment.program.name}" berubah menjadi ${nextStatus}.`,
        relatedEntityType: 'program_assignment',
        relatedEntityId: updated.id,
      },
    });

    return {
      id: updated.id,
      status: updated.status,
      endDate: updated.endDate ? formatIsoDateUtc(updated.endDate) : null,
      shiftedDays,
    };
  });
}

export async function listSchedules(
  actor: AuthenticatedUser,
  filters: { assignmentId?: number; from?: string; to?: string }
) {
  const dateFilter: Prisma.DateTimeFilter = {};
  if (filters.from && /^\d{4}-\d{2}-\d{2}$/.test(filters.from)) {
    dateFilter.gte = parseIsoDateUtc(filters.from);
  }
  if (filters.to && /^\d{4}-\d{2}-\d{2}$/.test(filters.to)) {
    dateFilter.lte = parseIsoDateUtc(filters.to);
  }

  const rows = await prisma.trainingSchedule.findMany({
    where: {
      ...(filters.assignmentId ? { assignmentId: filters.assignmentId } : {}),
      ...(Object.keys(dateFilter).length > 0 ? { scheduledDate: dateFilter } : {}),
      ...(actor.role === UserRole.Member ? { assignment: { memberId: actor.id } } : {}),
    },
    orderBy: [{ scheduledDate: 'asc' }, { id: 'asc' }],
    include: {
      assignment: {
        select: {
          id: true,
          status: true,
          memberId: true,
          program: { select: { id: true, name: true } },
        },
      },
      session: true,
    },
  });

  return rows.map((s) => ({
    id: s.id,
    assignmentId: s.assignmentId,
    scheduledDate: formatIsoDateUtc(s.scheduledDate),
    status: s.status,
    notes: s.notes,
    programName: s.assignment.program.name,
    assignmentStatus: s.assignment.status,
    session: serializeSession(s.session),
  }));
}

export async function updateScheduleStatus(
  scheduleId: number,
  actor: AuthenticatedUser,
  input: UpdateScheduleStatusInput
) {
  const schedule = await prisma.trainingSchedule.findUnique({
    where: { id: scheduleId },
    include: { assignment: { select: { memberId: true, status: true } } },
  });
  if (!schedule) throw new AppError(404, 'NOT_FOUND', 'Jadwal sesi tidak ditemukan.');

  assertOwnership(schedule.assignment.memberId, actor);

  const updated = await prisma.trainingSchedule.update({
    where: { id: scheduleId },
    data: {
      status: input.status,
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
    },
    select: { id: true, status: true, scheduledDate: true, notes: true },
  });

  return {
    id: updated.id,
    status: updated.status,
    scheduledDate: formatIsoDateUtc(updated.scheduledDate),
    notes: updated.notes,
  };
}
