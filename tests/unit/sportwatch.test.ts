import { describe, expect, it } from 'vitest';
import { ActivitySource, SportwatchProvider } from '@prisma/client';
import { parseProviderParam } from '@/modules/sportwatch/adapters/factory';
import { normalizeIntervalsActivity } from '@/modules/sportwatch/adapters/intervals.adapter';
import { LiveSportwatchAdapter } from '@/modules/sportwatch/adapters/live.adapter';
import { normalizeStravaActivity } from '@/modules/sportwatch/adapters/strava.adapter';
import { parseWatchActivityFile } from '@/modules/sportwatch/file-parser';
import { createOAuthState, verifyOAuthState } from '@/modules/sportwatch/service';

const SECRET = 'test-oauth-state-secret-key-123456';

const SAMPLE_GARMIN_TCX = `<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase>
  <Activities>
    <Activity Sport="Running">
      <Id>2026-12-23T06:00:00.000Z</Id>
      <Creator><Name>Garmin Forerunner 265</Name></Creator>
      <Lap StartTime="2026-12-23T06:00:00.000Z">
        <TotalTimeSeconds>1800</TotalTimeSeconds>
        <DistanceMeters>5000</DistanceMeters>
        <Calories>360</Calories>
        <AverageHeartRateBpm><Value>152</Value></AverageHeartRateBpm>
        <Track>
          <Trackpoint><AltitudeMeters>10</AltitudeMeters><Extensions><ns3:TPX><ns3:RunCadence>88</ns3:RunCadence></ns3:TPX></Extensions></Trackpoint>
          <Trackpoint><AltitudeMeters>25</AltitudeMeters><Extensions><ns3:TPX><ns3:RunCadence>90</ns3:RunCadence></ns3:TPX></Extensions></Trackpoint>
        </Track>
      </Lap>
    </Activity>
  </Activities>
</TrainingCenterDatabase>`;

const SAMPLE_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx creator="COROS PACE 3">
  <trk>
    <name>Morning Easy Run</name>
    <type>running</type>
    <trkseg>
      <trkpt lat="-0.924000" lon="100.351000"><ele>5</ele><time>2026-12-23T06:00:00Z</time><extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>140</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions></trkpt>
      <trkpt lat="-0.933000" lon="100.351000"><ele>15</ele><time>2026-12-23T06:06:00Z</time><extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>150</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions></trkpt>
    </trkseg>
  </trk>
</gpx>`;

describe('real sportwatch adapters, watch file parsers & OAuth CSRF state', () => {
  it('normalizes Intervals.icu Garmin activity and preserves null fields (BR-14)', () => {
    const res = normalizeIntervalsActivity({
      id: 'i999111',
      start_date_local: '2026-12-23T06:05:00',
      type: 'Run',
      distance: 10000,
      elapsed_time: 3000,
      moving_time: 2950,
      average_heartrate: 158,
      average_cadence: 89,
      total_elevation_gain: null,
      calories: null,
      source: 'GARMIN_CONNECT',
    });
    expect(res.source).toBe(ActivitySource.Garmin);
    expect(res.normalized.externalActivityId).toBe('intervals-i999111');
    expect(res.normalized.distance).toBe(10);
    expect(res.normalized.cadence).toBe(178);
    expect(res.normalized.elevationGain).toBeNull();
    expect(res.normalized.calories).toBeNull();
  });

  it('normalizes Strava activity accurately and preserves null fields', () => {
    const n = normalizeStravaActivity({
      id: 12345678,
      sport_type: 'Run',
      start_date_local: '2026-12-23T06:00:00Z',
      distance: 5200,
      elapsed_time: 1800,
      moving_time: 1740,
      average_heartrate: 149,
      average_cadence: 86,
      total_elevation_gain: 18.4,
    });
    expect(n.externalActivityId).toBe('strava-12345678');
    expect(n.distance).toBe(5.2);
    expect(n.cadence).toBe(172);
    expect(n.calories).toBeNull();
  });

  it('parses Garmin TCX and COROS GPX watch files deterministically', () => {
    const tcx1 = parseWatchActivityFile('morning.tcx', SAMPLE_GARMIN_TCX);
    const tcx2 = parseWatchActivityFile('morning_copy.tcx', SAMPLE_GARMIN_TCX);
    expect(tcx1.source).toBe(ActivitySource.Garmin);
    expect(tcx1.normalized.distance).toBe(5);
    expect(tcx1.normalized.duration).toBe(30);
    expect(tcx1.normalized.averageHeartRate).toBe(152);
    expect(tcx1.normalized.cadence).toBe(178);
    expect(tcx1.normalized.elevationGain).toBe(15);
    expect(tcx1.normalized.calories).toBe(360);
    expect(tcx1.normalized.externalActivityId).toBe(tcx2.normalized.externalActivityId);

    const gpx = parseWatchActivityFile('easy.gpx', SAMPLE_GPX);
    expect(gpx.source).toBe(ActivitySource.COROS);
    expect(gpx.normalized.distance).toBeCloseTo(1, 1);
    expect(gpx.normalized.duration).toBe(6);
    expect(gpx.normalized.averageHeartRate).toBe(145);
    expect(gpx.normalized.cadence).toBeNull();
    expect(gpx.normalized.calories).toBeNull();
  });

  it('validates HMAC OAuth state and rejects tampering or mismatched user/provider', () => {
    const state = createOAuthState(7, SportwatchProvider.Strava, SECRET);
    expect(verifyOAuthState(state, 7, SportwatchProvider.Strava, SECRET)).toBe(true);
    expect(verifyOAuthState(state, 8, SportwatchProvider.Strava, SECRET)).toBe(false);
    expect(verifyOAuthState(state, 7, SportwatchProvider.Garmin, SECRET)).toBe(false);
    expect(verifyOAuthState(state + 'tamper', 7, SportwatchProvider.Strava, SECRET)).toBe(false);
  });

  it('LiveSportwatchAdapter rejects unconfigured B2B credentials with 503', async () => {
    const prevId = process.env.GARMIN_CLIENT_ID;
    const prevSec = process.env.GARMIN_CLIENT_SECRET;
    delete process.env.GARMIN_CLIENT_ID;
    delete process.env.GARMIN_CLIENT_SECRET;
    try {
      const live = new LiveSportwatchAdapter(SportwatchProvider.Garmin);
      expect(live.isSimulation).toBe(false);
      await expect(live.getAuthorizationUrl('abc')).rejects.toThrowError(/belum tersedia/);
    } finally {
      if (prevId !== undefined) process.env.GARMIN_CLIENT_ID = prevId;
      if (prevSec !== undefined) process.env.GARMIN_CLIENT_SECRET = prevSec;
    }
  });

  it('parses provider parameter safely for real providers', () => {
    expect(parseProviderParam('intervals')).toBe(SportwatchProvider.IntervalsIcu);
    expect(parseProviderParam('strava')).toBe(SportwatchProvider.Strava);
    expect(parseProviderParam('garmin')).toBe(SportwatchProvider.Garmin);
    expect(parseProviderParam('COROS')).toBe(SportwatchProvider.COROS);
    expect(() => parseProviderParam('unknownwatch')).toThrow();
  });
});
