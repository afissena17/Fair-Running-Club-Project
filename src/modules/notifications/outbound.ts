import { prisma } from '@/lib/db';

export function normalizeIndonesianPhone(phone?: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.length < 9) return null;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function getOutboundConfigStatus() {
  const emailConfigured = Boolean((process.env.RESEND_API_KEY ?? '').trim());
  const fonnteConfigured = Boolean((process.env.FONNTE_TOKEN ?? '').trim());
  const webhookConfigured = Boolean((process.env.WHATSAPP_WEBHOOK_URL ?? '').trim());
  return {
    email: {
      configured: emailConfigured,
      provider: emailConfigured ? 'Resend' : 'Unconfigured',
    },
    whatsapp: {
      configured: fonnteConfigured || webhookConfigured,
      provider: fonnteConfigured ? 'Fonnte' : webhookConfigured ? 'Webhook' : 'Unconfigured',
    },
  };
}

export async function sendEmailNotification(params: {
  userId?: number | null;
  to: string;
  subject: string;
  text: string;
  html?: string;
  eventType: string;
  loggedMessage?: string;
}) {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim();
  const from = (process.env.EMAIL_FROM ?? 'Fair Running Club <onboarding@resend.dev>').trim();
  const logBody = params.loggedMessage ?? params.text;

  if (!apiKey) {
    await prisma.externalNotificationLog.create({
      data: {
        userId: params.userId ?? null,
        channel: 'email',
        recipient: params.to,
        eventType: params.eventType,
        subject: params.subject,
        message: logBody,
        status: 'skipped_unconfigured',
        provider: 'Resend',
        errorDetail: 'RESEND_API_KEY belum diisi di .env',
      },
    }).catch(() => undefined);
    return { status: 'skipped_unconfigured' as const };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        text: params.text,
        ...(params.html ? { html: params.html } : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      await prisma.externalNotificationLog.create({
        data: {
          userId: params.userId ?? null,
          channel: 'email',
          recipient: params.to,
          eventType: params.eventType,
          subject: params.subject,
          message: logBody,
          status: 'failed',
          provider: 'Resend',
          errorDetail: `HTTP ${res.status}: ${errText.slice(0, 300)}`,
        },
      }).catch(() => undefined);
      return { status: 'failed' as const };
    }

    await prisma.externalNotificationLog.create({
      data: {
        userId: params.userId ?? null,
        channel: 'email',
        recipient: params.to,
        eventType: params.eventType,
        subject: params.subject,
        message: logBody,
        status: 'sent',
        provider: 'Resend',
      },
    }).catch(() => undefined);
    return { status: 'sent' as const };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    await prisma.externalNotificationLog.create({
      data: {
        userId: params.userId ?? null,
        channel: 'email',
        recipient: params.to,
        eventType: params.eventType,
        subject: params.subject,
        message: logBody,
        status: 'failed',
        provider: 'Resend',
        errorDetail: msg.slice(0, 300),
      },
    }).catch(() => undefined);
    return { status: 'failed' as const };
  }
}

export async function sendWhatsAppNotification(params: {
  userId?: number | null;
  phone?: string | null;
  message: string;
  eventType: string;
  loggedMessage?: string;
}) {
  const normalized = normalizeIndonesianPhone(params.phone);
  const logBody = params.loggedMessage ?? params.message;
  if (!normalized) {
    return { status: 'skipped_no_phone' as const };
  }

  const fonnteToken = (process.env.FONNTE_TOKEN ?? '').trim();
  const webhookUrl = (process.env.WHATSAPP_WEBHOOK_URL ?? '').trim();

  if (!fonnteToken && !webhookUrl) {
    await prisma.externalNotificationLog.create({
      data: {
        userId: params.userId ?? null,
        channel: 'whatsapp',
        recipient: normalized,
        eventType: params.eventType,
        message: logBody,
        status: 'skipped_unconfigured',
        provider: 'Fonnte',
        errorDetail: 'FONNTE_TOKEN atau WHATSAPP_WEBHOOK_URL belum diisi di .env',
      },
    }).catch(() => undefined);
    return { status: 'skipped_unconfigured' as const };
  }

  const provider = fonnteToken ? 'Fonnte' : 'Webhook';
  try {
    const res = fonnteToken
      ? await fetch('https://api.fonnte.com/send', {
          method: 'POST',
          headers: {
            Authorization: fonnteToken,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            target: normalized,
            message: params.message,
            countryCode: '62',
          }),
        })
      : await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: normalized, message: params.message }),
        });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      await prisma.externalNotificationLog.create({
        data: {
          userId: params.userId ?? null,
          channel: 'whatsapp',
          recipient: normalized,
          eventType: params.eventType,
          message: logBody,
          status: 'failed',
          provider,
          errorDetail: `HTTP ${res.status}: ${errText.slice(0, 300)}`,
        },
      }).catch(() => undefined);
      return { status: 'failed' as const };
    }

    await prisma.externalNotificationLog.create({
      data: {
        userId: params.userId ?? null,
        channel: 'whatsapp',
        recipient: normalized,
        eventType: params.eventType,
        message: logBody,
        status: 'sent',
        provider,
      },
    }).catch(() => undefined);
    return { status: 'sent' as const };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    await prisma.externalNotificationLog.create({
      data: {
        userId: params.userId ?? null,
        channel: 'whatsapp',
        recipient: normalized,
        eventType: params.eventType,
        message: logBody,
        status: 'failed',
        provider,
        errorDetail: msg.slice(0, 300),
      },
    }).catch(() => undefined);
    return { status: 'failed' as const };
  }
}

export async function notifyPaymentSettledOutbound(params: {
  userId: number;
  name: string;
  email: string;
  phone?: string | null;
  categoryLabel: string;
  packageName: string;
  invoiceNumber: string;
  orderId: string;
  amountFormatted: string;
  validUntilLabel?: string | null;
  isRenewal?: boolean;
}) {
  const kind = params.isRenewal ? 'Perpanjangan Paket' : 'Pendaftaran Paket';
  const expiryLine = params.validUntilLabel ? `Masa aktif s.d.: ${params.validUntilLabel}\n` : '';
  const body =
    `Halo ${params.name},\n\n` +
    `Pembayaran ${kind} Fair Running Club Anda telah LUNAS.\n` +
    `Invoice: ${params.invoiceNumber}\n` +
    `Order ID: ${params.orderId}\n` +
    `Paket: ${params.categoryLabel} - ${params.packageName}\n` +
    `Total: ${params.amountFormatted}\n` +
    expiryLine +
    `\nAkun Anda aktif dan invoice PDF dapat diunduh di portal Member.\nFair Running Club Padang`;

  await Promise.all([
    sendEmailNotification({
      userId: params.userId,
      to: params.email,
      subject: `Pembayaran Lunas - ${params.invoiceNumber} | Fair Running Club`,
      text: body,
      eventType: 'payment_settled',
    }),
    sendWhatsAppNotification({
      userId: params.userId,
      phone: params.phone,
      message: body,
      eventType: 'payment_settled',
    }),
  ]);
}

export async function notifyAtletSelectionOutbound(params: {
  userId: number;
  name: string;
  email: string;
  phone?: string | null;
  approved: boolean;
  reason?: string | null;
}) {
  const subject = params.approved
    ? 'Selamat! Seleksi Atlet Fair Running Club Diterima'
    : 'Hasil Seleksi Atlet Fair Running Club';
  const body = params.approved
    ? `Halo ${params.name},\n\nSelamat! Pengajuan jalur Atlet Fair Running Club Anda telah DITERIMA oleh Coach.\nAkun Anda kini aktif dan dapat langsung login ke portal Member.\n\nJadwal Rutin:\n- Senin-Jumat: GOR (06.00 WIB)\n- Sabtu: UNP (06.00 WIB)\n- Sesi Sore: Fleksibel GOR/UNP (16.00 WIB)\n\nFair Running Club Padang`
    : `Halo ${params.name},\n\nMohon maaf, pengajuan jalur Atlet Fair Running Club Anda saat ini belum dapat diterima.\nAlasan: ${params.reason || 'Belum memenuhi kriteria seleksi.'}\n\nSilakan hubungi pengurus klub untuk informasi lebih lanjut.\nFair Running Club Padang`;

  await Promise.all([
    sendEmailNotification({
      userId: params.userId,
      to: params.email,
      subject,
      text: body,
      eventType: params.approved ? 'atlet_approved' : 'atlet_rejected',
    }),
    sendWhatsAppNotification({
      userId: params.userId,
      phone: params.phone,
      message: body,
      eventType: params.approved ? 'atlet_approved' : 'atlet_rejected',
    }),
  ]);
}

export async function notifyPasswordResetOutbound(params: {
  userId: number;
  name: string;
  email: string;
  phone?: string | null;
  resetUrl: string;
}) {
  const realBody =
    `Halo ${params.name},\n\n` +
    `Kami menerima permintaan reset password untuk akun Fair Running Club Anda.\n` +
    `Buka tautan berikut (berlaku 30 menit):\n${params.resetUrl}\n\n` +
    `Abaikan pesan ini jika Anda tidak merasa meminta reset password.`;

  // Mask raw reset token inside DB logs
  const maskedBody =
    `Permintaan tautan reset password dikirim ke ${params.name} (token disamarkan, berlaku 30 menit).`;

  const [emailRes, waRes] = await Promise.all([
    sendEmailNotification({
      userId: params.userId,
      to: params.email,
      subject: 'Reset Password - Fair Running Club',
      text: realBody,
      eventType: 'password_reset',
      loggedMessage: maskedBody,
    }),
    sendWhatsAppNotification({
      userId: params.userId,
      phone: params.phone,
      message: realBody,
      eventType: 'password_reset',
      loggedMessage: maskedBody,
    }),
  ]);

  if (emailRes.status !== 'sent' && waRes.status !== 'sent') {
    // Development convenience only (server console, never returned in HTTP response)
    console.info(`[PASSWORD_RESET_LINK] email=${params.email} url=${params.resetUrl}`);
  }
}

export async function notifyPackageExpiringOutbound(params: {
  userId: number;
  name: string;
  email: string;
  phone?: string | null;
  packageName: string;
  daysLeft: number;
  expiresAtLabel: string;
}) {
  const body =
    `Halo ${params.name},\n\n` +
    `Masa aktif ${params.packageName} Fair Running Club Anda tersisa ${params.daysLeft} hari (berakhir ${params.expiresAtLabel}).\n` +
    `Silakan lakukan perpanjangan via Midtrans di menu Paket & Invoice portal Member agar jadwal latihan tetap berjalan lancar.\n\nFair Running Club Padang`;

  await Promise.all([
    sendEmailNotification({
      userId: params.userId,
      to: params.email,
      subject: `Pengingat Masa Aktif Paket (H-${params.daysLeft}) | Fair Running Club`,
      text: body,
      eventType: 'package_expiring',
    }),
    sendWhatsAppNotification({
      userId: params.userId,
      phone: params.phone,
      message: body,
      eventType: 'package_expiring',
    }),
  ]);
}

export async function listExternalNotificationLogs(limit = 30) {
  return prisma.externalNotificationLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: Math.min(100, Math.max(1, limit)),
    select: {
      id: true,
      channel: true,
      recipient: true,
      eventType: true,
      subject: true,
      message: true,
      status: true,
      provider: true,
      errorDetail: true,
      createdAt: true,
    },
  });
}
