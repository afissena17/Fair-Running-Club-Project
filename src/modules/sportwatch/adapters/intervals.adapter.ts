import { ActivitySource } from '@prisma/client';
import { AppError } from '@/lib/errors';
import type { NormalizedActivity } from '../types';

export interface IntervalsRawActivity {
  id: string | number;
  start_date_local?: string;
  start_date?: string;
  type?: string;
  name?: string;
  distance?: number | null; // meters
  elapsed_time?: number | null; // seconds
  moving_time?: number | null; // seconds
  average_heartrate?: number | null;
  average_cadence?: number | null; // single-leg or full spm
  total_elevation_gain?: number | null; // meters
  calories?: number | null;
  source?: string | null; // e.g. 'GARMIN_CONNECT', 'COROS', 'STRAVA'
  device_name?: string | null;
}

function buildAuthHeader(apiKey: string): string {
  return `Basic ${Buffer.from(`API_KEY:${apiKey.trim()}`).toString('base64')}`;
}

export async function verifyIntervalsCredentials(
  athleteId: string,
  apiKey: string
): Promise<{ athleteId: string; name: string }> {
  const cleanId = athleteId.trim() || '0';
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new AppError(400, 'INVALID_API_KEY', 'API Key Intervals.icu wajib diisi.');
  }

  const res = await fetch(
    `https://intervals.icu/api/v1/athlete/${encodeURIComponent(cleanId)}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: buildAuthHeader(cleanKey),
      },
      cache: 'no-store',
    }
  );

  if (res.status === 401 || res.status === 403) {
    throw new AppError(
      401,
      'INVALID_INTERVALS_CREDENTIALS',
      'Athlete ID atau API Key Intervals.icu tidak valid. Periksa kembali di Settings > Developer Settings.'
    );
  }

  if (!res.ok) {
    throw new AppError(
      502,
      'INTERVALS_API_ERROR',
      `Gagal memverifikasi akun Intervals.icu (HTTP ${res.status}).`
    );
  }

  const json = (await res.json()) as { id?: string | number; name?: string };
  return {
    athleteId: String(json.id ?? cleanId),
    name: String(json.name ?? 'Athlete'),
  };
}

export async function fetchIntervalsActivities(
  athleteId: string,
  apiKey: string,
  since?: Date | null
): Promise<IntervalsRawActivity[]> {
  const cleanId = athleteId.trim() || '0';
  const oldestDate = since
    ? new Date(since.getTime() - 2 * 24 * 60 * 60 * 1000)
    : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const newestDate = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const oldest = oldestDate.toISOString().slice(0, 10);
  const newest = newestDate.toISOString().slice(0, 10);

  const url = `https://intervals.icu/api/v1/athlete/${encodeURIComponent(cleanId)}/activities?oldest=${oldest}&newest=${newest}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: buildAuthHeader(apiKey),
    },
    cache: 'no-store',
  });

  if (res.status === 401 || res.status === 403) {
    throw new AppError(
      401,
      'INVALID_INTERVALS_CREDENTIALS',
      'Akses Intervals.icu ditolak. Periksa API Key Anda di Developer Settings.'
    );
  }

  if (!res.ok) {
    throw new AppError(
      502,
      'INTERVALS_API_ERROR',
      `Gagal mengambil aktivitas dari Intervals.icu (HTTP ${res.status}).`
    );
  }

  const data = (await res.json()) as unknown;
  return Array.isArray(data) ? (data as IntervalsRawActivity[]) : [];
}

export function detectIntervalsSource(raw: IntervalsRawActivity): ActivitySource {
  const hint = `${raw.source ?? ''} ${raw.device_name ?? ''}`.toUpperCase();
  if (hint.includes('GARMIN')) return ActivitySource.Garmin;
  if (hint.includes('COROS')) return ActivitySource.COROS;
  return ActivitySource.IntervalsIcu;
}

export function normalizeIntervalsActivity(raw: IntervalsRawActivity): {
  normalized: NormalizedActivity;
  source: ActivitySource;
} {
  const dateStr = raw.start_date_local ?? raw.start_date ?? new Date().toISOString();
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
    source: detectIntervalsSource(raw),
    normalized: {
      externalActivityId: `intervals-${String(raw.id)}`,
      activityDate: new Date(dateStr),
      activityType: (raw.type || raw.name || 'Run').slice(0, 80),
      distance: distanceKm,
      duration: durationMin,
      movingTime: movingMin,
      averagePace,
      averageHeartRate,
      cadence,
      elevationGain,
      calories,
    },
  };
}

