import { SportwatchProvider } from '@prisma/client';

export interface ProviderTokenSet {
  providerUserId: string;
  accessToken: string;
  refreshToken: string | null;
  tokenExpiry: Date | null;
}

export interface RawProviderActivity {
  externalId: string;
  activityDate: string; // ISO string
  activityType: string;
  distanceKm?: number | null;
  durationMin?: number | null;
  movingTimeMin?: number | null;
  averagePace?: number | null;
  averageHeartRate?: number | null;
  cadence?: number | null;
  elevationGain?: number | null;
  calories?: number | null;
}

export interface NormalizedActivity {
  externalActivityId: string;
  activityDate: Date;
  activityType: string;
  distance: number | null;
  duration: number | null;
  movingTime: number | null;
  averagePace: number | null;
  averageHeartRate: number | null;
  cadence: number | null;
  elevationGain: number | null;
  calories: number | null;
}

export interface SportwatchProviderAdapter {
  readonly provider: SportwatchProvider;
  readonly isSimulation: boolean;
  getAuthorizationUrl(state: string): Promise<string>;
  exchangeCodeForToken(code: string): Promise<ProviderTokenSet>;
  fetchActivities(accessToken: string, since?: Date | null): Promise<RawProviderActivity[]>;
  normalizeActivity(raw: RawProviderActivity): NormalizedActivity;
  revokeToken(accessToken: string): Promise<void>;
}
