import crypto from 'crypto';
import {
  ActivitySource,
  ConnectionStatus,
  ReviewFlag,
  SportwatchProvider,
} from '@prisma/client';
import { assertOwnership, type AuthenticatedUser } from '@/lib/auth';
import { decryptToken, encryptToken } from '@/lib/crypto';
import { prisma } from '@/lib/db';
import { AppError } from '@/lib/errors';
import { getSportwatchAdapter } from './adapters/factory';
import {
  fetchIntervalsActivities,
  normalizeIntervalsActivity,
  verifyIntervalsCredentials,
} from './adapters/intervals.adapter';
import {
  isStravaConfigured,
  refreshStravaToken,
  StravaSportwatchAdapter,
} from './adapters/strava.adapter';
import { parseWatchActivityFile } from './file-parser';

interface OAuthStatePayload {
  userId: number;
  provider: SportwatchProvider;
  exp: number;
}

function getStateSecret(): string {
  const s = process.env.SESSION_SECRET ?? '';
  if (s.length < 16) {
    throw new Error('SESSION_SECRET belum dikonfigurasi dengan aman.');
  }
  return s;
}

export function createOAuthState(
  userId: number,
  provider: SportwatchProvider,
  secretOverride?: string
): string {
  const payload: OAuthStatePayload = {
    userId,
    provider,
    exp: Math.floor(Date.now() / 1000) + 600, // 10 menit
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', secretOverride ?? getStateSecret())
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifyOAuthState(
  state: string,
  expectedUserId: number,
  expectedProvider: SportwatchProvider,
  secretOverride?: string
): boolean {
  const parts = state.split('.');
  if (parts.length !== 2) return false;
  const [body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', secretOverride ?? getStateSecret())
    .update(body)
    .digest('base64url');

  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as OAuthStatePayload;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return false;
    if (parsed.userId !== expectedUserId) return false;
    if (parsed.provider !== expectedProvider) return false;
    return true;
  } catch {
    return false;
  }
}

export async function listConnections(userId: number) {
  const [existing, watchActivityCount] = await Promise.all([
    prisma.sportwatchConnection.findMany({
      where: { userId },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        provider: true,
        providerUserId: true,
        status: true,
        lastSyncAt: true,
        lastError: true,
        isSimulation: true,
        _count: { select: { activities: true } },
      },
    }),
    prisma.activity.count({
      where: { userId, source: { not: ActivitySource.Manual } },
    }),
  ]);

  const byProvider = new Map<SportwatchProvider, (typeof existing)[number]>();
  for (const row of existing) {
    if (!byProvider.has(row.provider)) byProvider.set(row.provider, row);
  }

  const providers: SportwatchProvider[] = [
    SportwatchProvider.IntervalsIcu,
    SportwatchProvider.Strava,
  ];

  return {
    isSimulationMode: false,
    stravaConfigured: isStravaConfigured(),
    watchActivityCount,
    connections: providers.map((provider) => {
      const c = byProvider.get(provider);
      return {
        id: c?.id ?? null,
        provider,
        providerUserId: c?.providerUserId ?? null,
        status: c?.status ?? ConnectionStatus.Disconnected,
        lastSyncAt: c?.lastSyncAt?.toISOString() ?? null,
        lastError: c?.lastError ?? null,
        isSimulation: false,
        syncedActivitiesCount: c?._count.activities ?? 0,
      };
    }),
  };
}

export async function connectIntervalsIcu(userId: number, athleteId: string, apiKey: string) {
  const verified = await verifyIntervalsCredentials(athleteId, apiKey);
  const encKey = encryptToken(apiKey.trim());

  const existing = await prisma.sportwatchConnection.findFirst({
    where: { userId, provider: SportwatchProvider.IntervalsIcu },
    orderBy: { id: 'desc' },
  });

  if (existing) {
    await prisma.sportwatchConnection.update({
      where: { id: existing.id },
      data: {
        providerUserId: verified.athleteId,
        accessTokenEncrypted: encKey,
        refreshTokenEncrypted: null,
        tokenExpiry: null,
        status: ConnectionStatus.Connected,
        lastError: null,
        isSimulation: false,
      },
    });
    return {
      id: existing.id,
      provider: SportwatchProvider.IntervalsIcu,
      athleteId: verified.athleteId,
      athleteName: verified.name,
      status: ConnectionStatus.Connected,
    };
  }

  const created = await prisma.sportwatchConnection.create({
    data: {
      userId,
      provider: SportwatchProvider.IntervalsIcu,
      providerUserId: verified.athleteId,
      accessTokenEncrypted: encKey,
      status: ConnectionStatus.Connected,
      isSimulation: false,
    },
  });

  return {
    id: created.id,
    provider: SportwatchProvider.IntervalsIcu,
    athleteId: verified.athleteId,
    athleteName: verified.name,
    status: ConnectionStatus.Connected,
  };
}

export async function initiateConnect(userId: number, provider: SportwatchProvider) {
  const adapter = getSportwatchAdapter(provider);
  const state = createOAuthState(userId, provider);
  const authorizationUrl = await adapter.getAuthorizationUrl(state);
  return {
    provider,
    authorization_url: authorizationUrl,
    is_simulation_mode: false,
  };
}

export async function completeCallback(
  userId: number,
  provider: SportwatchProvider,
  code: string,
  state: string
) {
  if (!code || !verifyOAuthState(state, userId, provider)) {
    throw new AppError(
      400,
      'INVALID_OAUTH_STATE',
      'Parameter state atau kode otorisasi tidak valid / kedaluwarsa.'
    );
  }

  const adapter = getSportwatchAdapter(provider);
  const tokenSet = await adapter.exchangeCodeForToken(code);

  const encAccess = encryptToken(tokenSet.accessToken);
  const encRefresh = tokenSet.refreshToken ? encryptToken(tokenSet.refreshToken) : null;

  const existing = await prisma.sportwatchConnection.findFirst({
    where: { userId, provider },
    orderBy: { id: 'desc' },
  });

  if (existing) {
    await prisma.sportwatchConnection.update({
      where: { id: existing.id },
      data: {
        providerUserId: tokenSet.providerUserId,
        accessTokenEncrypted: encAccess,
        refreshTokenEncrypted: encRefresh,
        tokenExpiry: tokenSet.tokenExpiry,
        status: ConnectionStatus.Connected,
        lastError: null,
        isSimulation: false,
      },
    });
    return {
      id: existing.id,
      provider,
      status: ConnectionStatus.Connected,
      isSimulation: false,
    };
  }

  const created = await prisma.sportwatchConnection.create({
    data: {
      userId,
      provider,
      providerUserId: tokenSet.providerUserId,
      accessTokenEncrypted: encAccess,
      refreshTokenEncrypted: encRefresh,
      tokenExpiry: tokenSet.tokenExpiry,
      status: ConnectionStatus.Connected,
      isSimulation: false,
    },
  });

  return {
    id: created.id,
    provider,
    status: ConnectionStatus.Connected,
    isSimulation: false,
  };
}

export async function syncConnection(connectionId: number, actor: AuthenticatedUser) {
  const conn = await prisma.sportwatchConnection.findUnique({
    where: { id: connectionId },
  });
  if (!conn) throw new AppError(404, 'NOT_FOUND', 'Koneksi Sportwatch tidak ditemukan.');
  assertOwnership(conn.userId, actor);

  if (conn.status === ConnectionStatus.Disconnected || !conn.accessTokenEncrypted) {
    throw new AppError(
      409,
      'NOT_CONNECTED',
      `Koneksi ${conn.provider} sedang terputus. Silakan hubungkan kembali terlebih dahulu.`
    );
  }

  try {
    let importedCount = 0;
    let skippedDuplicates = 0;

    if (conn.provider === SportwatchProvider.IntervalsIcu) {
      const apiKey = decryptToken(conn.accessTokenEncrypted);
      const rawList = await fetchIntervalsActivities(conn.providerUserId || '0', apiKey, conn.lastSyncAt);

      for (const raw of rawList) {
        const { normalized, source } = normalizeIntervalsActivity(raw);
        const exists = await prisma.activity.findFirst({
          where: {
            userId: conn.userId,
            externalActivityId: normalized.externalActivityId,
          },
          select: { id: true },
        });
        if (exists) {
          skippedDuplicates += 1;
          continue;
        }
        await prisma.activity.create({
          data: {
            userId: conn.userId,
            connectionId: conn.id,
            source,
            externalActivityId: normalized.externalActivityId,
            activityDate: normalized.activityDate,
            activityType: normalized.activityType,
            distance: normalized.distance,
            duration: normalized.duration,
            movingTime: normalized.movingTime,
            averagePace: normalized.averagePace,
            averageHeartRate: normalized.averageHeartRate,
            cadence: normalized.cadence,
            elevationGain: normalized.elevationGain,
            calories: normalized.calories,
            reviewFlag: ReviewFlag.Imported,
          },
        });
        importedCount += 1;
      }
    } else if (conn.provider === SportwatchProvider.Strava) {
      let accessToken = decryptToken(conn.accessTokenEncrypted);
      const expiresSoon =
        conn.tokenExpiry !== null && conn.tokenExpiry.getTime() <= Date.now() + 5 * 60 * 1000;

      if (expiresSoon && conn.refreshTokenEncrypted) {
        const refreshed = await refreshStravaToken(decryptToken(conn.refreshTokenEncrypted));
        accessToken = refreshed.accessToken;
        await prisma.sportwatchConnection.update({
          where: { id: conn.id },
          data: {
            accessTokenEncrypted: encryptToken(refreshed.accessToken),
            refreshTokenEncrypted: refreshed.refreshToken
              ? encryptToken(refreshed.refreshToken)
              : conn.refreshTokenEncrypted,
            tokenExpiry: refreshed.tokenExpiry,
          },
        });
      }

      const stravaAdapter = new StravaSportwatchAdapter();
      const rawList = await stravaAdapter.fetchActivities(accessToken, conn.lastSyncAt);

      for (const raw of rawList) {
        const normalized = stravaAdapter.normalizeActivity(raw);
        const exists = await prisma.activity.findFirst({
          where: {
            userId: conn.userId,
            externalActivityId: normalized.externalActivityId,
          },
          select: { id: true },
        });
        if (exists) {
          skippedDuplicates += 1;
          continue;
        }
        await prisma.activity.create({
          data: {
            userId: conn.userId,
            connectionId: conn.id,
            source: ActivitySource.Strava,
            externalActivityId: normalized.externalActivityId,
            activityDate: normalized.activityDate,
            activityType: normalized.activityType,
            distance: normalized.distance,
            duration: normalized.duration,
            movingTime: normalized.movingTime,
            averagePace: normalized.averagePace,
            averageHeartRate: normalized.averageHeartRate,
            cadence: normalized.cadence,
            elevationGain: normalized.elevationGain,
            calories: normalized.calories,
            reviewFlag: ReviewFlag.Imported,
          },
        });
        importedCount += 1;
      }
    } else {
      const adapter = getSportwatchAdapter(conn.provider);
      const accessToken = decryptToken(conn.accessTokenEncrypted);
      await adapter.fetchActivities(accessToken, conn.lastSyncAt);
    }

    const now = new Date();
    await prisma.sportwatchConnection.update({
      where: { id: conn.id },
      data: {
        status: ConnectionStatus.Connected,
        lastSyncAt: now,
        lastError: null,
        isSimulation: false,
      },
    });

    return {
      connectionId: conn.id,
      provider: conn.provider,
      imported_count: importedCount,
      skipped_duplicates: skippedDuplicates,
      is_simulation_mode: false,
      lastSyncAt: now.toISOString(),
    };
  } catch (err) {
    const errMessage = err instanceof Error ? err.message : 'Gagal melakukan sinkronisasi.';
    // Never log raw token values (NFR-08)
    await prisma.sportwatchConnection.update({
      where: { id: conn.id },
      data: {
        status: ConnectionStatus.Error,
        lastError: errMessage,
      },
    });

    await prisma.notification.create({
      data: {
        userId: conn.userId,
        type: 'sportwatch_sync_error',
        title: `Sinkronisasi ${conn.provider} Gagal`,
        message: `Terjadi kendala saat menyinkronkan data: ${errMessage}. Data lama tetap aman.`,
        relatedEntityType: 'sportwatch',
        relatedEntityId: conn.id,
      },
    });

    if (err instanceof AppError) throw err;
    throw new AppError(502, 'SYNC_FAILED', `Sinkronisasi ${conn.provider} gagal: ${errMessage}`);
  }
}

export async function importWatchFile(userId: number, filename: string, content: string) {
  const parsed = parseWatchActivityFile(filename, content);
  const { normalized, source, format } = parsed;

  const existing = await prisma.activity.findFirst({
    where: {
      userId,
      externalActivityId: normalized.externalActivityId,
    },
    select: { id: true },
  });

  if (existing) {
    return {
      skipped_duplicate: true,
      activity_id: existing.id,
      source,
      format,
      activity: normalized,
    };
  }

  const created = await prisma.activity.create({
    data: {
      userId,
      source,
      externalActivityId: normalized.externalActivityId,
      activityDate: normalized.activityDate,
      activityType: normalized.activityType,
      distance: normalized.distance,
      duration: normalized.duration,
      movingTime: normalized.movingTime,
      averagePace: normalized.averagePace,
      averageHeartRate: normalized.averageHeartRate,
      cadence: normalized.cadence,
      elevationGain: normalized.elevationGain,
      calories: normalized.calories,
      reviewFlag: ReviewFlag.Imported,
    },
    select: { id: true },
  });

  return {
    skipped_duplicate: false,
    activity_id: created.id,
    source,
    format,
    activity: normalized,
  };
}

export async function disconnectConnection(connectionId: number, actor: AuthenticatedUser) {
  const conn = await prisma.sportwatchConnection.findUnique({ where: { id: connectionId } });
  if (!conn) throw new AppError(404, 'NOT_FOUND', 'Koneksi Sportwatch tidak ditemukan.');
  assertOwnership(conn.userId, actor);

  if (conn.provider === SportwatchProvider.Strava && conn.accessTokenEncrypted) {
    try {
      const adapter = getSportwatchAdapter(conn.provider);
      const token = decryptToken(conn.accessTokenEncrypted);
      await adapter.revokeToken(token);
    } catch {
      // Tetap cabut token lokal meskipun panggilan revokasi provider gagal sementara
    }
  }

  // Non-destructive disconnect (FR-12, BR-16): clear tokens, NEVER delete existing activities
  const updated = await prisma.sportwatchConnection.update({
    where: { id: conn.id },
    data: {
      status: ConnectionStatus.Disconnected,
      accessTokenEncrypted: null,
      refreshTokenEncrypted: null,
      tokenExpiry: null,
      lastError: null,
    },
    select: {
      id: true,
      provider: true,
      status: true,
      _count: { select: { activities: true } },
    },
  });

  return {
    id: updated.id,
    provider: updated.provider,
    status: updated.status,
    preservedActivitiesCount: updated._count.activities,
  };
}
