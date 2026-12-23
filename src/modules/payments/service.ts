import crypto from 'crypto';
import {
  AccountStatus,
  MemberCategory,
  PackageBillingType,
  PaymentStatus,
  Prisma,
  RegistrationStatus,
} from '@prisma/client';
import { prisma } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { formatBillingSuffix, formatCategoryLabel, formatIdr } from '@/lib/club-info';
import { createReceiptAccessToken } from '@/lib/pdf-invoice';
import { notifyPaymentSettledOutbound } from '@/modules/notifications/outbound';
import {
  assertMidtransConfigured,
  createSnapTransaction,
  fetchMidtransTransactionStatus,
  getMidtransConfig,
  verifyMidtransSignature,
} from './midtrans';
import { mapMidtransStatus, type MidtransWebhookInput } from './schema';

const MONTHLY_MS = 30 * 24 * 60 * 60 * 1000;

export function buildInvoiceNumber(paymentId: number, paidAt: Date): string {
  const ym = `${paidAt.getUTCFullYear()}${String(paidAt.getUTCMonth() + 1).padStart(2, '0')}`;
  return `INV/FRC/${ym}/${String(paymentId).padStart(5, '0')}`;
}

export function computeDaysRemaining(expiresAt: Date | null): number | null {
  if (!expiresAt) return null;
  const diffMs = expiresAt.getTime() - Date.now();
  return Math.ceil(diffMs / (24 * 60 * 60 * 1000));
}

export async function listActivePackages(category?: MemberCategory) {
  return prisma.membershipPackage.findMany({
    where: {
      isActive: true,
      ...(category ? { category } : {}),
    },
    orderBy: [{ category: 'asc' }, { priceIdr: 'asc' }],
    select: {
      id: true,
      code: true,
      category: true,
      name: true,
      priceIdr: true,
      billingType: true,
      trainingMode: true,
      frequencyNote: true,
    },
  });
}

export async function getPaymentCheckoutByOrderId(orderId: string) {
  const tx = await prisma.paymentTransaction.findUnique({
    where: { orderId },
    include: {
      user: {
        select: { id: true, name: true, email: true, accountStatus: true },
      },
      package: {
        select: {
          code: true,
          category: true,
          name: true,
          priceIdr: true,
          billingType: true,
          trainingMode: true,
          frequencyNote: true,
        },
      },
      registration: {
        select: { id: true, status: true, requestedCategory: true },
      },
    },
  });

  if (!tx) {
    throw new AppError(404, 'PAYMENT_NOT_FOUND', 'Transaksi pembayaran tidak ditemukan.');
  }

  const cfg = getMidtransConfig();

  return {
    orderId: tx.orderId,
    invoiceNumber: tx.invoiceNumber,
    isRenewal: tx.isRenewal,
    receiptToken: tx.status === PaymentStatus.Paid ? createReceiptAccessToken(tx.orderId) : null,
    mode: cfg.mode,
    status: tx.status,
    grossAmount: tx.grossAmount,
    provider: tx.provider,
    isSimulation: false,
    isConfigured: cfg.isConfigured,
    paymentType: tx.paymentType,
    midtransStatus: tx.midtransStatus,
    snapToken: tx.snapToken,
    snapRedirectUrl: tx.snapRedirectUrl,
    clientKey: cfg.clientKey || null,
    snapJsUrl: cfg.snapJsUrl,
    simulatorUrl: cfg.simulatorUrl,
    paidAt: tx.paidAt?.toISOString() ?? null,
    createdAt: tx.createdAt.toISOString(),
    applicant: {
      name: tx.user.name,
      email: tx.user.email,
      accountStatus: tx.user.accountStatus,
    },
    package: tx.package,
    registration: tx.registration,
  };
}

export async function applyMidtransStatusUpdate(params: {
  orderId: string;
  transactionStatus: string;
  fraudStatus?: string | null;
  paymentType?: string | null;
  transactionId?: string | null;
  rawPayload?: Record<string, unknown>;
}) {
  const mappedStatus = mapMidtransStatus(
    params.transactionStatus,
    params.fraudStatus
  ) as PaymentStatus;

  let outboundNotice: {
    userId: number;
    name: string;
    email: string;
    phone: string | null;
    categoryLabel: string;
    packageName: string;
    invoiceNumber: string;
    orderId: string;
    amountFormatted: string;
    validUntilLabel: string | null;
    isRenewal: boolean;
  } | null = null;

  const result = await prisma.$transaction(async (db) => {
    const existing = await db.paymentTransaction.findUnique({
      where: { orderId: params.orderId },
      include: {
        package: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            accountStatus: true,
            profile: { select: { phone: true, packageExpiresAt: true } },
          },
        },
      },
    });

    if (!existing) {
      throw new AppError(404, 'PAYMENT_NOT_FOUND', `Order ${params.orderId} tidak ditemukan.`);
    }

    // Idempotent guard: jangan turunkan transaksi yang sudah Paid
    if (existing.status === PaymentStatus.Paid && mappedStatus !== PaymentStatus.Paid) {
      return {
        orderId: existing.orderId,
        invoiceNumber: existing.invoiceNumber,
        status: existing.status,
        accountStatus: existing.user.accountStatus,
        alreadyPaid: true,
      };
    }

    const becamePaid =
      existing.status !== PaymentStatus.Paid && mappedStatus === PaymentStatus.Paid;
    const now = new Date();
    const paidAt = mappedStatus === PaymentStatus.Paid ? existing.paidAt ?? now : existing.paidAt;
    const invoiceNumber =
      mappedStatus === PaymentStatus.Paid
        ? existing.invoiceNumber ?? buildInvoiceNumber(existing.id, paidAt ?? now)
        : existing.invoiceNumber;

    const updatedTx = await db.paymentTransaction.update({
      where: { id: existing.id },
      data: {
        status: mappedStatus,
        invoiceNumber,
        midtransStatus: params.transactionStatus,
        paymentType: params.paymentType ?? existing.paymentType,
        transactionId: params.transactionId ?? existing.transactionId,
        paidAt,
        ...(params.rawPayload
          ? { rawPayloadJson: params.rawPayload as Prisma.InputJsonValue }
          : {}),
      },
    });

    let accountStatus = existing.user.accountStatus;
    let nextExpiresAt: Date | null = existing.user.profile?.packageExpiresAt ?? null;

    if (mappedStatus === PaymentStatus.Paid) {
      await db.user.update({
        where: { id: existing.userId },
        data: { accountStatus: AccountStatus.Active },
      });
      accountStatus = AccountStatus.Active;

      if (becamePaid) {
        if (existing.package.billingType === PackageBillingType.Monthly) {
          const baseTime =
            nextExpiresAt && nextExpiresAt.getTime() > now.getTime()
              ? nextExpiresAt.getTime()
              : now.getTime();
          nextExpiresAt = new Date(baseTime + MONTHLY_MS);
        } else {
          nextExpiresAt = null; // UntilTest tidak kedaluwarsa 30 harian
        }
      }

      await db.memberProfile.upsert({
        where: { userId: existing.userId },
        create: {
          userId: existing.userId,
          category: existing.package.category,
          packageId: existing.package.id,
          packageExpiresAt: nextExpiresAt,
          categoryAssignedAt: now,
        },
        update: {
          category: existing.package.category,
          packageId: existing.package.id,
          ...(becamePaid ? { packageExpiresAt: nextExpiresAt } : {}),
          categoryAssignedAt: now,
        },
      });

      if (existing.registrationId) {
        await db.registration.update({
          where: { id: existing.registrationId },
          data: {
            status: RegistrationStatus.Approved,
            reviewedAt: now,
            rejectionReason: null,
          },
        });
      }

      if (becamePaid) {
        const expLabel = nextExpiresAt
          ? nextExpiresAt.toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })
          : null;
        await db.notification.create({
          data: {
            userId: existing.userId,
            type: 'payment_settled',
            title: existing.isRenewal
              ? 'Perpanjangan Paket Berhasil'
              : 'Pembayaran Berhasil & Akun Aktif',
            message:
              `Pembayaran Midtrans untuk ${formatCategoryLabel(existing.package.category)} - ${existing.package.name} (${invoiceNumber}) telah lunas.` +
              (expLabel ? ` Masa aktif paket berlaku hingga ${expLabel}.` : ''),
            relatedEntityType: 'payment',
            relatedEntityId: existing.id,
          },
        });

        outboundNotice = {
          userId: existing.userId,
          name: existing.user.name,
          email: existing.user.email,
          phone: existing.user.profile?.phone ?? null,
          categoryLabel: formatCategoryLabel(existing.package.category),
          packageName: existing.package.name,
          invoiceNumber: invoiceNumber!,
          orderId: existing.orderId,
          amountFormatted: formatIdr(existing.grossAmount),
          validUntilLabel: expLabel,
          isRenewal: existing.isRenewal,
        };
      }
    }

    return {
      orderId: updatedTx.orderId,
      invoiceNumber: updatedTx.invoiceNumber,
      status: updatedTx.status,
      accountStatus,
      alreadyPaid: !becamePaid && existing.status === PaymentStatus.Paid,
      paidAt: updatedTx.paidAt?.toISOString() ?? null,
    };
  });

  if (outboundNotice) {
    await notifyPaymentSettledOutbound(outboundNotice).catch(() => undefined);
  }

  return result;
}

export async function handleMidtransWebhook(payload: MidtransWebhookInput) {
  const cfg = assertMidtransConfigured();
  const validSig = verifyMidtransSignature(
    payload.order_id,
    payload.status_code,
    payload.gross_amount,
    payload.signature_key,
    cfg.serverKey
  );

  if (!validSig) {
    throw new AppError(403, 'INVALID_SIGNATURE', 'Signature key Midtrans tidak valid.');
  }

  const existing = await prisma.paymentTransaction.findUnique({
    where: { orderId: payload.order_id },
    select: { grossAmount: true },
  });
  if (!existing) {
    throw new AppError(404, 'PAYMENT_NOT_FOUND', `Order ${payload.order_id} tidak ditemukan.`);
  }

  const incomingAmount = Math.round(Number(payload.gross_amount));
  if (!Number.isFinite(incomingAmount) || incomingAmount !== existing.grossAmount) {
    throw new AppError(400, 'AMOUNT_MISMATCH', 'Nominal pembayaran tidak sesuai dengan tagihan sistem.');
  }

  return applyMidtransStatusUpdate({
    orderId: payload.order_id,
    transactionStatus: payload.transaction_status,
    fraudStatus: payload.fraud_status ?? null,
    paymentType: payload.payment_type ?? null,
    transactionId: payload.transaction_id ?? null,
    rawPayload: payload as unknown as Record<string, unknown>,
  });
}

export async function syncPaymentWithMidtrans(orderId: string) {
  const remote = await fetchMidtransTransactionStatus(orderId);
  return applyMidtransStatusUpdate({
    orderId,
    transactionStatus: remote.transaction_status,
    fraudStatus: remote.fraud_status ?? null,
    paymentType: remote.payment_type ?? null,
    transactionId: remote.transaction_id ?? null,
    rawPayload: remote.raw,
  });
}

export async function createPackageRenewal(userId: number, packageCode?: string) {
  assertMidtransConfigured();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      accountStatus: true,
      profile: {
        select: {
          category: true,
          phone: true,
          package: { select: { id: true, code: true, category: true, name: true, priceIdr: true, billingType: true } },
        },
      },
    },
  });

  if (!user || user.accountStatus !== AccountStatus.Active) {
    throw new AppError(403, 'FORBIDDEN', 'Akun Member tidak aktif.');
  }
  const category = user.profile?.category;
  if (category !== MemberCategory.PrivateRunners && category !== MemberCategory.Casis) {
    throw new AppError(
      400,
      'NOT_ELIGIBLE_FOR_RENEWAL',
      'Perpanjangan paket hanya berlaku untuk jalur Private Runners dan Casis.'
    );
  }

  const chosenCode = packageCode?.trim() || user.profile?.package?.code;
  if (!chosenCode) {
    throw new AppError(400, 'PACKAGE_REQUIRED', 'Pilih paket yang akan diperpanjang.');
  }

  const pkg = await prisma.membershipPackage.findUnique({
    where: { code: chosenCode },
    select: { id: true, code: true, category: true, name: true, priceIdr: true, billingType: true, isActive: true },
  });

  if (!pkg || !pkg.isActive || pkg.category !== category) {
    throw new AppError(400, 'INVALID_PACKAGE', 'Paket perpanjangan tidak sesuai dengan jalur keanggotaan Anda.');
  }

  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const orderId = `FRC-RNW-${day}-${user.id}-${rand}`;
  const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const finishUrl = `${appUrl}/payment/checkout/${encodeURIComponent(orderId)}`;

  const snap = await createSnapTransaction({
    orderId,
    grossAmount: pkg.priceIdr,
    customerName: user.name,
    customerEmail: user.email,
    customerPhone: user.profile?.phone ?? null,
    itemId: pkg.code,
    itemName: `Renewal ${pkg.name}`,
    finishUrl,
  });

  const payment = await prisma.paymentTransaction.create({
    data: {
      orderId,
      userId: user.id,
      packageId: pkg.id,
      grossAmount: pkg.priceIdr,
      status: PaymentStatus.Pending,
      isRenewal: true,
      provider: 'Midtrans',
      isSimulation: false,
      snapToken: snap.snapToken,
      snapRedirectUrl: snap.snapRedirectUrl,
      midtransStatus: 'pending',
    },
    select: {
      id: true,
      orderId: true,
      grossAmount: true,
      status: true,
      isRenewal: true,
    },
  });

  return {
    ...payment,
    checkoutPath: `/payment/checkout/${orderId}`,
    package: pkg,
  };
}

export async function listMyPayments(userId: number) {
  const [profile, payments] = await Promise.all([
    prisma.memberProfile.findUnique({
      where: { userId },
      select: {
        category: true,
        packageExpiresAt: true,
        package: {
          select: {
            id: true,
            code: true,
            category: true,
            name: true,
            priceIdr: true,
            billingType: true,
            trainingMode: true,
            frequencyNote: true,
          },
        },
      },
    }),
    prisma.paymentTransaction.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: {
        package: {
          select: { code: true, category: true, name: true, priceIdr: true, billingType: true },
        },
      },
    }),
  ]);

  const category = profile?.category ?? MemberCategory.Atlet;
  const eligiblePackages =
    category === MemberCategory.PrivateRunners || category === MemberCategory.Casis
      ? await listActivePackages(category)
      : [];

  const expiresAt = profile?.packageExpiresAt ?? null;
  const daysRemaining = computeDaysRemaining(expiresAt);

  return {
    category,
    activePackage: profile?.package ?? null,
    packageExpiresAt: expiresAt?.toISOString() ?? null,
    daysRemaining,
    isExpired: daysRemaining !== null && daysRemaining <= 0,
    isExpiringSoon: daysRemaining !== null && daysRemaining > 0 && daysRemaining <= 5,
    eligiblePackages,
    payments: payments.map((p) => ({
      id: p.id,
      orderId: p.orderId,
      invoiceNumber: p.invoiceNumber,
      isRenewal: p.isRenewal,
      grossAmount: p.grossAmount,
      status: p.status,
      paymentType: p.paymentType,
      paidAt: p.paidAt?.toISOString() ?? null,
      createdAt: p.createdAt.toISOString(),
      package: p.package,
    })),
  };
}

export async function getInvoiceDataForDownload(orderId: string) {
  const tx = await prisma.paymentTransaction.findUnique({
    where: { orderId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          profile: { select: { packageExpiresAt: true } },
        },
      },
      package: {
        select: {
          category: true,
          name: true,
          billingType: true,
          trainingMode: true,
        },
      },
    },
  });

  if (!tx) {
    throw new AppError(404, 'PAYMENT_NOT_FOUND', 'Transaksi pembayaran tidak ditemukan.');
  }
  if (tx.status !== PaymentStatus.Paid) {
    throw new AppError(
      409,
      'INVOICE_NOT_AVAILABLE',
      'Invoice PDF hanya tersedia untuk transaksi yang sudah LUNAS (Paid).'
    );
  }

  const paidDate = tx.paidAt ?? tx.updatedAt;
  const invoiceNumber = tx.invoiceNumber ?? buildInvoiceNumber(tx.id, paidDate);

  return {
    ownerUserId: tx.user.id,
    pdf: {
      invoiceNumber,
      orderId: tx.orderId,
      status: 'LUNAS (Paid)',
      paidAt: paidDate.toLocaleString('id-ID'),
      memberName: tx.user.name,
      memberEmail: tx.user.email,
      categoryLabel: formatCategoryLabel(tx.package.category),
      packageName: tx.package.name,
      billingLabel: formatBillingSuffix(tx.package.billingType).replace(/^\//, 'Per ') || 'Sekali Bayar',
      trainingMode: tx.package.trainingMode,
      isRenewal: tx.isRenewal,
      grossAmountFormatted: formatIdr(tx.grossAmount),
      paymentMethod: (tx.paymentType || 'Midtrans Snap').toUpperCase(),
      transactionId: tx.transactionId || '-',
      validUntil: tx.user.profile?.packageExpiresAt
        ? tx.user.profile.packageExpiresAt.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          })
        : null,
    },
  };
}

export async function listPaymentsForCoach(status?: PaymentStatus) {
  const rows = await prisma.paymentTransaction.findMany({
    where: status ? { status } : undefined,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: {
      user: { select: { id: true, name: true, email: true, accountStatus: true } },
      package: { select: { code: true, category: true, name: true, priceIdr: true, billingType: true } },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    orderId: r.orderId,
    invoiceNumber: r.invoiceNumber,
    isRenewal: r.isRenewal,
    grossAmount: r.grossAmount,
    status: r.status,
    provider: r.provider,
    isSimulation: r.isSimulation,
    paymentType: r.paymentType,
    midtransStatus: r.midtransStatus,
    paidAt: r.paidAt?.toISOString() ?? null,
    createdAt: r.createdAt.toISOString(),
    user: r.user,
    package: r.package,
  }));
}
