import crypto from 'crypto';
import { ActivitySource } from '@prisma/client';
import { AppError } from '@/lib/errors';
import type { NormalizedActivity } from './types';

export interface ParsedWatchActivity {
  source: ActivitySource;
  normalized: NormalizedActivity;
  format: 'tcx' | 'gpx';
}

function detectSource(xml: string): ActivitySource {
  const hint = xml.slice(0, 4000).toLowerCase();
  if (hint.includes('garmin')) return ActivitySource.Garmin;
  if (hint.includes('coros')) return ActivitySource.COROS;
  return ActivitySource.WatchFile;
}

function computeFileActivityId(xml: string): string {
  const compact = xml.replace(/\s+/g, ' ').trim();
  const hash = crypto.createHash('sha256').update(compact).digest('hex').slice(0, 24);
  return `file-${hash}`;
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function sumValues(matches: Iterable<string>): number {
  let total = 0;
  for (const m of matches) {
    const v = Number(m);
    if (Number.isFinite(v)) total += v;
  }
  return total;
}

function avgValues(values: number[]): number | null {
  if (values.length === 0) return null;
  const sum = values.reduce((a, b) => a + b, 0);
  return sum / values.length;
}

function parseTcx(xml: string): ParsedWatchActivity {
  const sportMatch = xml.match(/<Activity[^>]*Sport="([^"]+)"/i);
  const idMatch = xml.match(/<Activity[\s\S]*?<Id>([^<]+)<\/Id>/i);
  const lapMatches = [...xml.matchAll(/<Lap\b[\s\S]*?<\/Lap>/gi)].map((m) => m[0]);

  const timeValues = lapMatches
    .map((l) => l.match(/<TotalTimeSeconds>([^<]+)<\/TotalTimeSeconds>/i)?.[1])
    .filter((v): v is string => Boolean(v));
  const distValues = lapMatches
    .map((l) => l.match(/<DistanceMeters>([^<]+)<\/DistanceMeters>/i)?.[1])
    .filter((v): v is string => Boolean(v));
  const calValues = lapMatches
    .map((l) => l.match(/<Calories>([^<]+)<\/Calories>/i)?.[1])
    .filter((v): v is string => Boolean(v));

  let totalTimeSec = sumValues(timeValues);
  let totalDistM = sumValues(distValues);
  const totalCalories = calValues.length > 0 ? Math.round(sumValues(calValues)) : null;

  // Fallback to trackpoints when Lap summaries are absent
  if (totalDistM <= 0) {
    const lastDist = [...xml.matchAll(/<DistanceMeters>([^<]+)<\/DistanceMeters>/gi)].pop();
    if (lastDist) totalDistM = Number(lastDist[1]) || 0;
  }

  const tpTimes = [...xml.matchAll(/<Trackpoint>[\s\S]*?<Time>([^<]+)<\/Time>/gi)]
    .map((m) => Date.parse(m[1]))
    .filter((t) => Number.isFinite(t));
  if (totalTimeSec <= 0 && tpTimes.length >= 2) {
    totalTimeSec = Math.max(0, (tpTimes[tpTimes.length - 1] - tpTimes[0]) / 1000);
  }

  // Heart Rate: prefer Lap AverageHeartRateBpm, fallback to trackpoint average
  const lapHrs = lapMatches
    .map((l) => l.match(/<AverageHeartRateBpm>\s*<Value>([^<]+)<\/Value>/i)?.[1])
    .map(Number)
    .filter((v) => Number.isFinite(v) && v > 0);
  const tpHrs = [...xml.matchAll(/<HeartRateBpm>\s*<Value>([^<]+)<\/Value>/gi)]
    .map((m) => Number(m[1]))
    .filter((v) => Number.isFinite(v) && v > 0);
  const avgHrRaw = avgValues(lapHrs.length > 0 ? lapHrs : tpHrs);

  // Cadence
  const cadValues = [...xml.matchAll(/<(?:ns3:|tpx:)?(?:Run)?Cadence>([^<]+)<\/(?:ns3:|tpx:)?(?:Run)?Cadence>/gi)]
    .map((m) => Number(m[1]))
    .filter((v) => Number.isFinite(v) && v > 0);
  const avgCadRaw = avgValues(cadValues);
  const cadence =
    avgCadRaw === null ? null : Math.round(avgCadRaw < 120 ? avgCadRaw * 2 : avgCadRaw);

  // Elevation Gain from AltitudeMeters
  const alts = [...xml.matchAll(/<AltitudeMeters>([^<]+)<\/AltitudeMeters>/gi)]
    .map((m) => Number(m[1]))
    .filter((v) => Number.isFinite(v));
  let elevGain = 0;
  for (let i = 1; i < alts.length; i++) {
    const diff = alts[i] - alts[i - 1];
    if (diff > 0) elevGain += diff;
  }

  const distanceKm = totalDistM > 0 ? Number((totalDistM / 1000).toFixed(2)) : null;
  const durationMin = totalTimeSec > 0 ? Math.max(1, Math.round(totalTimeSec / 60)) : null;
  const averagePace =
    distanceKm !== null && distanceKm > 0 && totalTimeSec > 0
      ? Number(((totalTimeSec / 60) / distanceKm).toFixed(2))
      : null;

  const parsedDate = idMatch ? new Date(idMatch[1].trim()) : new Date(tpTimes[0] ?? Date.now());
  const activityDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

  return {
    format: 'tcx',
    source: detectSource(xml),
    normalized: {
      externalActivityId: computeFileActivityId(xml),
      activityDate,
      activityType: (sportMatch?.[1] || 'Running').slice(0, 80),
      distance: distanceKm,
      duration: durationMin,
      movingTime: durationMin,
      averagePace,
      averageHeartRate: avgHrRaw !== null ? Math.round(avgHrRaw) : null,
      cadence,
      elevationGain: alts.length >= 2 ? Number(elevGain.toFixed(1)) : null,
      calories: totalCalories && totalCalories > 0 ? totalCalories : null,
    },
  };
}

function parseGpx(xml: string): ParsedWatchActivity {
  const nameMatch = xml.match(/<trk>[\s\S]*?<name>([^<]+)<\/name>/i);
  const typeMatch = xml.match(/<trk>[\s\S]*?<type>([^<]+)<\/type>/i);

  const trkpts = [...xml.matchAll(/<trkpt\s+[^>]*?lat="([^"]+)"[^>]*?lon="([^"]+)"[^>]*>([\s\S]*?)<\/trkpt>/gi)];
  const trkptsAlt =
    trkpts.length > 0
      ? trkpts
      : [...xml.matchAll(/<trkpt\s+[^>]*?lon="([^"]+)"[^>]*?lat="([^"]+)"[^>]*>([\s\S]*?)<\/trkpt>/gi)].map(
          (m) => {
            const copy = [...m] as unknown as RegExpMatchArray;
            copy[1] = m[2];
            copy[2] = m[1];
            return copy;
          }
        );

  if (trkptsAlt.length === 0) {
    throw new AppError(
      400,
      'INVALID_WATCH_FILE',
      'File GPX tidak berisi titik lokasi (<trkpt>). Pastikan file diekspor langsung dari jam atau Garmin Connect.'
    );
  }

  let totalDistM = 0;
  let elevGain = 0;
  let prevLat: number | null = null;
  let prevLon: number | null = null;
  let prevEle: number | null = null;
  let firstTimeMs: number | null = null;
  let lastTimeMs: number | null = null;
  const hrs: number[] = [];
  const cads: number[] = [];

  for (const pt of trkptsAlt) {
    const lat = Number(pt[1]);
    const lon = Number(pt[2]);
    const body = pt[3] ?? '';

    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      if (prevLat !== null && prevLon !== null) {
        totalDistM += haversineMeters(prevLat, prevLon, lat, lon);
      }
      prevLat = lat;
      prevLon = lon;
    }

    const eleMatch = body.match(/<ele>([^<]+)<\/ele>/i);
    if (eleMatch) {
      const ele = Number(eleMatch[1]);
      if (Number.isFinite(ele)) {
        if (prevEle !== null && ele > prevEle) elevGain += ele - prevEle;
        prevEle = ele;
      }
    }

    const timeMatch = body.match(/<time>([^<]+)<\/time>/i);
    if (timeMatch) {
      const t = Date.parse(timeMatch[1]);
      if (Number.isFinite(t)) {
        if (firstTimeMs === null || t < firstTimeMs) firstTimeMs = t;
        if (lastTimeMs === null || t > lastTimeMs) lastTimeMs = t;
      }
    }

    const hrMatch = body.match(/<(?:[\w-]+:)?hr>([^<]+)<\/(?:[\w-]+:)?hr>/i);
    if (hrMatch) {
      const hr = Number(hrMatch[1]);
      if (Number.isFinite(hr) && hr > 0) hrs.push(hr);
    }

    const cadMatch = body.match(/<(?:[\w-]+:)?cad>([^<]+)<\/(?:[\w-]+:)?cad>/i);
    if (cadMatch) {
      const cad = Number(cadMatch[1]);
      if (Number.isFinite(cad) && cad > 0) cads.push(cad);
    }
  }

  const totalTimeSec =
    firstTimeMs !== null && lastTimeMs !== null && lastTimeMs > firstTimeMs
      ? (lastTimeMs - firstTimeMs) / 1000
      : 0;
  const distanceKm = totalDistM > 0 ? Number((totalDistM / 1000).toFixed(2)) : null;
  const durationMin = totalTimeSec > 0 ? Math.max(1, Math.round(totalTimeSec / 60)) : null;
  const averagePace =
    distanceKm !== null && distanceKm > 0 && totalTimeSec > 0
      ? Number(((totalTimeSec / 60) / distanceKm).toFixed(2))
      : null;

  const avgHr = avgValues(hrs);
  const avgCad = avgValues(cads);
  const cadence = avgCad === null ? null : Math.round(avgCad < 120 ? avgCad * 2 : avgCad);

  return {
    format: 'gpx',
    source: detectSource(xml),
    normalized: {
      externalActivityId: computeFileActivityId(xml),
      activityDate: firstTimeMs !== null ? new Date(firstTimeMs) : new Date(),
      activityType: (typeMatch?.[1] || nameMatch?.[1] || 'Running').slice(0, 80),
      distance: distanceKm,
      duration: durationMin,
      movingTime: durationMin,
      averagePace,
      averageHeartRate: avgHr !== null ? Math.round(avgHr) : null,
      cadence,
      elevationGain: prevEle !== null ? Number(elevGain.toFixed(1)) : null,
      calories: null,
    },
  };
}

export function parseWatchActivityFile(filename: string, xmlContent: string): ParsedWatchActivity {
  const lower = filename.trim().toLowerCase();
  const trimmed = xmlContent.trim();

  if (!trimmed) {
    throw new AppError(400, 'INVALID_WATCH_FILE', 'File aktivitas kosong.');
  }

  if (lower.endsWith('.tcx') || /<TrainingCenterDatabase\b/i.test(trimmed)) {
    if (!/<Activity\b/i.test(trimmed)) {
      throw new AppError(
        400,
        'INVALID_WATCH_FILE',
        'Struktur file TCX tidak valid (elemen <Activity> tidak ditemukan).'
      );
    }
    return parseTcx(trimmed);
  }

  if (lower.endsWith('.gpx') || /<gpx\b/i.test(trimmed)) {
    return parseGpx(trimmed);
  }

  throw new AppError(
    400,
    'INVALID_WATCH_FILE',
    'Format file tidak didukung. Gunakan file .tcx atau .gpx hasil ekspor dari Garmin Connect, COROS, atau aplikasi jam Anda.'
  );
}

