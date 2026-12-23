'use client';

import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';

interface ConnectionItem {
  id: number | null;
  provider: 'IntervalsIcu' | 'Strava';
  providerUserId: string | null;
  status: 'Connected' | 'Disconnected' | 'Error';
  lastSyncAt: string | null;
  lastError: string | null;
  isSimulation: boolean;
  syncedActivitiesCount: number;
}

interface SyncedActivity {
  id: number;
  activityDate: string;
  activityType: string;
  source: string;
  distance: number | null;
  duration: number | null;
  averagePace: number | null;
  cadence: number | null;
  calories: number | null;
  reviewFlag: string;
}

function connBadge(status: ConnectionItem['status']) {
  if (status === 'Connected') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  if (status === 'Error') return 'bg-red-50 text-red-700 border border-red-200';
  return 'bg-[#F6F5F1] text-[#525860] border border-[#E4E1D8]';
}

export function SportwatchClient() {
  const [stravaConfigured, setStravaConfigured] = useState(false);
  const [cronInfo, setCronInfo] = useState<{ intervalMinutes: number; lastRunAt: string | null } | null>(null);
  const [connections, setConnections] = useState<ConnectionItem[]>([]);
  const [activities, setActivities] = useState<SyncedActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Intervals.icu form state
  const [athleteId, setAthleteId] = useState('0');
  const [apiKey, setApiKey] = useState('');

  // File import state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, aRes, sRes] = await Promise.all([
        fetch('/api/v1/sportwatch/connections', { cache: 'no-store' }),
        fetch('/api/v1/activities', { cache: 'no-store' }),
        fetch('/api/v1/cron/sportwatch-sync', { cache: 'no-store' }),
      ]);
      const cJson = await cRes.json();
      const aJson = await aRes.json();
      if (sRes.ok) {
        const sJson = await sRes.json();
        setCronInfo({
          intervalMinutes: Number(sJson.data.intervalMinutes ?? 60),
          lastRunAt: sJson.data.lastRunAt ?? null,
        });
      }
      if (cRes.ok) {
        setStravaConfigured(Boolean(cJson.data.stravaConfigured));
        setConnections(cJson.data.connections as ConnectionItem[]);
      }
      if (aRes.ok) {
        setActivities((aJson.data as SyncedActivity[]).filter((a) => a.source !== 'Manual'));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get('connected');
    const err = params.get('error');
    if (connected) {
      setFeedback({ type: 'ok', text: `Akun ${connected} berhasil terhubung. Klik Sinkronkan Sekarang untuk menarik aktivitas.` });
    } else if (err) {
      setFeedback({ type: 'err', text: err });
    }
    void loadAll();
  }, [loadAll]);

  async function handleConnectIntervals(e: FormEvent) {
    e.preventDefault();
    setBusyKey('IntervalsIcu');
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/sportwatch/providers/intervals/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          athlete_id: athleteId.trim() || '0',
          api_key: apiKey.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal menghubungkan Intervals.icu.' });
        return;
      }
      setApiKey('');
      setFeedback({ type: 'ok', text: json.data.message });
      await loadAll();
    } catch {
      setFeedback({ type: 'err', text: 'Tidak dapat terhubung ke server.' });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleConnectStrava() {
    setBusyKey('Strava');
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/sportwatch/providers/strava/connect', {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memulai OAuth Strava.' });
        return;
      }
      window.location.href = json.data.authorization_url;
    } catch {
      setFeedback({ type: 'err', text: 'Tidak dapat terhubung ke server.' });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleSync(conn: ConnectionItem) {
    if (!conn.id) return;
    setBusyKey(conn.provider);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/sportwatch/connections/${conn.id}/sync`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Sinkronisasi gagal.' });
        await loadAll();
        return;
      }
      setFeedback({ type: 'ok', text: json.data.message });
      await loadAll();
    } catch {
      setFeedback({ type: 'err', text: 'Gangguan jaringan saat sinkronisasi.' });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDisconnect(conn: ConnectionItem) {
    if (!conn.id) return;
    setBusyKey(conn.provider);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/sportwatch/connections/${conn.id}/disconnect`, {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal memutus koneksi.' });
        return;
      }
      setFeedback({ type: 'ok', text: json.data.message });
      await loadAll();
    } finally {
      setBusyKey(null);
    }
  }

  async function handleFileImport(e: FormEvent) {
    e.preventDefault();
    if (!selectedFile) {
      setFeedback({ type: 'err', text: 'Pilih file .tcx atau .gpx terlebih dahulu.' });
      return;
    }
    setBusyKey('WatchFile');
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      const res = await fetch('/api/v1/sportwatch/import-file', {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json?.error?.message || 'Gagal mengimpor file aktivitas.' });
        return;
      }
      setSelectedFile(null);
      setFeedback({ type: 'ok', text: json.data.message });
      await loadAll();
    } catch {
      setFeedback({ type: 'err', text: 'Gagal mengunggah file aktivitas.' });
    } finally {
      setBusyKey(null);
    }
  }

  const intervalsConn = connections.find((c) => c.provider === 'IntervalsIcu');
  const stravaConn = connections.find((c) => c.provider === 'Strava');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="border-b border-[#E4E1D8] pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">
          Integrasi Perangkat Nyata
        </p>
        <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
          Hubungkan Sportwatch Anda
        </h1>
        <p className="text-sm text-[#525860] mt-2 max-w-3xl">
          Tarik data lari asli dari <strong>Garmin Connect</strong>, <strong>COROS</strong>,{' '}
          <strong>Polar</strong>, atau <strong>Apple Watch</strong> melalui jembatan API gratis
          Intervals.icu, Strava OAuth 2.0, atau impor langsung file <code>.tcx</code> /{' '}
          <code>.gpx</code>.
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`rounded-md border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-red-300 bg-red-50 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="rounded-lg border border-[#E4E1D8] bg-white px-4 py-3 text-xs text-[#3F454D] flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Sinkronisasi Otomatis Terjadwal (Cron):</strong>{' '}
          {cronInfo && cronInfo.intervalMinutes > 0
            ? `Aktif setiap ${cronInfo.intervalMinutes} menit untuk koneksi Intervals.icu & Strava.`
            : 'Saat ini dijadwalkan manual (set SPORTWATCH_CRON_INTERVAL_MIN > 0).'}
        </span>
        {cronInfo?.lastRunAt && (
          <span className="tabular-nums text-[#525860]">
            Run terakhir: {new Date(cronInfo.lastRunAt).toLocaleString('id-ID')}
          </span>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-[#525860]">Memuat status koneksi Sportwatch...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 1. Intervals.icu (Direct Garmin Connect & COROS Bridge - FREE) */}
          <section className="frc-card p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E4E1D8] pb-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A280A]">
                  Rekomendasi Gratis untuk Garmin &amp; COROS
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#111315] leading-none mt-1">
                  Garmin Connect via Intervals.icu
                </h2>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded shrink-0 ${connBadge(intervalsConn?.status ?? 'Disconnected')}`}>
                {intervalsConn?.status ?? 'Disconnected'}
              </span>
            </div>

            {intervalsConn && intervalsConn.status !== 'Disconnected' ? (
              <div className="space-y-4">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-2 border-b border-[#E4E1D8] pb-2">
                    <dt className="text-[#525860]">Athlete ID</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums">{intervalsConn.providerUserId || '0'}</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-[#E4E1D8] pb-2">
                    <dt className="text-[#525860]">Sinkronisasi Terakhir</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums">
                      {intervalsConn.lastSyncAt ? new Date(intervalsConn.lastSyncAt).toLocaleString('id-ID') : '-'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#525860]">Aktivitas Tersinkronisasi</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums">{intervalsConn.syncedActivitiesCount} aktivitas</dd>
                  </div>
                </dl>

                {intervalsConn.lastError && (
                  <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-800">
                    <strong>Error Terakhir:</strong> {intervalsConn.lastError}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyKey === 'IntervalsIcu'}
                    onClick={() => void handleSync(intervalsConn)}
                    className="frc-btn-primary min-h-[44px] px-4 text-xs disabled:opacity-60"
                  >
                    {busyKey === 'IntervalsIcu' ? 'Menyinkronkan...' : 'Sinkronkan Sekarang'}
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === 'IntervalsIcu'}
                    onClick={() => void handleDisconnect(intervalsConn)}
                    className="min-h-[44px] px-3.5 rounded-md border border-[#CFCBC0] bg-white text-[#111315] text-xs font-semibold hover:bg-[#F6F5F1] disabled:opacity-60"
                  >
                    Putuskan Koneksi
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <ol className="text-xs text-[#3F454D] list-decimal list-inside space-y-1.5 bg-[#F6F5F1] rounded-md p-3.5 border border-[#E4E1D8]">
                  <li>
                    Buka{' '}
                    <a href="https://intervals.icu" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#9A280A] underline">
                      intervals.icu
                    </a>{' '}
                    (gratis), masuk ke <strong>Settings &gt; Connections</strong>, lalu klik{' '}
                    <strong>Authorize Garmin Connect</strong> atau <strong>COROS</strong>.
                  </li>
                  <li>
                    Masih di <strong>Settings</strong>, buka bagian <strong>Developer Settings</strong>, lalu salin{' '}
                    <strong>Athlete ID</strong> (contoh: <code>i123456</code> atau biarkan <code>0</code>) dan{' '}
                    <strong>API Key</strong>.
                  </li>
                  <li>Tempel di bawah ini. API Key disimpan terenkripsi AES-256-GCM di server.</li>
                </ol>

                <form onSubmit={handleConnectIntervals} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="ic-athlete-id" className="block text-xs font-semibold text-[#111315] mb-1">
                        Athlete ID
                      </label>
                      <input
                        id="ic-athlete-id"
                        type="text"
                        value={athleteId}
                        onChange={(e) => setAthleteId(e.target.value)}
                        placeholder="0 atau i123456"
                        className="w-full min-h-[42px] rounded-md border border-[#CFCBC0] px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="ic-api-key" className="block text-xs font-semibold text-[#111315] mb-1">
                        API Key Intervals.icu *
                      </label>
                      <input
                        id="ic-api-key"
                        type="password"
                        required
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Tempel API Key dari Developer Settings"
                        className="w-full min-h-[42px] rounded-md border border-[#CFCBC0] px-3 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={busyKey === 'IntervalsIcu'}
                    className="frc-btn-primary w-full sm:w-auto min-h-[44px] px-5 text-xs disabled:opacity-60"
                  >
                    {busyKey === 'IntervalsIcu' ? 'Memverifikasi...' : 'Verifikasi & Hubungkan Garmin / COROS'}
                  </button>
                </form>
              </div>
            )}
          </section>

          {/* 2. Strava OAuth 2.0 */}
          <section className="frc-card p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E4E1D8] pb-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#525860]">
                  OAuth 2.0 Multi-Merek
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#111315] leading-none mt-1">
                  Strava API v3
                </h2>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded shrink-0 ${connBadge(stravaConn?.status ?? 'Disconnected')}`}>
                {stravaConn?.status ?? 'Disconnected'}
              </span>
            </div>

            <p className="text-xs text-[#3F454D] leading-relaxed">
              Cocok jika jam <strong>Garmin</strong>, <strong>COROS</strong>, <strong>Polar</strong>, atau{' '}
              <strong>Apple Watch</strong> Anda sudah otomatis sinkron ke Strava. Token diperbarui otomatis saat kedaluwarsa.
            </p>

            {stravaConn && stravaConn.status !== 'Disconnected' ? (
              <div className="space-y-4">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-2 border-b border-[#E4E1D8] pb-2">
                    <dt className="text-[#525860]">Strava Athlete ID</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums">{stravaConn.providerUserId || '-'}</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-[#E4E1D8] pb-2">
                    <dt className="text-[#525860]">Sinkronisasi Terakhir</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums">
                      {stravaConn.lastSyncAt ? new Date(stravaConn.lastSyncAt).toLocaleString('id-ID') : '-'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#525860]">Aktivitas Tersinkronisasi</dt>
                    <dd className="font-semibold text-[#111315] tabular-nums">{stravaConn.syncedActivitiesCount} aktivitas</dd>
                  </div>
                </dl>

                {stravaConn.lastError && (
                  <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-800">
                    <strong>Error Terakhir:</strong> {stravaConn.lastError}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyKey === 'Strava'}
                    onClick={() => void handleSync(stravaConn)}
                    className="frc-btn-primary min-h-[44px] px-4 text-xs disabled:opacity-60"
                  >
                    {busyKey === 'Strava' ? 'Menyinkronkan...' : 'Sinkronkan Sekarang'}
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === 'Strava'}
                    onClick={() => void handleDisconnect(stravaConn)}
                    className="min-h-[44px] px-3.5 rounded-md border border-[#CFCBC0] bg-white text-[#111315] text-xs font-semibold hover:bg-[#F6F5F1] disabled:opacity-60"
                  >
                    Putuskan Koneksi
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {!stravaConfigured && (
                  <div className="rounded-md border border-[#E4E1D8] bg-[#F6F5F1] p-3 text-xs text-[#3F454D] leading-relaxed">
                    Untuk mengaktifkan tombol OAuth Strava, buat aplikasi di{' '}
                    <a href="https://www.strava.com/settings/api" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#9A280A] underline">
                      strava.com/settings/api
                    </a>{' '}
                    (Callback Domain: <code>localhost</code>), lalu isi <code>STRAVA_CLIENT_ID</code> &amp;{' '}
                    <code>STRAVA_CLIENT_SECRET</code> di <code>.env</code>.
                  </div>
                )}
                <button
                  type="button"
                  disabled={busyKey === 'Strava' || !stravaConfigured}
                  onClick={() => void handleConnectStrava()}
                  className="frc-btn-dark min-h-[44px] px-5 text-xs disabled:opacity-60"
                >
                  {busyKey === 'Strava'
                    ? 'Mengarahkan ke Strava...'
                    : stravaConfigured
                      ? 'Hubungkan Strava (OAuth 2.0)'
                      : 'Menunggu STRAVA_CLIENT_ID di .env'}
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3. Direct Watch File Import (.TCX / .GPX) */}
      <section className="frc-card p-5 sm:p-6 space-y-4 border-t-4 border-t-[#111315]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A280A]">
              Tanpa API Key / Langsung Aktif
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#111315] leading-none mt-1">
              Impor Langsung File Jam (.TCX / .GPX)
            </h2>
            <p className="text-xs text-[#525860] mt-1.5">
              Di Garmin Connect Web: buka aktivitas lari &gt; ikon gerigi &gt; <strong>Export to TCX</strong> atau{' '}
              <strong>Export to GPX</strong>, lalu unggah file tersebut di sini. Duplikat otomatis dilewati.
            </p>
          </div>
        </div>

        <form onSubmit={handleFileImport} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="file"
            accept=".tcx,.gpx"
            aria-label="Pilih file aktivitas TCX atau GPX"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            className="flex-1 min-h-[44px] rounded-md border border-[#CFCBC0] bg-white px-3 py-2 text-xs text-[#111315] file:mr-3 file:rounded file:border-0 file:bg-[#111315] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
          />
          <button
            type="submit"
            disabled={busyKey === 'WatchFile' || !selectedFile}
            className="frc-btn-primary min-h-[44px] px-5 text-xs shrink-0 disabled:opacity-60"
          >
            {busyKey === 'WatchFile' ? 'Memproses File...' : 'Impor Aktivitas dari File'}
          </button>
        </form>
      </section>

      {/* Imported Activities Table */}
      <div className="frc-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E4E1D8] bg-[#F6F5F1] flex justify-between items-center gap-2">
          <h2 className="font-display text-xl font-bold uppercase text-[#111315]">
            Aktivitas Tersinkronisasi ({activities.length})
          </h2>
          <Link href="/member/activities" className="text-xs font-semibold underline text-[#9A280A] shrink-0">
            Riwayat Lengkap
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-[#525860] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Tanggal</th>
                <th className="px-4 py-2.5 font-semibold">Sumber</th>
                <th className="px-4 py-2.5 font-semibold">Jenis</th>
                <th className="px-4 py-2.5 font-semibold">Jarak</th>
                <th className="px-4 py-2.5 font-semibold">Durasi</th>
                <th className="px-4 py-2.5 font-semibold">Pace</th>
                <th className="px-4 py-2.5 font-semibold">Cadence</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E1D8]">
              {activities.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-[#525860]">
                    Belum ada aktivitas dari Sportwatch atau file impor.
                  </td>
                </tr>
              ) : (
                activities.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F6F5F1]/60">
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums text-[#525860]">{a.activityDate}</td>
                    <td className="px-4 py-3 font-semibold text-[#111315]">{a.source}</td>
                    <td className="px-4 py-3">{a.activityType}</td>
                    <td className="px-4 py-3 tabular-nums">{a.distance !== null ? `${a.distance} km` : '-'}</td>
                    <td className="px-4 py-3 tabular-nums">{a.duration !== null ? `${a.duration} mnt` : '-'}</td>
                    <td className="px-4 py-3 tabular-nums">{a.averagePace !== null ? `${a.averagePace} /km` : '-'}</td>
                    <td className="px-4 py-3 tabular-nums">{a.cadence !== null ? a.cadence : '-'}</td>
                    <td className="px-4 py-3">{a.reviewFlag}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
