import {
  AccountStatus,
  ConnectionStatus,
  PackageBillingType,
  SportwatchProvider,
  UserRole,
} from '@prisma/client';
import type { AuthenticatedUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { notifyPackageExpiringOutbound } from '@/modules/notifications/outbound';
import { syncConnection } from './service';

interface SchedulerState {
  started: boolean;
  running: boolean;
  intervalMinutes: number;
  lastRunAt: string | null;
  lastSummary: {
    syncedConnections: number;
    importedActivities: number;
    skippedConnections: number;
    failedConnections: number;
    expiryRemindersSent: number;
  } | null;
}

const GLOBAL_KEY = '__frcSportwatchSchedulerState';

function getState(): SchedulerState {
  const g = globalThis as unknown as Record<string, SchedulerState | undefined>;
  if (!g[GLOBAL_KEY]) {
    const raw = Number(process.env.SPORTWATCH_CRON_INTERVAL_MIN ?? '60');
    g[GLOBAL_KEY] = {
      started: false,
      running: false,
      intervalMinutes: Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 60,
      lastRunAt: null,
      lastSummary: null,
    };
  }
  return g[GLOBAL_KEY]!;
}

export function getSchedulerStatus() {
  const s = getState();
  return {
    started: s.started,
    running: s.running,
    intervalMinutes: s.intervalMinutes,
    lastRunAt: s.lastRunAt,
    lastSummary: s.lastSummary,
  };
}

export async function checkExpiringMonthlyPackages(): Promise<number> {
  const now = new Date();
  const in3Days = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const lookback72h = new Date(now.getTime() - 72 * 60 * 60 * 1000);

  const profiles = await prisma.memberProfile.findMany({
    where: {
      packageExpiresAt: { gte: now, lte: in3Days },
      package: { is: { billingType: PackageBillingType.Monthly } },
      user: { is: { accountStatus: AccountStatus.Active } },
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
      package: { select: { name: true } },
    },
  });

  let reminders = 0;
  for (const p of profiles) {
    if (!p.packageExpiresAt || !p.package) continue;
    const recent = await prisma.notification.findFirst({
      where: {
        userId: p.userId,
        type: 'package_expiring',
        createdAt: { gte: lookback72h },
      },
      select: { id: true },
    });
    if (recent) continue;

    const daysLeft = Math.max(
      1,
      Math.ceil((p.packageExpiresAt.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
    );
    const expiresLabel = p.packageExpiresAt.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    await prisma.notification.create({
      data: {
        userId: p.userId,
        type: 'package_expiring',
        title: `Masa Aktif Paket Tersisa ${daysLeft} Hari`,
        message: `${p.package.name} Anda berakhir pada ${expiresLabel}. Perpanjang via Midtrans di menu Paket & Invoice.`,
        relatedEntityType: 'package',
        relatedEntityId: p.packageId,
      },
    });

    await notifyPackageExpiringOutbound({
      userId: p.userId,
      name: p.user.name,
      email: p.user.email,
      phone: p.phone,
      packageName: p.package.name,
      daysLeft,
      expiresAtLabel: expiresLabel,
    }).catch(() => undefined);

    reminders += 1;
  }

  return reminders;
}

export async function runScheduledSportwatchSync(options?: {
  force?: boolean;
  minIntervalMinutes?: number;
}) {
  const state = getState();
  if (state.running) {
    return {
      skipped: true,
      reason: 'Sinkronisasi otomatis sedang berjalan.',
      ...getSchedulerStatus(),
    };
  }

  state.running = true;
  const force = Boolean(options?.force);
  const minInterval = options?.minIntervalMinutes ?? 15;
  const cutoff = new Date(Date.now() - minInterval * 60 * 1000);

  let syncedConnections = 0;
  let importedActivities = 0;
  let skippedConnections = 0;
  let failedConnections = 0;
  let expiryRemindersSent = 0;

  try {
    const connections = await prisma.sportwatchConnection.findMany({
      where: {
        status: ConnectionStatus.Connected,
        provider: { in: [SportwatchProvider.IntervalsIcu, SportwatchProvider.Strava] },
        accessTokenEncrypted: { not: null },
      },
      orderBy: { id: 'asc' },
      select: { id: true, lastSyncAt: true, provider: true },
    });

    const systemActor: AuthenticatedUser = {
      id: 0,
      name: 'Cron Scheduler',
      email: 'scheduler@fairrunningclub.local',
      role: UserRole.Coach,
      accountStatus: AccountStatus.Active,
      category: null,
    };

    for (const c of connections) {
      if (!force && c.lastSyncAt && c.lastSyncAt > cutoff) {
        skippedConnections += 1;
        continue;
      }
      try {
        const res = await syncConnection(c.id, systemActor);
        syncedConnections += 1;
        importedActivities += res.imported_count;
      } catch {
        failedConnections += 1;
      }
    }

    expiryRemindersSent = await checkExpiringMonthlyPackages().catch(() => 0);

    state.lastRunAt = new Date().toISOString();
    state.lastSummary = {
      syncedConnections,
      importedActivities,
      skippedConnections,
      failedConnections,
      expiryRemindersSent,
    };

    return {
      skipped: false,
      lastRunAt: state.lastRunAt,
      summary: state.lastSummary,
    };
  } finally {
    state.running = false;
  }
}

export function startSportwatchCronScheduler() {
  const state = getState();
  if (state.started) return;
  if (state.intervalMinutes <= 0) return;

  state.started = true;
  const intervalMs = state.intervalMinutes * 60 * 1000;
  const timer = setInterval(() => {
    void runScheduledSportwatchSync({ minIntervalMinutes: Math.max(5, state.intervalMinutes - 5) });
  }, intervalMs);

  // Do not prevent Node/test process from exiting cleanly
  if (typeof timer.unref === 'function') {
    timer.unref();
  }
}
