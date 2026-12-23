'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

interface ActivityRow {
  id: number;
  source: 'Garmin' | 'COROS' | 'Manual';
  activityDate: string;
  activityType: string;
  distance: number | null;
  duration: number | null;
  movingTime: number | null;
  averagePace: number | null;
  averageHeartRate: number | null;
  cadence: number | null;
  elevationGain: number | null;
  calories: number | null;
  reviewFlag: 'Imported' | 'Flagged' | 'ManualApproved';
  flagReason: string | null;
}

export function ActivitiesClient() {
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [source, setSource] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const sp = new URLSearchParams();
      if (source) sp.set('source', source);
      if (from) sp.set('from', from);
      if (to) sp.set('to', to);
      const qs = sp.toString() ? `?${sp.toString()}` : '';
      const res = await fetch(`/api/v1/activities${qs}`, { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || 'Gagal memuat riwayat aktivitas.');
        return;
      }
      const list = json.data as ActivityRow[];
      setRows(list);
      setSelectedId((prev) => (prev && list.some((a) => a.id === prev) ? prev : list[0]?.id ?? null));
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }, [source, from, to]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const selected = rows.find((a) => a.id === selectedId) ?? null;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E1D8] pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#9A280A]">Aktivitas &amp; Program</p>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#111315] leading-none mt-1">
            Riwayat Aktivitas Terpadu
          </h1>
          <p className="text-sm text-[#525860] mt-2">
            Hanya menampilkan aktivitas resmi (Garmin, COROS, dan Laporan Manual <em>Approved</em>).
          </p>
        </div>
        <Link
          href="/member/reports/new"
          className="frc-btn-primary inline-flex min-h-[44px] items-center px-5 text-sm"
        >
          + Kirim Laporan Manual
        </Link>
      </div>

      <div className="frc-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label htmlFor="act-from" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Dari Tanggal</label>
          <input id="act-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
        </div>
        <div>
          <label htmlFor="act-to" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Sampai Tanggal</label>
          <input id="act-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] tabular-nums" />
        </div>
        <div>
          <label htmlFor="act-source" className="block text-xs font-semibold uppercase tracking-wider text-[#525860] mb-1">Sumber Aktivitas</label>
          <select id="act-source" value={source} onChange={(e) => setSource(e.target.value)} className="w-full min-h-[44px] rounded-md border border-[#CFCBC0] px-3 py-2 text-sm text-[#111315] bg-white">
            <option value="">Semua Sumber</option>
            <option value="Garmin">Garmin</option>
            <option value="COROS">COROS</option>
            <option value="Manual">Manual</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => { setFrom(''); setTo(''); setSource(''); }}
          className="min-h-[44px] px-4 rounded-md border border-[#CFCBC0] bg-white text-sm font-semibold text-[#111315] hover:bg-[#F6F5F1]"
        >
          Reset Filter
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 frc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F6F5F1] border-b border-[#E4E1D8] text-xs font-semibold uppercase tracking-wider text-[#525860]">
                <tr>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Jenis</th>
                  <th className="px-4 py-3">Sumber</th>
                  <th className="px-4 py-3">Jarak</th>
                  <th className="px-4 py-3">Durasi</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E1D8]">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-[#525860]">Memuat aktivitas...</td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-[#525860]">Belum ada aktivitas resmi yang tercatat.</td></tr>
                ) : (
                  rows.map((a) => (
                    <tr
                      key={a.id}
                      onClick={() => setSelectedId(a.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(a.id);
                        }
                      }}
                      tabIndex={0}
                      className={`cursor-pointer border-l-4 transition-colors ${
                        a.id === selectedId
                          ? 'bg-[#FDF1ED] border-[#C83812]'
                          : 'border-transparent hover:bg-[#F6F5F1]'
                      }`}
                    >
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-[#525860]">{a.activityDate}</td>
                      <td className="px-4 py-3 font-semibold text-[#111315]">{a.activityType}</td>
                      <td className="px-4 py-3">{a.source}</td>
                      <td className="px-4 py-3 tabular-nums">{a.distance !== null ? `${a.distance} km` : '-'}</td>
                      <td className="px-4 py-3 tabular-nums">{a.duration !== null ? `${a.duration} mnt` : '-'}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded border ${
                            a.reviewFlag === 'Flagged'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : a.reviewFlag === 'ManualApproved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-[#F6F5F1] text-[#111315] border-[#E4E1D8]'
                          }`}
                        >
                          {a.reviewFlag}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="frc-card p-5 sm:p-6 space-y-3">
          <h2 className="font-display text-2xl font-bold uppercase text-[#111315] border-b border-[#E4E1D8] pb-2">
            Detail Aktivitas
          </h2>
          {!selected ? (
            <p className="text-sm text-[#525860]">Pilih baris aktivitas untuk melihat detail metrik.</p>
          ) : (
            <dl className="space-y-2 text-sm">
              {[
                ['Tanggal', selected.activityDate],
                ['Jenis', selected.activityType],
                ['Sumber', selected.source],
                ['Jarak', selected.distance !== null ? `${selected.distance} km` : '- (NULL)'],
                ['Durasi', selected.duration !== null ? `${selected.duration} menit` : '- (NULL)'],
                ['Moving Time', selected.movingTime !== null ? `${selected.movingTime} menit` : '- (NULL)'],
                ['Avg Pace', selected.averagePace !== null ? `${selected.averagePace} mnt/km` : '- (NULL)'],
                ['Avg Heart Rate', selected.averageHeartRate !== null ? `${selected.averageHeartRate} bpm` : '- (NULL)'],
                ['Cadence', selected.cadence !== null ? `${selected.cadence} spm` : '- (NULL)'],
                ['Elevation Gain', selected.elevationGain !== null ? `${selected.elevationGain} m` : '- (NULL)'],
                ['Calories', selected.calories !== null ? `${selected.calories} kcal` : '- (NULL)'],
                ['Status Review', selected.reviewFlag],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 border-b border-[#E4E1D8] pb-1.5">
                  <dt className="text-[#525860]">{k}</dt>
                  <dd className="font-semibold text-[#111315] text-right tabular-nums">{v}</dd>
                </div>
              ))}
              {selected.flagReason && (
                <div className="rounded-md border border-red-300 bg-red-50 p-3 text-xs text-red-900 mt-2">
                  <strong>Catatan Flag Coach:</strong> {selected.flagReason}
                </div>
              )}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}
