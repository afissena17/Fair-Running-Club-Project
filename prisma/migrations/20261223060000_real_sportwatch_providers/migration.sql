-- Add real self-service sportwatch providers and watch file source (non-destructive)
ALTER TYPE "SportwatchProvider" ADD VALUE IF NOT EXISTS 'IntervalsIcu';
ALTER TYPE "SportwatchProvider" ADD VALUE IF NOT EXISTS 'Strava';
ALTER TYPE "ActivitySource" ADD VALUE IF NOT EXISTS 'IntervalsIcu';
ALTER TYPE "ActivitySource" ADD VALUE IF NOT EXISTS 'Strava';
ALTER TYPE "ActivitySource" ADD VALUE IF NOT EXISTS 'WatchFile';

