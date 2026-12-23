import { SportwatchProvider } from '@prisma/client';
import { AppError } from '@/lib/errors';
import type { SportwatchProviderAdapter } from '../types';
import { LiveSportwatchAdapter } from './live.adapter';
import { StravaSportwatchAdapter } from './strava.adapter';

export function parseProviderParam(raw: string): SportwatchProvider {
  const lowered = raw.trim().toLowerCase();
  if (lowered === 'intervals' || lowered === 'intervalsicu' || lowered === 'intervals-icu') {
    return SportwatchProvider.IntervalsIcu;
  }
  if (lowered === 'strava') return SportwatchProvider.Strava;
  if (lowered === 'garmin') return SportwatchProvider.Garmin;
  if (lowered === 'coros') return SportwatchProvider.COROS;
  throw new AppError(
    400,
    'INVALID_PROVIDER',
    'Provider Sportwatch harus intervals, strava, garmin, atau coros.'
  );
}

export function getSportwatchAdapter(provider: SportwatchProvider): SportwatchProviderAdapter {
  if (provider === SportwatchProvider.Strava) {
    return new StravaSportwatchAdapter();
  }
  return new LiveSportwatchAdapter(provider);
}
