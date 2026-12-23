import crypto from 'crypto';
import { AccountStatus } from '@prisma/client';
import { prisma } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { hashPassword, verifyPassword } from '@/lib/password';
import { notifyPasswordResetOutbound } from '@/modules/notifications/outbound';

export function hashResetToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken.trim()).digest('hex');
}

export async function changeUserPassword(
  userId: number,
  currentPassword: string,
  newPassword: string
) {
  if (currentPassword === newPassword) {
    throw new AppError(400, 'SAME_PASSWORD', 'Password baru harus berbeda dari password saat ini.');
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });
  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'Akun pengguna tidak ditemukan.');
  }

  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError(400, 'INVALID_CURRENT_PASSWORD', 'Password saat ini tidak sesuai.');
  }

  const newHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: newHash },
  });

  return { updated: true };
}

export async function requestPasswordReset(email: string) {
  const normalized = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalized },
    select: {
      id: true,
      name: true,
      email: true,
      accountStatus: true,
      profile: { select: { phone: true } },
    },
  });

  // Always return generic success to avoid email enumeration
  if (!user || user.accountStatus !== AccountStatus.Active) {
    return { requested: true };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashResetToken(rawToken);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

  await prisma.$transaction(async (tx) => {
    await tx.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    await tx.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });
  });

  const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

  await notifyPasswordResetOutbound({
    userId: user.id,
    name: user.name,
    email: user.email,
    phone: user.profile?.phone ?? null,
    resetUrl,
  });

  return { requested: true };
}

export async function resetPasswordWithToken(rawToken: string, newPassword: string) {
  const tokenHash = hashResetToken(rawToken);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, expiresAt: true, usedAt: true },
  });

  if (!record || record.usedAt !== null || record.expiresAt.getTime() <= Date.now()) {
    throw new AppError(
      400,
      'INVALID_RESET_TOKEN',
      'Tautan reset password tidak valid atau sudah kedaluwarsa. Silakan ajukan ulang.'
    );
  }

  const newHash = await hashPassword(newPassword);
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash: newHash },
    });
    await tx.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });
  });

  return { reset: true };
}
