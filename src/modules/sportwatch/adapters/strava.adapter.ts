import { SportwatchProvider } from '@prisma/client';
import { AppError } from '@/lib/errors';
import type {
  NormalizedActivity,
  ProviderTokenSet,
  RawProviderActivity,
  SportwatchProviderAdapter,
} from '../types';

export interface StravaRawActivity {
  id: number;
  name?: string;
  sport_type?: string;
  type?: string;
  start_date?: string;
  start_date_local?: string;
  distance?: number | null; // meters
  elapsed_time?: number | null; // seconds
  moving_time?: number | null; // seconds
  average_heartrate?: number | null;
  average_cadence?: number | null;
  total_elevation_gain?: number | null;
  calories?: number | null;
}

export function isStravaConfigured(): boolean {
  const id = (process.env.STRAVA_CLIENT_ID ?? '').trim();
  const secret = (process.env.STRAVA_CLIENT_SECRET ?? '').trim();
  return id.length > 0 && secret.length > 0;
}

function getStravaCredentials(): { clientId: string; clientSecret: string; redirectUri: string } {
  const clientId = (process.env.STRAVA_CLIENT_ID ?? '').trim();
  const clientSecret = (process.env.STRAVA_CLIENT_SECRET ?? '').trim();
  if (!clientId || !clientSecret) {
    throw new AppError(
      503,
      'STRAVA_NOT_CONFIGURED',
      'Kredensial Strava belum diisi. Isi STRAVA_CLIENT_ID dan STRAVA_CLIENT_SECRET di file .env (buat di https://www.strava.com/settings/api), lalu restart server.'
    );
  }
  const appUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  return {
    clientId,
    clientSecret,
    redirectUri: `${appUrl}/api/v1/sportwatch/providers/strava/callback`,
  };
}

export async function refreshStravaToken(refreshToken: string): Promise<ProviderTokenSet> {
  const { clientId, clientSecret } = getStravaCredentials();
  const res = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!res.ok) {
    throw new AppError(
      401,
      'STRAVA_REFRESH_FAILED',
      `Gagal memperbarui token Strava (HTTP ${res.status}). Silakan hubungkan ulang akun Strava Anda.`
    );
  }

  const json = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_at?: number;
    athlete?: { id?: number };
  };

  return {
    providerUserId: String(json.athlete?.id ?? ''),
    accessToken: json.access_token,
    refreshToken: json.refresh_token ?? refreshToken,
    tokenExpiry: json.expires_at ? new Date(json.expires_at * 1000) : null,
  };
}

export function normalizeStravaActivity(raw: StravaRawActivity): NormalizedActivity {
  const distanceKm =
    typeof raw.distance === 'number' && raw.distance > 0
      ? Number((raw.distance / 1000).toFixed(2))
      : null;
  const elapsedSec =
    typeof raw.elapsed_time === 'number' && raw.elapsed_time > 0 ? raw.elapsed_time : null;
  const movingSec =
    typeof raw.moving_time === 'number' && raw.moving_time > 0 ? raw.moving_time : elapsedSec;

  const durationMin = elapsedSec !== null ? Math.max(1, Math.round(elapsedSec / 60)) : null;
  const movingMin = movingSec !== null ? Math.max(1, Math.round(movingSec / 60)) : null;
  const averagePace =
    distanceKm !== null && distanceKm > 0 && movingSec !== null
      ? Number(((movingSec / 60) / distanceKm).toFixed(2))
      : null;

  const rawCad =
    typeof raw.average_cadence === 'number' && raw.average_cadence > 0
      ? raw.average_cadence
      : null;
  const cadence = rawCad === null ? null : Math.round(rawCad < 120 ? rawCad * 2 : rawCad);

  const averageHeartRate =
    typeof raw.average_heartrate === 'number' && raw.average_heartrate > 0
      ? Math.round(raw.average_heartrate)
      : null;

  const elevationGain =
    typeof raw.total_elevation_gain === 'number' && raw.total_elevation_gain >= 0
      ? Number(raw.total_elevation_gain.toFixed(1))
      : null;

  const calories =
    typeof raw.calories === 'number' && raw.calories > 0 ? Math.round(raw.calories) : null;

  return {
    externalActivityId: `strava-${raw.id}`,
    activityDate: new Date(raw.start_date_local ?? raw.start_date ?? new Date().toISOString()),
    activityType: (raw.sport_type || raw.type || raw.name || 'Run').slice(0, 80),
    distance: distanceKm,
    duration: durationMin,
    movingTime: movingMin,
    averagePace,
    averageHeartRate,
    cadence,
    elevationGain,
    calories,
  };
}

export class StravaSportwatchAdapter implements SportwatchProviderAdapter {
  public readonly provider = SportwatchProvider.Strava;
  public readonly isSimulation = false;

  async getAuthorizationUrl(state: string): Promise<string> {
    const { clientId, redirectUri } = getStravaCredentials();
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      approval_prompt: 'auto',
      scope: 'read,activity:read_all',
      state,
    });
    return `https://www.strava.com/oauth/authorize?${params.toString()}`;
  }

  async exchangeCodeForToken(code: string): Promise<ProviderTokenSet> {
    const { clientId, clientSecret } = getStravaCredentials();
    const res = await fetch('https://www.strava.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new AppError(
        502,
        'STRAVA_TOKEN_ERROR',
        `Penukaran token Strava gagal (HTTP ${res.status}): ${errText.slice(0, 160)}`
      );
    }

    const json = (await res.json()) as {
      access_token: string;
      refresh_token?: string;
      expires_at?: number;
      athlete?: { id?: number };
    };

    return {
      providerUserId: String(json.athlete?.id ?? ''),
      accessToken: json.access_token,
      refreshToken: json.refresh_token ?? null,
      tokenExpiry: json.expires_at ? new Date(json.expires_at * 1000) : null,
    };
  }

  async fetchActivities(accessToken: string, since?: Date | null): Promise<RawProviderActivity[]> {
    const params = new URLSearchParams({ per_page: '30' });
    if (since) {
      const afterEpoch = Math.max(0, Math.floor(since.getTime() / 1000) - 86400);
      params.set('after', String(afterEpoch));
    }

    const res = await fetch(
      `https://www.strava.com/api/v3/athlete/activities?${params.toString()}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      }
    );

    if (res.status === 401 || res.status === 403) {
      throw new AppError(
        401,
        'STRAVA_UNAUTHORIZED',
        'Token Strava tidak valid atau telah dicabut. Hubungkan ulang akun Strava Anda.'
      );
    }

    if (!res.ok) {
      throw new AppError(
        502,
        'STRAVA_API_ERROR',
        `Gagal mengambil aktivitas dari Strava (HTTP ${res.status}).`
      );
    }

    const rows = (await res.json()) as StravaRawActivity[];
    return (Array.isArray(rows) ? rows : []).map((raw) => {
      const n = normalizeStravaActivity(raw);
      return {
        externalId: n.externalActivityId,
        activityDate: n.activityDate.toISOString(),
        activityType: n.activityType,
        distanceKm: n.distance,
        durationMin: n.duration,
        movingTimeMin: n.movingTime,
        averagePace: n.averagePace,
        averageHeartRate: n.averageHeartRate,
        cadence: n.cadence,
        elevationGain: n.elevationGain,
        calories: n.calories,
      };
    });
  }

  normalizeActivity(raw: RawProviderActivity): NormalizedActivity {
    return {
      externalActivityId: raw.externalId,
      activityDate: new Date(raw.activityDate),
      activityType: raw.activityType,
      distance: raw.distanceKm ?? null,
      duration: raw.durationMin ?? null,
      movingTime: raw.movingTimeMin ?? null,
      averagePace: raw.averagePace ?? null,
      averageHeartRate: raw.averageHeartRate ?? null,
      cadence: raw.cadence ?? null,
      elevationGain: raw.elevationGain ?? null,
      calories: raw.calories ?? null,
    };
  }

  async revokeToken(accessToken: string): Promise<void> {
    await fetch('https://www.strava.com/oauth/deauthorize', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    }).catch(() => undefined);
  }
}

