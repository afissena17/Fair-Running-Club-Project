import { SportwatchProvider } from '@prisma/client';
import { AppError } from '@/lib/errors';
import type {
  NormalizedActivity,
  ProviderTokenSet,
  RawProviderActivity,
  SportwatchProviderAdapter,
} from '../types';

/**
 * Adapter B2B resmi langsung ke Garmin Health / COROS Partner Portal.
 * Tidak memakai mode mock; untuk akses individu/klub gunakan Intervals.icu, Strava OAuth, atau impor file .tcx/.gpx.
 */
export class LiveSportwatchAdapter implements SportwatchProviderAdapter {
  public readonly provider: SportwatchProvider;
  public readonly isSimulation = false;

  constructor(provider: SportwatchProvider) {
    this.provider = provider;
  }

  private assertConfigured(): void {
    const isGarmin = this.provider === SportwatchProvider.Garmin;
    const clientId = isGarmin ? process.env.GARMIN_CLIENT_ID : process.env.COROS_CLIENT_ID;
    const clientSecret = isGarmin ? process.env.GARMIN_CLIENT_SECRET : process.env.COROS_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new AppError(
        503,
        'PROVIDER_NOT_CONFIGURED',
        `Kredensial partner B2B ${this.provider} belum tersedia. Hubungkan ${this.provider} melalui jembatan gratis Intervals.icu, Strava OAuth, atau impor file .tcx/.gpx.`
      );
    }
  }

  async getAuthorizationUrl(_state: string): Promise<string> {
    this.assertConfigured();
    throw new AppError(
      503,
      'LIVE_ADAPTER_PENDING_APPROVAL',
      `Endpoint OAuth partner B2B ${this.provider} memerlukan verifikasi kontrak developer portal.`
    );
  }

  async exchangeCodeForToken(_code: string): Promise<ProviderTokenSet> {
    this.assertConfigured();
    throw new AppError(
      503,
      'LIVE_ADAPTER_PENDING_APPROVAL',
      `Penukaran token partner B2B ${this.provider} belum diaktifkan.`
    );
  }

  async fetchActivities(_accessToken: string): Promise<RawProviderActivity[]> {
    this.assertConfigured();
    throw new AppError(
      503,
      'LIVE_ADAPTER_PENDING_APPROVAL',
      `Fetch aktivitas partner B2B ${this.provider} belum diaktifkan.`
    );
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

  async revokeToken(_accessToken: string): Promise<void> {
    this.assertConfigured();
  }
}
