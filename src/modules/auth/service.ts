import crypto from 'crypto';
import {
  AccountStatus,
  MemberCategory,
  PaymentStatus,
  RegistrationStatus,
  UserRole,
} from '@prisma/client';
import { prisma } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { hashPassword, verifyPassword } from '@/lib/password';
import { assertMidtransConfigured, createSnapTransaction } from '@/modules/payments/midtrans';
import type { LoginInput, RegisterInput } from './schema';

function buildOrderId(regId: number): string {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FRC-${day}-${regId}-${rand}`;
}

export async function registerMember(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(
      409,
      'EMAIL_EXISTS',
      'Alamat email ini sudah terdaftar. Silakan gunakan email lain atau login.'
    );
  }

  const category = input.category as MemberCategory;
  let selectedPackage: {
    id: number;
    code: string;
    name: string;
    priceIdr: number;
    category: MemberCategory;
    billingType: string;
  } | null = null;

  if (category === MemberCategory.PrivateRunners || category === MemberCategory.Casis) {
    const code = input.package_code?.trim();
    if (!code) {
      throw new AppError(
        400,
        'PACKAGE_REQUIRED',
        'Paket latihan wajib dipilih untuk jalur Private Runners dan Casis.'
      );
    }

    const pkg = await prisma.membershipPackage.findUnique({
      where: { code },
      select: {
        id: true,
        code: true,
        name: true,
        priceIdr: true,
        category: true,
        billingType: true,
        isActive: true,
      },
    });

    if (!pkg || !pkg.isActive || pkg.category !== category) {
      throw new AppError(
        400,
        'INVALID_PACKAGE',
        'Paket yang dipilih tidak valid atau tidak sesuai dengan jalur pendaftaran.'
      );
    }
    // Pastikan kredensial Midtrans tersedia sebelum membuat akun/registrasi pending di database
    assertMidtransConfigured();
    selectedPackage = pkg;
  }

  const passwordHash = await hashPassword(input.password);

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: UserRole.Member,
        accountStatus: AccountStatus.Pending,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
      },
    });

    await tx.memberProfile.create({
      data: {
        userId: user.id,
        category,
        packageId: selectedPackage?.id ?? null,
        phone: input.phone,
      },
    });

    const registration = await tx.registration.create({
      data: {
        userId: user.id,
        requestedCategory: category,
        packageId: selectedPackage?.id ?? null,
        status: RegistrationStatus.Pending,
      },
      select: {
        id: true,
        requestedCategory: true,
        status: true,
        submittedAt: true,
      },
    });

    return { user, registration };
  });

  if (!selectedPackage) {
    return {
      user: created.user,
      registration: created.registration,
      payment: null,
    };
  }

  // Paid track (Private Runners / Casis): create Midtrans Snap transaction
  const orderId = buildOrderId(created.registration.id);
  const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const finishUrl = `${appUrl}/payment/checkout/${encodeURIComponent(orderId)}`;

  const snap = await createSnapTransaction({
    orderId,
    grossAmount: selectedPackage.priceIdr,
    customerName: created.user.name,
    customerEmail: created.user.email,
    customerPhone: input.phone,
    itemId: selectedPackage.code,
    itemName: `${category} - ${selectedPackage.name}`,
    finishUrl,
  });

  const payment = await prisma.paymentTransaction.create({
    data: {
      orderId,
      userId: created.user.id,
      registrationId: created.registration.id,
      packageId: selectedPackage.id,
      grossAmount: selectedPackage.priceIdr,
      status: PaymentStatus.Pending,
      provider: 'Midtrans',
      isSimulation: snap.isSimulation,
      snapToken: snap.snapToken,
      snapRedirectUrl: snap.snapRedirectUrl,
      midtransStatus: 'pending',
    },
    select: {
      id: true,
      orderId: true,
      grossAmount: true,
      status: true,
      provider: true,
      isSimulation: true,
      snapToken: true,
      snapRedirectUrl: true,
    },
  });

  return {
    user: created.user,
    registration: created.registration,
    payment: {
      ...payment,
      checkoutPath: `/payment/checkout/${orderId}`,
      package: {
        code: selectedPackage.code,
        name: selectedPackage.name,
        priceIdr: selectedPackage.priceIdr,
        billingType: selectedPackage.billingType,
      },
    },
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      role: true,
      accountStatus: true,
      profile: { select: { category: true } },
      registrations: {
        orderBy: { id: 'desc' },
        take: 1,
        select: {
          requestedCategory: true,
          payments: {
            orderBy: { id: 'desc' },
            take: 1,
            select: { orderId: true, status: true },
          },
        },
      },
    },
  });

  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau password tidak sesuai.');
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau password tidak sesuai.');
  }

  if (user.accountStatus === AccountStatus.Pending) {
    const latestReg = user.registrations[0];
    const latestPay = latestReg?.payments[0];
    if (
      latestReg &&
      (latestReg.requestedCategory === MemberCategory.PrivateRunners ||
        latestReg.requestedCategory === MemberCategory.Casis) &&
      latestPay
    ) {
      throw new AppError(
        403,
        'PAYMENT_PENDING',
        'Pembayaran paket Anda belum selesai. Selesaikan pembayaran Midtrans untuk mengaktifkan akun secara otomatis.',
        { order_id: latestPay.orderId, payment_status: latestPay.status }
      );
    }

    throw new AppError(
      403,
      'ACCOUNT_PENDING',
      'Pengajuan jalur Atlet Anda masih berstatus Pending dan menunggu seleksi (diterima atau ditolak) oleh Coach.'
    );
  }
  if (user.accountStatus === AccountStatus.Rejected) {
    throw new AppError(
      403,
      'ACCOUNT_REJECTED',
      'Pengajuan pendaftaran Atlet Anda ditolak oleh Coach. Silakan hubungi pengurus klub untuk informasi lebih lanjut.'
    );
  }
  if (user.accountStatus === AccountStatus.Inactive) {
    throw new AppError(
      403,
      'ACCOUNT_INACTIVE',
      'Akun Anda sedang dinonaktifkan sementara oleh Coach.'
    );
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    accountStatus: user.accountStatus,
    category: user.profile?.category ?? null,
  };
}
