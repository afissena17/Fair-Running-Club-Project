import { AccountStatus, MemberCategory, RegistrationStatus, UserRole } from '@prisma/client';
import { prisma } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { notifyAtletSelectionOutbound } from '@/modules/notifications/outbound';
import type { UpdateMyProfileInput } from './schema';

export async function listRegistrations(
  status?: RegistrationStatus,
  requestedCategory?: MemberCategory
) {
  return prisma.registration.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(requestedCategory ? { requestedCategory } : {}),
    },
    orderBy: [{ submittedAt: 'desc' }, { id: 'desc' }],
    select: {
      id: true,
      requestedCategory: true,
      submittedAt: true,
      status: true,
      reviewedAt: true,
      rejectionReason: true,
      package: {
        select: {
          code: true,
          name: true,
          priceIdr: true,
          billingType: true,
        },
      },
      payments: {
        orderBy: { id: 'desc' },
        take: 1,
        select: {
          orderId: true,
          status: true,
          grossAmount: true,
          paidAt: true,
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          accountStatus: true,
          profile: {
            select: {
              phone: true,
              category: true,
            },
          },
        },
      },
      reviewer: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

export async function approveRegistration(regId: number, coachId: number) {
  const res = await prisma.$transaction(async (tx) => {
    const reg = await tx.registration.findUnique({
      where: { id: regId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            profile: { select: { phone: true } },
          },
        },
      },
    });

    if (!reg) {
      throw new AppError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');
    }
    if (reg.status !== RegistrationStatus.Pending) {
      throw new AppError(
        409,
        'ALREADY_REVIEWED',
        `Pendaftaran ini sudah berstatus ${reg.status} dan tidak dapat diproses ulang.`
      );
    }

    // Hanya jalur Atlet yang diseleksi manual oleh Coach; Private Runners & Casis aktif otomatis via Midtrans
    if (reg.requestedCategory !== MemberCategory.Atlet) {
      throw new AppError(
        409,
        'PAID_PATH_AUTO_ACTIVATED',
        'Pendaftaran Private Runners dan Casis diaktifkan otomatis setelah pembayaran Midtrans berhasil, bukan persetujuan manual Coach.'
      );
    }

    const now = new Date();

    const updatedReg = await tx.registration.update({
      where: { id: regId },
      data: {
        status: RegistrationStatus.Approved,
        reviewedBy: coachId,
        reviewedAt: now,
        rejectionReason: null,
      },
      select: {
        id: true,
        requestedCategory: true,
        status: true,
        reviewedAt: true,
        userId: true,
      },
    });

    await tx.user.update({
      where: { id: reg.userId },
      data: { accountStatus: AccountStatus.Active },
    });

    const profile = await tx.memberProfile.upsert({
      where: { userId: reg.userId },
      create: {
        userId: reg.userId,
        category: MemberCategory.Atlet,
        packageId: null,
        categoryAssignedBy: coachId,
        categoryAssignedAt: now,
      },
      update: {
        category: MemberCategory.Atlet,
        packageId: null,
        categoryAssignedBy: coachId,
        categoryAssignedAt: now,
      },
      select: {
        category: true,
        categoryAssignedAt: true,
      },
    });

    await tx.notification.create({
      data: {
        userId: reg.userId,
        type: 'registration_approved',
        title: 'Seleksi Atlet Diterima',
        message:
          'Selamat bergabung di Fair Running Club! Pengajuan jalur Atlet Anda telah diterima oleh Coach dan akun Anda sudah aktif.',
        relatedEntityType: 'registration',
        relatedEntityId: regId,
      },
    });

    return {
      phone: reg.user.profile?.phone ?? null,
      registration: updatedReg,
      user: {
        id: reg.user.id,
        name: reg.user.name,
        email: reg.user.email,
        accountStatus: AccountStatus.Active,
        category: profile.category,
      },
    };
  });

  await notifyAtletSelectionOutbound({
    userId: res.user.id,
    name: res.user.name,
    email: res.user.email,
    phone: res.phone,
    approved: true,
  }).catch(() => undefined);

  return { registration: res.registration, user: res.user };
}

export async function rejectRegistration(regId: number, coachId: number, rejectionReason: string) {
  const res = await prisma.$transaction(async (tx) => {
    const reg = await tx.registration.findUnique({
      where: { id: regId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: { select: { phone: true } },
          },
        },
      },
    });

    if (!reg) {
      throw new AppError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');
    }
    if (reg.status !== RegistrationStatus.Pending) {
      throw new AppError(
        409,
        'ALREADY_REVIEWED',
        `Pendaftaran ini sudah berstatus ${reg.status} dan tidak dapat diproses ulang.`
      );
    }
    if (reg.requestedCategory !== MemberCategory.Atlet) {
      throw new AppError(
        409,
        'PAID_PATH_AUTO_ACTIVATED',
        'Penolakan seleksi Coach hanya berlaku untuk pendaftar jalur Atlet.'
      );
    }

    const now = new Date();

    const updatedReg = await tx.registration.update({
      where: { id: regId },
      data: {
        status: RegistrationStatus.Rejected,
        reviewedBy: coachId,
        reviewedAt: now,
        rejectionReason,
      },
      select: {
        id: true,
        requestedCategory: true,
        status: true,
        reviewedAt: true,
        rejectionReason: true,
        userId: true,
      },
    });

    await tx.user.update({
      where: { id: reg.userId },
      data: { accountStatus: AccountStatus.Rejected },
    });

    await tx.notification.create({
      data: {
        userId: reg.userId,
        type: 'registration_rejected',
        title: 'Seleksi Atlet Ditolak',
        message: `Pengajuan jalur Atlet Anda ditolak oleh Coach. Alasan: ${rejectionReason}`,
        relatedEntityType: 'registration',
        relatedEntityId: regId,
      },
    });

    return {
      phone: reg.user.profile?.phone ?? null,
      registration: updatedReg,
      user: {
        id: reg.user.id,
        name: reg.user.name,
        email: reg.user.email,
        accountStatus: AccountStatus.Rejected,
      },
    };
  });

  await notifyAtletSelectionOutbound({
    userId: res.user.id,
    name: res.user.name,
    email: res.user.email,
    phone: res.phone,
    approved: false,
    reason: rejectionReason,
  }).catch(() => undefined);

  return { registration: res.registration, user: res.user };
}

export async function getMyProfile(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      createdAt: true,
      profile: {
        select: {
          category: true,
          packageExpiresAt: true,
          phone: true,
          birthDate: true,
          gender: true,
          address: true,
          categoryAssignedAt: true,
          package: {
            select: {
              code: true,
              name: true,
              priceIdr: true,
              billingType: true,
              trainingMode: true,
              frequencyNote: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'Akun pengguna tidak ditemukan.');
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
    category: user.profile?.category ?? null,
    packageExpiresAt: user.profile?.packageExpiresAt?.toISOString() ?? null,
    package: user.profile?.package ?? null,
    phone: user.profile?.phone ?? null,
    birthDate: user.profile?.birthDate ? user.profile.birthDate.toISOString().slice(0, 10) : null,
    gender: user.profile?.gender ?? null,
    address: user.profile?.address ?? null,
    categoryAssignedAt: user.profile?.categoryAssignedAt ?? null,
  };
}

export async function updateMyProfile(userId: number, input: UpdateMyProfileInput) {
  await prisma.$transaction(async (tx) => {
    if (input.name !== undefined) {
      await tx.user.update({
        where: { id: userId },
        data: { name: input.name },
      });
    }

    const birthDateValue =
      input.birth_date === undefined
        ? undefined
        : input.birth_date === null || input.birth_date === ''
          ? null
          : new Date(`${input.birth_date}T00:00:00.000Z`);

    const genderValue =
      input.gender === undefined ? undefined : input.gender === '' ? null : input.gender;

    await tx.memberProfile.upsert({
      where: { userId },
      create: {
        userId,
        phone: input.phone ?? null,
        birthDate: birthDateValue ?? null,
        gender: genderValue ?? null,
        address: input.address ?? null,
      },
      update: {
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(birthDateValue !== undefined ? { birthDate: birthDateValue } : {}),
        ...(genderValue !== undefined ? { gender: genderValue } : {}),
        ...(input.address !== undefined ? { address: input.address } : {}),
      },
    });
  });

  return getMyProfile(userId);
}

export async function listMembers(params: {
  category?: MemberCategory;
  status?: AccountStatus;
  q?: string;
}) {
  const search = params.q?.trim();
  const users = await prisma.user.findMany({
    where: {
      role: UserRole.Member,
      accountStatus: params.status
        ? params.status
        : { in: [AccountStatus.Active, AccountStatus.Inactive] },
      ...(params.category ? { profile: { is: { category: params.category } } } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      name: true,
      email: true,
      accountStatus: true,
      createdAt: true,
      profile: {
        select: {
          category: true,
          packageExpiresAt: true,
          phone: true,
          gender: true,
          categoryAssignedAt: true,
          package: {
            select: {
              code: true,
              name: true,
              priceIdr: true,
              billingType: true,
            },
          },
        },
      },
      payments: {
        orderBy: { id: 'desc' },
        take: 1,
        select: { status: true, orderId: true },
      },
    },
  });

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    accountStatus: u.accountStatus,
    createdAt: u.createdAt,
    category: u.profile?.category ?? MemberCategory.PrivateRunners,
    packageExpiresAt: u.profile?.packageExpiresAt?.toISOString() ?? null,
    package: u.profile?.package ?? null,
    latestPaymentStatus: u.payments[0]?.status ?? null,
    phone: u.profile?.phone ?? null,
    gender: u.profile?.gender ?? null,
    categoryAssignedAt: u.profile?.categoryAssignedAt ?? null,
  }));
}

export async function updateMemberCategory(
  memberId: number,
  coachId: number,
  category: MemberCategory
) {
  const user = await prisma.user.findUnique({
    where: { id: memberId },
    select: { id: true, name: true, email: true, role: true, accountStatus: true },
  });
  if (!user || user.role !== UserRole.Member) {
    throw new AppError(404, 'NOT_FOUND', 'Akun Member tidak ditemukan.');
  }

  const profile = await prisma.memberProfile.upsert({
    where: { userId: memberId },
    create: {
      userId: memberId,
      category,
      categoryAssignedBy: coachId,
      categoryAssignedAt: new Date(),
    },
    update: {
      category,
      ...(category === MemberCategory.Atlet ? { packageId: null } : {}),
      categoryAssignedBy: coachId,
      categoryAssignedAt: new Date(),
    },
    select: {
      category: true,
      categoryAssignedAt: true,
    },
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    accountStatus: user.accountStatus,
    category: profile.category,
    categoryAssignedAt: profile.categoryAssignedAt,
  };
}

export async function updateMemberStatus(memberId: number, status: 'Active' | 'Inactive') {
  const user = await prisma.user.findUnique({
    where: { id: memberId },
    select: { id: true, name: true, email: true, role: true, accountStatus: true },
  });
  if (!user || user.role !== UserRole.Member) {
    throw new AppError(404, 'NOT_FOUND', 'Akun Member tidak ditemukan.');
  }
  if (user.accountStatus === AccountStatus.Pending || user.accountStatus === AccountStatus.Rejected) {
    throw new AppError(
      409,
      'INVALID_STATUS_TRANSITION',
      `Akun berstatus ${user.accountStatus} harus diproses melalui Seleksi Atlet atau pelunasan Midtrans terlebih dahulu.`
    );
  }

  const updated = await prisma.user.update({
    where: { id: memberId },
    data: { accountStatus: status },
    select: {
      id: true,
      name: true,
      email: true,
      accountStatus: true,
      profile: { select: { category: true } },
    },
  });

  return {
    id: updated.id,
    name: updated.name,
    email: updated.email,
    accountStatus: updated.accountStatus,
    category: updated.profile?.category ?? MemberCategory.PrivateRunners,
  };
}
