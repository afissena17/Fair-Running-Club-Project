import {
  PrismaClient,
  UserRole,
  AccountStatus,
  MemberCategory,
  PackageBillingType,
  PaymentStatus,
  RegistrationStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const OFFICIAL_PACKAGES = [
  {
    code: 'PR_ONLINE',
    category: MemberCategory.PrivateRunners,
    name: 'Paket Online',
    priceIdr: 500000,
    billingType: PackageBillingType.Monthly,
    trainingMode: 'Online (jarak jauh)',
    frequencyNote: 'Latihan 4-6 kali per minggu',
  },
  {
    code: 'PR_DASAR',
    category: MemberCategory.PrivateRunners,
    name: 'Paket Dasar',
    priceIdr: 800000,
    billingType: PackageBillingType.Monthly,
    trainingMode: 'Offline, tanpa strength training',
    frequencyNote: 'Latihan 4-6 kali per minggu',
  },
  {
    code: 'PR_LENGKAP',
    category: MemberCategory.PrivateRunners,
    name: 'Paket Lengkap',
    priceIdr: 1200000,
    billingType: PackageBillingType.Monthly,
    trainingMode: 'Offline, dengan strength training',
    frequencyNote: 'Latihan 4-6 kali per minggu',
  },
  {
    code: 'CASIS_BULANAN',
    category: MemberCategory.Casis,
    name: 'Biaya Bulanan Casis',
    priceIdr: 850000,
    billingType: PackageBillingType.Monthly,
    trainingMode: 'Offline (fokus Samapta A dan B, tidak termasuk renang)',
    frequencyNote: 'Persiapan tes kedinasan, TNI, Polri, dll.',
  },
  {
    code: 'CASIS_SAMPAI_TEST',
    category: MemberCategory.Casis,
    name: 'Biaya Sampai Test Casis',
    priceIdr: 3000000,
    billingType: PackageBillingType.UntilTest,
    trainingMode: 'Offline (fokus Samapta A dan B, tidak termasuk renang)',
    frequencyNote: 'Persiapan tes kedinasan, TNI, Polri, dll.',
  },
];

async function main() {
  const coachPass = await bcrypt.hash('Coach1234!', 10);
  const memberPass = await bcrypt.hash('Member1234!', 10);

  // 0. Seed 5 Paket Resmi Fair Running Club
  const pkgMap = new Map<string, { id: number; priceIdr: number }>();
  for (const pkg of OFFICIAL_PACKAGES) {
    const row = await prisma.membershipPackage.upsert({
      where: { code: pkg.code },
      update: {
        category: pkg.category,
        name: pkg.name,
        priceIdr: pkg.priceIdr,
        billingType: pkg.billingType,
        trainingMode: pkg.trainingMode,
        frequencyNote: pkg.frequencyNote,
        isActive: true,
      },
      create: pkg,
    });
    pkgMap.set(pkg.code, { id: row.id, priceIdr: row.priceIdr });
  }

  // 1. Akun Coach
  const coach = await prisma.user.upsert({
    where: { email: 'coach@fairrunningclub.local' },
    update: {},
    create: {
      name: 'Coach Fair Running Club',
      email: 'coach@fairrunningclub.local',
      passwordHash: coachPass,
      role: UserRole.Coach,
      accountStatus: AccountStatus.Active,
    },
  });

  // 2. Member Aktif: Jalur Atlet (Seleksi Coach, tanpa paket berbayar)
  const atlet = await prisma.user.upsert({
    where: { email: 'atlet@fairrunningclub.local' },
    update: {},
    create: {
      name: 'Andi Pratama',
      email: 'atlet@fairrunningclub.local',
      passwordHash: memberPass,
      role: UserRole.Member,
      accountStatus: AccountStatus.Active,
    },
  });

  await prisma.memberProfile.upsert({
    where: { userId: atlet.id },
    update: { category: MemberCategory.Atlet, packageId: null },
    create: {
      userId: atlet.id,
      category: MemberCategory.Atlet,
      packageId: null,
      phone: '081200000001',
      gender: 'Laki-laki',
      categoryAssignedBy: coach.id,
      categoryAssignedAt: new Date(),
    },
  });

  // 3. Member Aktif: Private Runners (Paket Dasar Rp 800.000/bulan, Lunas via Midtrans)
  const prDasar = pkgMap.get('PR_DASAR')!;
  const runner = await prisma.user.upsert({
    where: { email: 'runner@fairrunningclub.local' },
    update: {},
    create: {
      name: 'Budi Santoso',
      email: 'runner@fairrunningclub.local',
      passwordHash: memberPass,
      role: UserRole.Member,
      accountStatus: AccountStatus.Active,
    },
  });

  const next30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const existingRunnerProfile = await prisma.memberProfile.findUnique({
    where: { userId: runner.id },
    select: { packageExpiresAt: true },
  });
  await prisma.memberProfile.upsert({
    where: { userId: runner.id },
    update: {
      category: MemberCategory.PrivateRunners,
      packageId: prDasar.id,
      ...(existingRunnerProfile?.packageExpiresAt ? {} : { packageExpiresAt: next30Days }),
    },
    create: {
      userId: runner.id,
      category: MemberCategory.PrivateRunners,
      packageId: prDasar.id,
      packageExpiresAt: next30Days,
      phone: '081200000002',
      gender: 'Laki-laki',
      categoryAssignedAt: new Date(),
    },
  });

  let runnerReg = await prisma.registration.findFirst({ where: { userId: runner.id } });
  if (!runnerReg) {
    runnerReg = await prisma.registration.create({
      data: {
        userId: runner.id,
        requestedCategory: MemberCategory.PrivateRunners,
        packageId: prDasar.id,
        status: RegistrationStatus.Approved,
        reviewedAt: new Date(),
      },
    });
  } else {
    await prisma.registration.update({
      where: { id: runnerReg.id },
      data: {
        requestedCategory: MemberCategory.PrivateRunners,
        packageId: prDasar.id,
        status: RegistrationStatus.Approved,
      },
    });
  }

  await prisma.paymentTransaction.upsert({
    where: { orderId: 'FRC-SEED-PR-001' },
    update: { invoiceNumber: 'INV/FRC/202612/00001' },
    create: {
      orderId: 'FRC-SEED-PR-001',
      invoiceNumber: 'INV/FRC/202612/00001',
      userId: runner.id,
      registrationId: runnerReg.id,
      packageId: prDasar.id,
      grossAmount: prDasar.priceIdr,
      status: PaymentStatus.Paid,
      provider: 'Midtrans',
      isSimulation: false,
      paymentType: 'qris',
      transactionId: 'seed-midtrans-pr-001',
      midtransStatus: 'settlement',
      paidAt: new Date(),
    },
  });

  // 4. Member Aktif: Casis (Calon Siswa - Biaya Bulanan Rp 850.000/bulan, Lunas via Midtrans)
  const casisBulanan = pkgMap.get('CASIS_BULANAN')!;
  const casis = await prisma.user.upsert({
    where: { email: 'casis@fairrunningclub.local' },
    update: {},
    create: {
      name: 'Rafi Kurniawan',
      email: 'casis@fairrunningclub.local',
      passwordHash: memberPass,
      role: UserRole.Member,
      accountStatus: AccountStatus.Active,
    },
  });

  const existingCasisProfile = await prisma.memberProfile.findUnique({
    where: { userId: casis.id },
    select: { packageExpiresAt: true },
  });
  await prisma.memberProfile.upsert({
    where: { userId: casis.id },
    update: {
      category: MemberCategory.Casis,
      packageId: casisBulanan.id,
      ...(existingCasisProfile?.packageExpiresAt ? {} : { packageExpiresAt: next30Days }),
    },
    create: {
      userId: casis.id,
      category: MemberCategory.Casis,
      packageId: casisBulanan.id,
      packageExpiresAt: next30Days,
      phone: '081200000003',
      gender: 'Laki-laki',
      categoryAssignedAt: new Date(),
    },
  });

  let casisReg = await prisma.registration.findFirst({ where: { userId: casis.id } });
  if (!casisReg) {
    casisReg = await prisma.registration.create({
      data: {
        userId: casis.id,
        requestedCategory: MemberCategory.Casis,
        packageId: casisBulanan.id,
        status: RegistrationStatus.Approved,
        reviewedAt: new Date(),
      },
    });
  }

  await prisma.paymentTransaction.upsert({
    where: { orderId: 'FRC-SEED-CASIS-001' },
    update: { invoiceNumber: 'INV/FRC/202612/00002' },
    create: {
      orderId: 'FRC-SEED-CASIS-001',
      invoiceNumber: 'INV/FRC/202612/00002',
      userId: casis.id,
      registrationId: casisReg.id,
      packageId: casisBulanan.id,
      grossAmount: casisBulanan.priceIdr,
      status: PaymentStatus.Paid,
      provider: 'Midtrans',
      isSimulation: false,
      paymentType: 'bank_transfer',
      transactionId: 'seed-midtrans-casis-001',
      midtransStatus: 'settlement',
      paidAt: new Date(),
    },
  });

  // 5. Contoh Calon Atlet Pending (Menunggu Seleksi Coach)
  const pending = await prisma.user.upsert({
    where: { email: 'calon@fairrunningclub.local' },
    update: {},
    create: {
      name: 'Calon Atlet Baru',
      email: 'calon@fairrunningclub.local',
      passwordHash: memberPass,
      role: UserRole.Member,
      accountStatus: AccountStatus.Pending,
    },
  });

  await prisma.memberProfile.upsert({
    where: { userId: pending.id },
    update: { category: MemberCategory.Atlet, packageId: null },
    create: {
      userId: pending.id,
      category: MemberCategory.Atlet,
      packageId: null,
      phone: '081200000004',
    },
  });

  const existingReg = await prisma.registration.findFirst({ where: { userId: pending.id } });
  if (!existingReg) {
    await prisma.registration.create({
      data: {
        userId: pending.id,
        requestedCategory: MemberCategory.Atlet,
        packageId: null,
        status: RegistrationStatus.Pending,
      },
    });
  } else {
    await prisma.registration.update({
      where: { id: existingReg.id },
      data: { requestedCategory: MemberCategory.Atlet, packageId: null },
    });
  }

  // 6. Template Program Contoh (3 Sesi)
  const existingTpl = await prisma.programTemplate.findFirst({
    where: { coachId: coach.id, name: 'Template Dasar 10K' },
  });
  if (!existingTpl) {
    await prisma.programTemplate.create({
      data: {
        coachId: coach.id,
        name: 'Template Dasar 10K',
        description: 'Fondasi daya tahan aerobik 1 minggu untuk Atlet, Private Runners, dan Casis.',
        sessions: {
          create: [
            { dayNumber: 1, workoutType: 'Easy Run', description: 'Lari santai zona aerobik', targetDistance: 5.0, targetDuration: 35, targetPace: 7.0 },
            { dayNumber: 3, workoutType: 'Interval 4x400m', description: 'Pemanasan 10 mnt, 4x400m cepat, pendinginan', targetDistance: 4.0, targetDuration: 28, targetPace: 4.5 },
            { dayNumber: 5, workoutType: 'Long Run', description: 'Lari jarak jauh pace nyaman', targetDistance: 8.0, targetDuration: 56, targetPace: 7.0 },
          ],
        },
      },
    });
  }

  console.log('Seed selesai:', {
    packages: OFFICIAL_PACKAGES.length,
    coach: coach.email,
    atlet: atlet.email,
    privateRunner: runner.email,
    casis: casis.email,
    pendingAtlet: pending.email,
  });
}

main()
  .catch((e) => {
    console.error('Seed gagal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
